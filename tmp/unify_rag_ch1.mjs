import { openOfficeFile, save } from 'droid:document';

const DOCX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';

const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';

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

// =========================================================================
// PART 1: Update outputs/开题报告-第七稿.docx (Section 一、2 paragraph)
// =========================================================================
{
  const docx = await openOfficeFile(DOCX_PATH);
  const doc = docx.editXml('word/document.xml');
  const ps = getElementsByLocal(doc, 'p');

  const targetP = ps.find((p) => {
    const txt = getElementsByLocal(p, 't').map((t) => t.textContent).join('').trim();
    return txt.startsWith('在Text-to-SQL与检索增强方面');
  });
  if (!targetP) throw new Error('Could not locate target paragraph in docx');

  // Preserve exact hyperlink nodes ref_14..ref_23, bookmarks, pPr, and rPr
  const linkMap = new Map();
  for (const h of getElementsByLocal(targetP, 'hyperlink')) {
    const anc = h.getAttributeNS(NS_W, 'anchor') || h.getAttribute('w:anchor');
    if (anc) linkMap.set(anc, h.cloneNode(true));
  }
  for (let i = 14; i <= 23; i++) {
    if (!linkMap.has(`ref_${i}`)) throw new Error(`Missing hyperlink ref_${i} in target paragraph`);
  }

  const pPr = getDirectChildrenByLocal(targetP, 'pPr')[0]?.cloneNode(true) || null;
  const bookmarkStarts = getDirectChildrenByLocal(targetP, 'bookmarkStart').map((b) => b.cloneNode(true));
  const bookmarkEnds = getDirectChildrenByLocal(targetP, 'bookmarkEnd').map((b) => b.cloneNode(true));
  const firstRun = getDirectChildrenByLocal(targetP, 'r')[0];
  const tplRPr = firstRun ? getDirectChildrenByLocal(firstRun, 'rPr')[0]?.cloneNode(true) || null : null;

  const makeRun = (text) => {
    const r = doc.createElementNS(NS_W, 'w:r');
    if (tplRPr) r.appendChild(tplRPr.cloneNode(true));
    const t = doc.createElementNS(NS_W, 'w:t');
    if (text.startsWith(' ') || text.endsWith(' ')) {
      t.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
    }
    t.textContent = text;
    r.appendChild(t);
    return r;
  };

  while (targetP.firstChild) targetP.removeChild(targetP.firstChild);
  if (pPr) targetP.appendChild(pPr);
  for (const bm of bookmarkStarts) targetP.appendChild(bm);

  const segments = [
    { text: '在检索增强方面，面向结构化数据库的模式检索与面向非结构化文档的图检索增强是当前提升大模型复杂知识获取能力的两条主要研究脉络。在面向结构化数据库的Text-to-SQL检索任务中，Spider推动了跨领域研究' },
    { ref: 'ref_14' },
    { text: '，DIN-SQL、DAIL-SQL和CHESS分别通过任务分解、示例选择和模式筛选提升了准确率' },
    { ref: 'ref_15' },
    { ref: 'ref_16' },
    { ref: 'ref_17' },
    { text: '，MAC-SQL进一步提出由选择器、分解器和修正器协同工作的多智能体框架以应对复杂查询' },
    { ref: 'ref_18' },
    { text: '；BIRD表明在真实业务数据库上大模型的准确率仍明显低于人类，模式链接与表检索是其中的核心瓶颈' },
    { ref: 'ref_19' },
    { text: '。然而，这类数据库检索方法大多依赖完备的显式外键与规范命名，面对缩写晦涩、编码密集且缺乏外键约束的运营商业务库时，仍易引入无关表噪声并遗漏多跳连接路径。在面向非结构化文档的图检索增强方面，GraphRAG通过从文档中抽取实体和关系构建图索引，结合社区摘要支持全局语义问答' },
    { ref: 'ref_20' },
    { text: '；HippoRAG借鉴人类长期记忆机制，利用结构化图索引与个性化PageRank实现多跳关联检索' },
    { ref: 'ref_21' },
    { text: '；LightRAG提出实体级和关系级相结合的双层检索，由大模型提取低层和高层关键词分别匹配，兼顾效率和效果' },
    { ref: 'ref_22' },
    { text: '；在多路检索结果融合方面，倒数排名融合（Reciprocal Rank Fusion，RRF）通过排名倒数加权有效整合异构排序列表' },
    { ref: 'ref_23' },
    { text: '。但这类图检索增强方法大多面向非结构化文档设计，对本体等结构化知识的利用程度较低，直接迁移至运营商业务库查询场景时上下文冗余、时延较高，又难以保证多表查询所需的关联表都被召回。' },
  ];

  for (const seg of segments) {
    if (seg.text) targetP.appendChild(makeRun(seg.text));
    else targetP.appendChild(linkMap.get(seg.ref).cloneNode(true));
  }
  for (const bm of bookmarkEnds) targetP.appendChild(bm);

  await save(DOCX_PATH, docx);
  console.log('Updated DOCX Section 一、2 successfully.');
}

// =========================================================================
// PART 2: Update outputs/开题答辩PPT-初稿.pptx (Slide 4 & Notes)
// =========================================================================
{
  const pptx = await openOfficeFile(PPTX_PATH);

  const replaceCellLines = (doc, cell, lines) => {
    const txBody = getDirectChildrenByLocal(cell, 'txBody')[0];
    const existingPs = getDirectChildrenByLocal(txBody, 'p');
    const tplP = existingPs[0];
    const tplPPr = getDirectChildrenByLocal(tplP, 'pPr')[0]?.cloneNode(true) || null;
    const tplR = getDirectChildrenByLocal(tplP, 'r')[0];
    const tplRPr = tplR ? getDirectChildrenByLocal(tplR, 'rPr')[0]?.cloneNode(true) || null : null;

    for (const p of existingPs) txBody.removeChild(p);
    for (const line of lines) {
      const p = doc.createElementNS(NS_A, 'a:p');
      if (tplPPr) p.appendChild(tplPPr.cloneNode(true));
      const r = doc.createElementNS(NS_A, 'a:r');
      if (tplRPr) r.appendChild(tplRPr.cloneNode(true));
      const t = doc.createElementNS(NS_A, 'a:t');
      t.textContent = line;
      r.appendChild(t);
      p.appendChild(r);
      txBody.appendChild(p);
    }
  };

  // Update Slide 4 (ppt/slides/slide3.xml)
  const slideDoc = pptx.editXml('ppt/slides/slide3.xml');
  const rows = getElementsByLocal(slideDoc, 'tr');
  const row2 = rows[2];
  if (!row2) throw new Error('Row 2 not found in slide3.xml');
  const cells = getDirectChildrenByLocal(row2, 'tc');

  replaceCellLines(slideDoc, cells[0], ['检索增强']);
  replaceCellLines(slideDoc, cells[1], [
    '• 数据库模式检索：Spider/BIRD 与 DIN-SQL、CHESS、MAC-SQL 改进 Text-to-SQL 选表',
    '• 图检索增强：GraphRAG、HippoRAG、LightRAG 与 RRF 探索图索引与多路融合',
  ]);
  replaceCellLines(slideDoc, cells[2], [
    '• 数据库模式检索依赖显式外键与规范命名，遇晦涩缩写易出错',
    '• 文档型图检索缺乏结构约束，查表上下文冗余高且易漏多跳表',
  ]);

  // Update Notes (ppt/notesSlides/notesSlide3.xml)
  const notesDoc = pptx.editXml('ppt/notesSlides/notesSlide3.xml');
  for (const p of getElementsByLocal(notesDoc, 'p')) {
    const txt = getElementsByLocal(p, 't').map((t) => t.textContent).join('');
    if (txt.includes('二是Text-to-SQL与检索增强')) {
      const runs = getDirectChildrenByLocal(p, 'r');
      const tplRPr = runs[0] ? getDirectChildrenByLocal(runs[0], 'rPr')[0]?.cloneNode(true) || null : null;
      for (const r of runs) p.removeChild(r);
      const r = notesDoc.createElementNS(NS_A, 'a:r');
      if (tplRPr) r.appendChild(tplRPr);
      const t = notesDoc.createElementNS(NS_A, 'a:t');
      t.textContent = '二是检索增强：包含面向结构化数据库的Text-to-SQL模式检索与面向非结构化文档的图检索两条脉络；前者依赖显式外键与规范命名，后者缺乏结构约束，直接用于查表时上下文冗余高且易漏多跳关联表。';
      r.appendChild(t);
      p.appendChild(r);
    }
  }

  await save(PPTX_PATH, pptx);
  console.log('Updated PPTX Slide 4 and speaker notes successfully.');
}
