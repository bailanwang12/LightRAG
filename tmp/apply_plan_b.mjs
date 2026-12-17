import { openOfficeFile, save } from 'droid:document';

const DOCX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';

const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const EMU = 914400;

function emu(inches) { return String(Math.round(inches * EMU)); }

function getElementsByLocal(parent, localName) {
  const out = [];
  const walk = (node) => {
    for (let c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 1) {
        if (c.localName === localName) out.push(c);
        walk(c);
      }
    }
  };
  walk(parent);
  return out;
}

function getDirectChildrenByLocal(parent, localName) {
  const out = [];
  for (let c = parent.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1 && c.localName === localName) out.push(c);
  }
  return out;
}

function findShapeById(slideDoc, id) {
  const spTree = getElementsByLocal(slideDoc, 'spTree')[0];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    if (cNvPr && cNvPr.getAttribute('id') === String(id)) return c;
  }
  return null;
}

function setTextLinesPpt(sp, lines, opts = {}) {
  const doc = sp.ownerDocument;
  const txBody = getDirectChildrenByLocal(sp, 'txBody')[0];
  const existingPs = getDirectChildrenByLocal(txBody, 'p');
  const tplP = existingPs[0];
  const tplPPr = tplP ? getDirectChildrenByLocal(tplP, 'pPr')[0] : null;
  let tplRPr = null;
  if (tplP) {
    const r = getDirectChildrenByLocal(tplP, 'r')[0];
    if (r) tplRPr = getDirectChildrenByLocal(r, 'rPr')[0];
  }
  for (const p of existingPs) txBody.removeChild(p);
  const arr = Array.isArray(lines) ? lines : [lines];
  arr.forEach((line) => {
    const p = doc.createElementNS(NS_A, 'a:p');
    if (tplPPr) {
      const pPrClone = tplPPr.cloneNode(true);
      if (opts.spcAftPt !== undefined) {
        for (const s of getDirectChildrenByLocal(pPrClone, 'spcAft')) pPrClone.removeChild(s);
        const sa = doc.createElementNS(NS_A, 'a:spcAft');
        const spc = doc.createElementNS(NS_A, 'a:spcPts');
        spc.setAttribute('val', String(Math.round(opts.spcAftPt * 100)));
        sa.appendChild(spc);
        pPrClone.appendChild(sa);
      }
      if (opts.lnSpcPct !== undefined) {
        for (const s of getDirectChildrenByLocal(pPrClone, 'lnSpc')) pPrClone.removeChild(s);
        const ls = doc.createElementNS(NS_A, 'a:lnSpc');
        const pct = doc.createElementNS(NS_A, 'a:spcPct');
        pct.setAttribute('val', String(Math.round(opts.lnSpcPct * 1000)));
        ls.appendChild(pct);
        pPrClone.appendChild(ls);
      }
      p.appendChild(pPrClone);
    }
    const r = doc.createElementNS(NS_A, 'a:r');
    const rPr = tplRPr ? tplRPr.cloneNode(true) : doc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    rPr.setAttribute('altLang', 'en-US');
    rPr.setAttribute('dirty', '0');
    if (opts.sz !== undefined) rPr.setAttribute('sz', String(opts.sz));
    if (opts.b !== undefined) {
      if (opts.b) rPr.setAttribute('b', '1');
      else rPr.removeAttribute('b');
    }
    r.appendChild(rPr);
    const t = doc.createElementNS(NS_A, 'a:t');
    t.textContent = line;
    r.appendChild(t);
    p.appendChild(r);
    txBody.appendChild(p);
  });
}

// =========================================================================
// PART 1: Update outputs/开题报告-第七稿.docx (Merge T1.P7 & T1.P8)
// =========================================================================
{
  const docx = await openOfficeFile(DOCX_PATH);
  const doc = docx.editXml('word/document.xml');
  const tbl1 = getElementsByLocal(doc, 'tbl')[1];
  const ps = getElementsByLocal(tbl1, 'p');

  const p7 = ps.find((p) => getElementsByLocal(p, 't').map((t) => t.textContent).join('').startsWith('在Text-to-SQL方面'));
  const p8 = ps.find((p) => getElementsByLocal(p, 't').map((t) => t.textContent).join('').startsWith('在检索增强生成方面'));
  if (!p7 || !p8) throw new Error('Could not locate T1.P7 and T1.P8 in Word document');

  // Collect existing hyperlink nodes ref_14..ref_23 from p7 and p8 so exact XML & styling stay intact
  const linkMap = new Map();
  for (const h of [...getElementsByLocal(p7, 'hyperlink'), ...getElementsByLocal(p8, 'hyperlink')]) {
    const anc = h.getAttributeNS(NS_W, 'anchor') || h.getAttribute('w:anchor');
    if (anc) linkMap.set(anc, h.cloneNode(true));
  }
  const bookmarks = getDirectChildrenByLocal(p7, 'bookmarkStart').map((b) => b.cloneNode(true));
  const pPrClone = getDirectChildrenByLocal(p7, 'pPr')[0].cloneNode(true);

  const makeRun = (text) => {
    const r = doc.createElementNS(NS_W, 'w:r');
    const rPr = doc.createElementNS(NS_W, 'w:rPr');
    const rFonts = doc.createElementNS(NS_W, 'w:rFonts');
    rFonts.setAttributeNS(NS_W, 'w:ascii', 'Times New Roman');
    rFonts.setAttributeNS(NS_W, 'w:hAnsi', 'Times New Roman');
    rPr.appendChild(rFonts);
    const sz = doc.createElementNS(NS_W, 'w:sz');
    sz.setAttributeNS(NS_W, 'w:val', '24');
    rPr.appendChild(sz);
    r.appendChild(rPr);
    const t = doc.createElementNS(NS_W, 'w:t');
    t.textContent = text;
    r.appendChild(t);
    return r;
  };

  // Clear p7 children and rebuild merged paragraph
  while (p7.firstChild) p7.removeChild(p7.firstChild);
  p7.appendChild(pPrClone);
  for (const b of bookmarks) p7.appendChild(b);

  const segments = [
    '在Text-to-SQL与检索增强方面，Spider推动了跨领域研究',
    { ref: 'ref_14' },
    '，DIN-SQL、DAIL-SQL和CHESS分别通过任务分解、示例选择和模式筛选提升了准确率',
    { ref: 'ref_15' }, { ref: 'ref_16' }, { ref: 'ref_17' },
    '，MAC-SQL进一步提出由选择器、分解器和修正器协同工作的多智能体框架以应对复杂查询',
    { ref: 'ref_18' },
    '。BIRD表明在真实业务数据库上大模型的准确率仍明显低于人类，模式链接是其中的核心问题',
    { ref: 'ref_19' },
    '；然而，这类方法大多依赖完备的显式外键与规范命名，面对缩写晦涩、编码密集且缺乏外键约束的运营商业务库时，仅靠提示词筛选模式仍易引入无关表噪声并遗漏多跳连接路径。为提升复杂知识获取与关联检索能力，近年来研究者围绕图结构索引与多路融合开展了深入的检索增强探索：GraphRAG通过从文档中抽取实体和关系构建图索引，结合社区摘要支持全局语义问答',
    { ref: 'ref_20' },
    '；HippoRAG借鉴人类长期记忆机制，利用结构化图索引与个性化PageRank实现多跳关联检索',
    { ref: 'ref_21' },
    '；LightRAG提出实体级和关系级相结合的双层检索，由大模型提取低层和高层关键词分别匹配，兼顾效率和效果',
    { ref: 'ref_22' },
    '；在多路检索结果融合方面，倒数排名融合（Reciprocal Rank Fusion，RRF）通过排名倒数加权有效整合异构排序列表',
    { ref: 'ref_23' },
    '。但这些检索增强方法大多面向非结构化文档设计，对本体等结构化知识的利用程度较低，用于Text-to-SQL场景时上下文冗余、时延较高，又难以保证多表查询所需的关联表都被召回。'
  ];

  for (const seg of segments) {
    if (typeof seg === 'string') {
      p7.appendChild(makeRun(seg));
    } else {
      const link = linkMap.get(seg.ref);
      if (!link) throw new Error(`Missing hyperlink ${seg.ref}`);
      p7.appendChild(link);
    }
  }

  // Remove old separate p8
  p8.parentNode.removeChild(p8);

  await save(DOCX_PATH, docx);
  console.log('Updated Word proposal:', DOCX_PATH);
}

// =========================================================================
// PART 2: Update outputs/开题答辩PPT-初稿.pptx (Slide 4 = ppt/slides/slide3.xml -> 3-row table)
// =========================================================================
{
  const pptx = await openOfficeFile(PPTX_PATH);
  const doc = pptx.editXml('ppt/slides/slide3.xml');

  setTextLinesPpt(findShapeById(doc, 2), '国内外研究现状与问题');
  setTextLinesPpt(findShapeById(doc, 17), '梳理三大研究方向进展，剖析面向运营商复杂业务库的现存问题');

  const gf = getElementsByLocal(doc, 'graphicFrame')[0];
  const tbl = getElementsByLocal(gf, 'tbl')[0];
  const trs = getDirectChildrenByLocal(tbl, 'tr');

  // Reduce from 5 rows to 4 rows (Header + 3 directions)
  while (trs.length > 4) {
    tbl.removeChild(trs.pop());
  }

  const xfrm = getDirectChildrenByLocal(gf, 'xfrm')[0];
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
  off.setAttribute('x', emu(0.55));
  off.setAttribute('y', emu(1.94));
  ext.setAttribute('cx', emu(12.25));
  ext.setAttribute('cy', emu(4.30));

  const rowsData = [
    [['研究方向'], ['已有研究进展'], ['当今研究面临的问题']],
    [
      ['本体构建'],
      ['• LLMs4OL、OLLM 面向文本开展本体学习', '• W3C直接映射、Ontop、RIGOR 由关系表生成 OWL'],
      ['• 文本方法难处理表结构，关系库方法依赖显式外键', '• 面对特殊默认值与条件引用，难准确发现隐含关联']
    ],
    [
      ['Text-to-SQL', '与检索增强'],
      ['• Spider/BIRD 及 DIN-SQL、CHESS、MAC-SQL 改进模式筛选', '• GraphRAG、HippoRAG、LightRAG 与 RRF 探索图索引与多路融合'],
      ['• 传统模式筛选依赖完备外键与规范命名，遇晦涩缩写易出错', '• 现有图检索面向非结构化文档，查表上下文冗余高且易漏多跳表']
    ],
    [
      ['本体与智能体融合'],
      ['• Allemang 等引入本体语义层，复杂问答准确率 16%→54%', '• ReAct 范式推动大模型结合外部工具完成复杂任务'],
      ['• 面向无外键表结构的检索增强本体构建方法缺失', '• 本体驱动检索增强与运营商客服闭环智能体待研究']
    ],
  ];
  const rowHeights = [0.52, 1.22, 1.34, 1.22];

  rowsData.forEach((rowCells, rIdx) => {
    const tr = trs[rIdx];
    tr.setAttribute('h', emu(rowHeights[rIdx]));
    const tcs = getDirectChildrenByLocal(tr, 'tc');
    rowCells.forEach((cellLines, cIdx) => {
      const tc = tcs[cIdx];
      if (!tc) return;
      const opts = { lnSpcPct: 118 };
      if (rIdx === 0) opts.sz = 1650;
      else {
        opts.sz = cIdx === 0 ? 1500 : 1400;
        opts.spcAftPt = 6;
        if (cIdx === 0) opts.b = true;
      }
      setTextLinesPpt(tc, cellLines, opts);
    });
  });

  // Update Slide 4 speaker notes
  const relNotes = pptx.relationships('ppt/slides/slide3.xml').find((r) => r.type.endsWith('/notesSlide'));
  if (relNotes) {
    const nDoc = pptx.editXml(relNotes.target);
    const sp = findShapeById(nDoc, 3);
    if (sp) {
      const txBody = getDirectChildrenByLocal(sp, 'txBody')[0];
      for (const p of getDirectChildrenByLocal(txBody, 'p')) txBody.removeChild(p);
      const makeP = (txt, isH = false) => {
        const p = nDoc.createElementNS(NS_A, 'a:p');
        if (!isH) {
          const pPr = nDoc.createElementNS(NS_A, 'a:pPr');
          pPr.setAttribute('marL', '228600');
          pPr.setAttribute('indent', '-114300');
          const bu = nDoc.createElementNS(NS_A, 'a:buChar');
          bu.setAttribute('char', '•');
          pPr.appendChild(bu);
          p.appendChild(pPr);
        }
        const r = nDoc.createElementNS(NS_A, 'a:r');
        const rPr = nDoc.createElementNS(NS_A, 'a:rPr');
        rPr.setAttribute('lang', 'zh-CN');
        if (isH) rPr.setAttribute('b', '1');
        r.appendChild(rPr);
        const t = nDoc.createElementNS(NS_A, 'a:t');
        t.textContent = txt;
        r.appendChild(t);
        p.appendChild(r);
        return p;
      };
      txBody.appendChild(makeP('答辩讲稿要点', true));
      txBody.appendChild(makeP('第二页从三个方向梳理当今研究现状与现存问题，正好一一对应后文三项研究内容。'));
      txBody.appendChild(makeP('一是本体构建：现有关系库方法强依赖显式外键，面对特殊默认值和多类型条件引用难以准确发现隐含关联。'));
      txBody.appendChild(makeP('二是Text-to-SQL与检索增强：传统模式筛选依赖完备外键与规范命名，而现有图检索面向文档设计，用于查表时上下文冗余高且易漏多跳关联表。'));
      txBody.appendChild(makeP('三是本体与智能体融合：Allemang等已证实本体语义层可将复杂问答准确率从16%提至54%，但面向无外键业务库的端到端构建、检索增强与客服闭环仍有空白。'));
    }
  }

  await save(PPTX_PATH, pptx);
  console.log('Updated PPTX Slide 4:', PPTX_PATH);
}
