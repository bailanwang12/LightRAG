import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const EMU = 914400;
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL_NOTES = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide';

function emu(inches) {
  return String(Math.round(inches * EMU));
}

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

function maxShapeId(slideDoc) {
  let m = 100;
  for (const el of getElementsByLocal(slideDoc, 'cNvPr')) {
    const v = parseInt(el.getAttribute('id') || '0', 10);
    if (v > m) m = v;
  }
  return m;
}

function setShapeBounds(sp, xIn, yIn, wIn, hIn) {
  const spPr = getDirectChildrenByLocal(sp, 'spPr')[0];
  if (!spPr) return;
  const xfrm = getDirectChildrenByLocal(spPr, 'xfrm')[0];
  if (!xfrm) return;
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
  if (off) {
    off.setAttribute('x', emu(xIn));
    off.setAttribute('y', emu(yIn));
  }
  if (ext) {
    ext.setAttribute('cx', emu(wIn));
    ext.setAttribute('cy', emu(hIn));
  }
}

function cloneShapeOnSlide(slideDoc, srcId, xIn, yIn, wIn, hIn) {
  const spTree = getElementsByLocal(slideDoc, 'spTree')[0];
  const src = findShapeById(slideDoc, srcId);
  if (!src) throw new Error(`cloneShapeOnSlide: id=${srcId} not found`);
  const cloned = src.cloneNode(true);
  getElementsByLocal(cloned, 'cNvPr')[0].setAttribute('id', String(maxShapeId(slideDoc) + 1));
  setShapeBounds(cloned, xIn, yIn, wIn, hIn);
  spTree.appendChild(cloned);
  return cloned;
}

function setTextLines(sp, lines, opts = {}) {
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
      if (opts.algn !== undefined) pPrClone.setAttribute('algn', opts.algn);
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
    if (opts.color !== undefined) {
      for (const sf of getDirectChildrenByLocal(rPr, 'solidFill')) rPr.removeChild(sf);
      const sf = doc.createElementNS(NS_A, 'a:solidFill');
      const clr = doc.createElementNS(NS_A, 'a:srgbClr');
      clr.setAttribute('val', opts.color);
      sf.appendChild(clr);
      rPr.insertBefore(sf, rPr.firstChild);
    }
    r.appendChild(rPr);
    const t = doc.createElementNS(NS_A, 'a:t');
    t.textContent = line;
    r.appendChild(t);
    p.appendChild(r);
    txBody.appendChild(p);
  });
}

function setById(slideDoc, id, lines, opts = {}) {
  const sp = findShapeById(slideDoc, id);
  if (!sp) throw new Error(`Shape id=${id} not found`);
  setTextLines(sp, lines, opts);
  return sp;
}

function setSlideNumber(slideDoc, num) {
  for (const fld of getElementsByLocal(slideDoc, 'fld')) {
    if (fld.getAttribute('type') === 'slidenum') {
      const t = getDirectChildrenByLocal(fld, 't')[0];
      if (t) t.textContent = String(num);
    }
  }
}

function setTableData(slideDoc, rowsData, opts = {}) {
  const gf = getElementsByLocal(slideDoc, 'graphicFrame')[0];
  const tbl = getElementsByLocal(gf, 'tbl')[0];
  const existingTrs = getDirectChildrenByLocal(tbl, 'tr');

  if (opts.frame) {
    const xfrm = getDirectChildrenByLocal(gf, 'xfrm')[0];
    const off = getDirectChildrenByLocal(xfrm, 'off')[0];
    const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
    off.setAttribute('x', emu(opts.frame.x));
    off.setAttribute('y', emu(opts.frame.y));
    ext.setAttribute('cx', emu(opts.frame.w));
    ext.setAttribute('cy', emu(opts.frame.h));
  }

  rowsData.forEach((rowCells, rIdx) => {
    const tr = existingTrs[rIdx];
    if (opts.rowHeights && opts.rowHeights[rIdx] !== undefined) {
      tr.setAttribute('h', emu(opts.rowHeights[rIdx]));
    }
    const tcs = getDirectChildrenByLocal(tr, 'tc');
    rowCells.forEach((cellLines, cIdx) => {
      const tc = tcs[cIdx];
      if (!tc) return;
      const cellOpts = {};
      if (rIdx === 0 && opts.headerSz) cellOpts.sz = opts.headerSz;
      else if (rIdx > 0 && opts.bodySz) cellOpts.sz = opts.bodySz;
      if (rIdx > 0 && cIdx === 0 && opts.col0Bold) cellOpts.b = true;
      if (opts.lnSpcPct) cellOpts.lnSpcPct = opts.lnSpcPct;
      if (opts.spcAftPt !== undefined && rIdx > 0) cellOpts.spcAftPt = opts.spcAftPt;
      setTextLines(tc, cellLines, cellOpts);
    });
  });
}

function setNotes(notesDoc, bulletLines, slideNum) {
  setSlideNumber(notesDoc, slideNum);
  const sp = findShapeById(notesDoc, 3);
  if (!sp) return;
  const doc = notesDoc;
  const txBody = getDirectChildrenByLocal(sp, 'txBody')[0];
  for (const p of getDirectChildrenByLocal(txBody, 'p')) txBody.removeChild(p);
  const makeP = (txt, isHeader = false) => {
    const p = doc.createElementNS(NS_A, 'a:p');
    if (!isHeader) {
      const pPr = doc.createElementNS(NS_A, 'a:pPr');
      pPr.setAttribute('marL', '228600');
      pPr.setAttribute('indent', '-114300');
      const bu = doc.createElementNS(NS_A, 'a:buChar');
      bu.setAttribute('char', '•');
      pPr.appendChild(bu);
      p.appendChild(pPr);
    }
    const r = doc.createElementNS(NS_A, 'a:r');
    const rPr = doc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    if (isHeader) rPr.setAttribute('b', '1');
    r.appendChild(rPr);
    const t = doc.createElementNS(NS_A, 'a:t');
    t.textContent = txt;
    r.appendChild(t);
    p.appendChild(r);
    return p;
  };
  txBody.appendChild(makeP('答辩讲稿要点', true));
  for (const line of bulletLines) txBody.appendChild(makeP(line, false));
}

function getNotesPath(file, slidePath) {
  const rel = file.relationships(slidePath).find((r) => r.type === REL_NOTES);
  return rel ? rel.target : null;
}

const file = await openOfficeFile(PPTX_PATH);

// =========================================================================
// 1. Refactor slide4.xml -> NEW SLIDE 3 (研究背景与意义：分点两栏)
//    Left: 运营商客服面临的困难 (3 points)
//    Right: 什么是本体及引入价值 (3 points)
// =========================================================================
{
  const doc = file.editXml('ppt/slides/slide4.xml');
  const spTree = getElementsByLocal(doc, 'spTree')[0];

  setById(doc, 2, '研究背景与意义');
  setById(doc, 17, '运营商客服查库面临的现实困难与领域本体引入');
  setSlideNumber(doc, 3);

  // Remove unused 3rd blue pill (id=28, 29)
  for (const remId of [28, 29]) {
    const sh = findShapeById(doc, remId);
    if (sh && sh.parentNode) sh.parentNode.removeChild(sh);
  }

  // Left & Right Blue Column Headers (reusing native #003F87 pills id=18/19 and id=23/24)
  setShapeBounds(findShapeById(doc, 18), 0.65, 1.98, 5.78, 0.54);
  setShapeBounds(findShapeById(doc, 19), 0.68, 1.98, 5.72, 0.54);
  setById(doc, 19, '运营商客服面临的现实困难', { sz: 1950 });

  setShapeBounds(findShapeById(doc, 23), 6.90, 1.98, 5.78, 0.54);
  setShapeBounds(findShapeById(doc, 24), 6.93, 1.98, 5.72, 0.54);
  setById(doc, 24, '什么是本体与引入价值', { sz: 1950 });

  // Left Column 3 bulleted items (reusing id=20/21, id=25/26, id=30/31)
  setShapeBounds(findShapeById(doc, 20), 0.72, 2.70, 5.66, 0.36);
  setById(doc, 20, '1. 人工查库流转慢、成本高', { sz: 1750, color: '003F87', b: true });
  setShapeBounds(findShapeById(doc, 21), 0.72, 3.10, 5.66, 0.72);
  setById(doc, 21, '停复机排查、套餐核对等工单需跨多表联查，目前转交研发运维手写SQL，处理周期长且依赖个人经验。', { sz: 1500, color: '172D45', lnSpcPct: 120 });
  setShapeBounds(findShapeById(doc, 22), 0.65, 3.98, 5.78, 0.02);

  setShapeBounds(findShapeById(doc, 25), 0.72, 4.16, 5.66, 0.36);
  setById(doc, 25, '2. 真实业务库语义鸿沟深', { sz: 1750, color: '003F87', b: true });
  setShapeBounds(findShapeById(doc, 26), 0.72, 4.56, 5.66, 0.72);
  setById(doc, 26, '表名与字段多为英文缩写，状态编码含义分散在字段注释中，且缺乏显式外键，大模型直出SQL极易出错。', { sz: 1500, color: '172D45', lnSpcPct: 120 });
  cloneShapeOnSlide(doc, 22, 0.65, 5.44, 5.78, 0.02);

  setShapeBounds(findShapeById(doc, 30), 0.72, 5.62, 5.66, 0.36);
  setById(doc, 30, '3. 现有文档型检索难适配', { sz: 1750, color: '003F87', b: true });
  setShapeBounds(findShapeById(doc, 31), 0.72, 6.02, 5.66, 0.76);
  setById(doc, 31, '直接用于业务库易混入无关表（单表实测约2.9万token/14张表）或漏召回多跳关联表，引发字段幻觉。', { sz: 1500, color: '172D45', lnSpcPct: 120 });

  // Right Column 3 bulleted items (cloned cleanly from Left Column shapes)
  const r1H = cloneShapeOnSlide(doc, 20, 6.97, 2.70, 5.66, 0.36);
  setTextLines(r1H, '1. 什么是本体（Ontology）', { sz: 1750, color: '003F87', b: true });
  const r1T = cloneShapeOnSlide(doc, 21, 6.97, 3.10, 5.66, 0.72);
  setTextLines(r1T, '对领域中的概念（类）、属性及相互关系进行显式、规范语义描述的形式化知识模型，提供精确语义约束。', { sz: 1500, color: '172D45', lnSpcPct: 120 });
  setShapeBounds(findShapeById(doc, 27), 6.90, 3.98, 5.78, 0.02);

  const r2H = cloneShapeOnSlide(doc, 20, 6.97, 4.16, 5.66, 0.36);
  setTextLines(r2H, '2. 构建精简可追溯语义底座', { sz: 1750, color: '003F87', b: true });
  const r2T = cloneShapeOnSlide(doc, 21, 6.97, 4.56, 5.66, 0.72);
  setTextLines(r2T, '将表结构、中文业务说明、编码取值与隐含外键统一建模，为大模型提供准确、精简、可追溯的上下文。', { sz: 1500, color: '172D45', lnSpcPct: 120 });
  cloneShapeOnSlide(doc, 27, 6.90, 5.44, 5.78, 0.02);

  const r3H = cloneShapeOnSlide(doc, 20, 6.97, 5.62, 5.66, 0.36);
  setTextLines(r3H, '3. 实际应用与科学研究意义', { sz: 1750, color: '003F87', b: true });
  const r3T = cloneShapeOnSlide(doc, 21, 6.97, 6.02, 5.66, 0.76);
  setTextLines(r3T, '助力一线客服自然语言安全直查、缩短工单处理耗时，推动检索增强从非结构化文档走向结构化数据问答。', { sz: 1500, color: '172D45', lnSpcPct: 120 });

  const np = getNotesPath(file, 'ppt/slides/slide4.xml');
  if (np) {
    setNotes(file.editXml(np), [
      '首先介绍本课题的研究背景与意义。随着5G和物联网业务规模化发展，运营商物联网连接管理平台承载着海量卡、企业、套餐、流量池与短信数据。',
      '一线客服在处理停复机、套餐核对等工单时面临三大现实困难：一是人工跨表查库流转慢、成本高；二是业务库缩写晦涩、码值分散且缺显式外键；三是现有文档型检索直接查库冗余严重（前期单表实测约2.9万token、混入14张表）且易漏关联表。',
      '为此课题引入领域本体。本体是对领域概念、属性和关系的形式化语义描述，能够统一建模表结构、编码含义与隐含外键，为大模型提供精简、准确、可追溯的上下文，兼具客服提效应用价值与结构化检索增强科学意义。'
    ], 3);
  }
}

// =========================================================================
// 2. Clean slide3.xml -> NEW SLIDE 4 (国内外研究现状与问题：无大段文字墙，清爽分点表格)
// =========================================================================
{
  const doc = file.editXml('ppt/slides/slide3.xml');
  setById(doc, 2, '国内外研究现状与问题');
  setById(doc, 17, '梳理四大研究方向进展，剖析面向运营商复杂业务库的现存问题');
  setSlideNumber(doc, 4);

  // Remove the dense top callout shapes (id=101, 102, 103)
  for (const remId of [101, 102, 103]) {
    const sh = findShapeById(doc, remId);
    if (sh && sh.parentNode) sh.parentNode.removeChild(sh);
  }

  setTableData(doc, [
    [['研究方向'], ['已有研究进展'], ['当今研究面临的问题']],
    [
      ['本体构建'],
      ['• LLMs4OL、OLLM 面向文本开展本体学习', '• W3C直接映射、Ontop、RIGOR 由表生成OWL'],
      ['• 文本方法难处理表结构，关系库方法依赖显式外键', '• 面对特殊默认值与条件引用，难准确发现隐含关联']
    ],
    [
      ['Text-to-SQL'],
      ['• Spider、BIRD 推动跨领域与真实业务评测', '• DIN-SQL、DAIL-SQL、CHESS、MAC-SQL 改进筛选'],
      ['• 默认外键完备且表和字段命名规范', '• 遇晦涩缩写、密集码值与无外键库易混噪声漏多跳']
    ],
    [
      ['检索增强生成'],
      ['• GraphRAG、HippoRAG、LightRAG 构建图索引检索', '• 倒数排名融合（RRF）有效整合多路异构排序'],
      ['• 主要面向非结构化文档，对本体结构利用不足', '• 查表上下文冗余、时延高，难保关联表完整召回']
    ],
    [
      ['本体与智能体融合'],
      ['• Allemang等引入本体语义层，准确率 16%→54%', '• ReAct 范式推动大模型结合工具完成复杂任务'],
      ['• 面向无外键表结构的检索增强本体构建方法缺失', '• 本体驱动检索增强与运营商客服闭环智能体待研究']
    ],
  ], {
    frame: { x: 0.55, y: 1.94, w: 12.25, h: 4.30 },
    rowHeights: [0.50, 0.95, 0.95, 0.95, 0.95],
    headerSz: 1600,
    bodySz: 1350,
    col0Bold: true,
    lnSpcPct: 112,
    spcAftPt: 4,
  });

  const citSp = setById(
    doc,
    19,
    '代表文献：LLMs4OL (ISWC 2023) · OLLM/HippoRAG (NeurIPS 2024) · RIGOR (2025) · CHESS/LightRAG (2024) · MAC-SQL (COLING 2025) · Allemang等 (2024)',
    { sz: 1100 }
  );
  setShapeBounds(citSp, 0.55, 6.40, 12.25, 0.42);

  const np = getNotesPath(file, 'ppt/slides/slide3.xml');
  if (np) {
    setNotes(file.editXml(np), [
      '第二页承接第一章文献调研，从四个方向剖析当今研究在运营商复杂业务库场景下面临的问题。',
      '本体构建方面，现有关系库方法依赖显式外键，难以处理特殊默认值和多类型条件引用；Text-to-SQL方面，缺外键和晦涩缩写导致模式链接易出错；检索增强方面，主流图检索面向文档设计，难以兼顾低冗余与关联表完整召回；本体与智能体融合方面，Allemang等验证了本体语义层的显著价值，但面向无外键业务库的端到端构建、检索增强与客服闭环方案仍存在空白。'
    ], 4);
  }
}

// =========================================================================
// 3. Swap Position 3 (slide3.xml) and Position 4 (slide4.xml) in presentation.xml
//    while leaving Slides 1, 2, 5..18 100% UNTOUCHED!
// =========================================================================
{
  const presDoc = file.editXml('ppt/presentation.xml');
  const sldIdLst = getElementsByLocal(presDoc, 'sldIdLst')[0];
  const sldIds = getDirectChildrenByLocal(sldIdLst, 'sldId');
  const pos3El = sldIds[2]; // slide3.xml (now Slide 4: 国内外研究现状与问题)
  const pos4El = sldIds[3]; // slide4.xml (now Slide 3: 研究背景与意义)
  sldIdLst.insertBefore(pos4El, pos3El);
}

await save(PPTX_PATH, file);
console.log('Surgically updated Chapter 1 (Slides 3 & 4) in place, preserving all other slides.');
