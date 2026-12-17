import fs from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const TEMPLATE_PATH = '/Users/wangtao/Library/Containers/com.tencent.xinWeChat/Data/Documents/xwechat_files/wxid_musqbchof8rv22_9931/temp/RWTemp/2026-12/52fdb760ba3b2eb290880e668eec90de/开题.pptx';
const OUT_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const FIG_DIR = '/Users/wangtao/project/LightRAG/tmp/ppt_figs';

const EMU = 914400;
const NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const REL_SLIDE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide';
const REL_NOTES = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide';
const REL_NOTES_MASTER = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesMaster';
const REL_IMAGE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image';
const REL_OLE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/oleObject';
const REL_VML = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/vmlDrawing';

const FIG_DIMS = {
  1: { w: 3768, h: 2212 },
  2: { w: 3328, h: 1728 },
  3: { w: 3944, h: 1968 },
  4: { w: 3368, h: 2208 },
  5: { w: 4064, h: 1656 },
  6: { w: 3368, h: 2176 },
  7: { w: 3310, h: 1752 },
};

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

function shiftShapeY(sp, deltaIn) {
  const spPr = getDirectChildrenByLocal(sp, 'spPr')[0];
  if (!spPr) return;
  const xfrm = getDirectChildrenByLocal(spPr, 'xfrm')[0];
  if (!xfrm) return;
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  if (off) {
    const curY = parseInt(off.getAttribute('y') || '0', 10);
    off.setAttribute('y', String(curY + Math.round(deltaIn * EMU)));
  }
}

function setTextLines(sp, lines, opts = {}) {
  const doc = sp.ownerDocument;
  const txBody = getDirectChildrenByLocal(sp, 'txBody')[0];
  if (!txBody) throw new Error('No txBody on shape');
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

function setRichParagraph(sp, segments, opts = {}) {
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

  const p = doc.createElementNS(NS_A, 'a:p');
  if (tplPPr) {
    const pPrClone = tplPPr.cloneNode(true);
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

  for (const seg of segments) {
    const txt = typeof seg === 'string' ? seg : seg.t;
    const r = doc.createElementNS(NS_A, 'a:r');
    const rPr = tplRPr ? tplRPr.cloneNode(true) : doc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    rPr.setAttribute('altLang', 'en-US');
    rPr.setAttribute('dirty', '0');
    if (opts.sz !== undefined) rPr.setAttribute('sz', String(opts.sz));
    if (typeof seg === 'object') {
      if (seg.sub) rPr.setAttribute('baseline', '-25000');
      if (seg.i) rPr.setAttribute('i', '1');
      if (seg.sz !== undefined) rPr.setAttribute('sz', String(seg.sz));
    }
    r.appendChild(rPr);
    const t = doc.createElementNS(NS_A, 'a:t');
    t.textContent = txt;
    r.appendChild(t);
    p.appendChild(r);
  }
  txBody.appendChild(p);
}

function setById(slideDoc, id, lines, opts = {}) {
  const sp = findShapeById(slideDoc, id);
  if (!sp) throw new Error(`Shape id=${id} not found`);
  setTextLines(sp, lines, opts);
  return sp;
}

function cloneShapeOnSlide(slideDoc, srcId, xIn, yIn, wIn, hIn) {
  const spTree = getElementsByLocal(slideDoc, 'spTree')[0];
  const src = findShapeById(slideDoc, srcId);
  if (!src) throw new Error(`cloneShapeOnSlide: id=${srcId} not found`);
  const cloned = src.cloneNode(true);
  const cNvPr = getElementsByLocal(cloned, 'cNvPr')[0];
  cNvPr.setAttribute('id', String(maxShapeId(slideDoc) + 1));
  setShapeBounds(cloned, xIn, yIn, wIn, hIn);
  spTree.appendChild(cloned);
  return cloned;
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

  while (existingTrs.length < rowsData.length) {
    const clone = existingTrs[existingTrs.length - 1].cloneNode(true);
    tbl.appendChild(clone);
    existingTrs.push(clone);
  }
  while (existingTrs.length > rowsData.length) {
    const last = existingTrs.pop();
    tbl.removeChild(last);
  }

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
    rowCells.forEach((cellText, cIdx) => {
      const tc = tcs[cIdx];
      if (!tc) return;
      const cellOpts = {};
      if (rIdx === 0 && opts.headerSz) cellOpts.sz = opts.headerSz;
      else if (rIdx > 0 && opts.bodySz) cellOpts.sz = opts.bodySz;
      if (rIdx > 0 && cIdx === 0 && opts.col0Bold) cellOpts.b = true;
      if (opts.lnSpcPct) cellOpts.lnSpcPct = opts.lnSpcPct;
      setTextLines(tc, cellText, cellOpts);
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
  for (const line of bulletLines) {
    txBody.appendChild(makeP(line, false));
  }
}

function appendCalloutBarFromTemplate(file, dstSlideDoc, srcSlidePath, bounds, textLines, textOpts = {}) {
  const srcDoc = file.readXml(srcSlidePath);
  const dstTree = getElementsByLocal(dstSlideDoc, 'spTree')[0];
  let nid = maxShapeId(dstSlideDoc) + 1;
  const bg = dstSlideDoc.importNode(findShapeById(srcDoc, 19), true);
  const bar = dstSlideDoc.importNode(findShapeById(srcDoc, 20), true);
  const txt = dstSlideDoc.importNode(findShapeById(srcDoc, 21), true);

  getElementsByLocal(bg, 'cNvPr')[0].setAttribute('id', String(nid++));
  getElementsByLocal(bar, 'cNvPr')[0].setAttribute('id', String(nid++));
  getElementsByLocal(txt, 'cNvPr')[0].setAttribute('id', String(nid++));

  setShapeBounds(bg, bounds.x, bounds.y, bounds.w, bounds.h);
  setShapeBounds(bar, bounds.x, bounds.y, 0.06, bounds.h);
  setShapeBounds(txt, bounds.x + 0.18, bounds.y + 0.03, bounds.w - 0.28, bounds.h - 0.06);
  setTextLines(txt, textLines, textOpts);

  dstTree.appendChild(bg);
  dstTree.appendChild(bar);
  dstTree.appendChild(txt);
}

function createTransparentFigurePic(slideDoc, rId, figIdx, box = { x: 0.54, y: 1.76, w: 12.25, h: 4.50 }) {
  const doc = slideDoc;
  const spTree = getElementsByLocal(slideDoc, 'spTree')[0];
  let nextId = maxShapeId(slideDoc) + 1;

  for (const gf of getDirectChildrenByLocal(spTree, 'graphicFrame')) {
    spTree.removeChild(gf);
  }

  const padX = 0.06;
  const padY = 0.02;
  const innerW = box.w - padX * 2;
  const innerH = box.h - padY * 2;
  const dims = FIG_DIMS[figIdx];
  const scale = Math.min(innerW / dims.w, innerH / dims.h);
  const drawW = dims.w * scale;
  const drawH = dims.h * scale;
  const drawX = box.x + (box.w - drawW) / 2;
  const drawY = box.y + (box.h - drawH) / 2;

  const pic = doc.createElementNS(NS_P, 'p:pic');
  const nvPicPr = doc.createElementNS(NS_P, 'p:nvPicPr');
  const cNvPrPic = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPrPic.setAttribute('id', String(nextId++));
  cNvPrPic.setAttribute('name', `图${figIdx}`);
  nvPicPr.appendChild(cNvPrPic);
  const cNvPicPr = doc.createElementNS(NS_P, 'p:cNvPicPr');
  const picLocks = doc.createElementNS(NS_A, 'a:picLocks');
  picLocks.setAttribute('noChangeAspect', '1');
  cNvPicPr.appendChild(picLocks);
  nvPicPr.appendChild(cNvPicPr);
  nvPicPr.appendChild(doc.createElementNS(NS_P, 'p:nvPr'));
  pic.appendChild(nvPicPr);

  const blipFill = doc.createElementNS(NS_P, 'p:blipFill');
  const blip = doc.createElementNS(NS_A, 'a:blip');
  blip.setAttributeNS(NS_R, 'r:embed', rId);
  blipFill.appendChild(blip);
  const stretch = doc.createElementNS(NS_A, 'a:stretch');
  stretch.appendChild(doc.createElementNS(NS_A, 'a:fillRect'));
  blipFill.appendChild(stretch);
  pic.appendChild(blipFill);

  const picSpPr = doc.createElementNS(NS_P, 'p:spPr');
  const picXfrm = doc.createElementNS(NS_A, 'a:xfrm');
  const pOff = doc.createElementNS(NS_A, 'a:off');
  pOff.setAttribute('x', emu(drawX));
  pOff.setAttribute('y', emu(drawY));
  const pExt = doc.createElementNS(NS_A, 'a:ext');
  pExt.setAttribute('cx', emu(drawW));
  pExt.setAttribute('cy', emu(drawH));
  picXfrm.appendChild(pOff);
  picXfrm.appendChild(pExt);
  picSpPr.appendChild(picXfrm);
  const pGeom = doc.createElementNS(NS_A, 'a:prstGeom');
  pGeom.setAttribute('prst', 'rect');
  pGeom.appendChild(doc.createElementNS(NS_A, 'a:avLst'));
  picSpPr.appendChild(pGeom);
  pic.appendChild(picSpPr);

  const calloutBg = findShapeById(slideDoc, 19);
  if (calloutBg) spTree.insertBefore(pic, calloutBg);
  else spTree.appendChild(pic);
}

function cleanOleRels(file, slidePath) {
  for (const rel of file.relationships(slidePath)) {
    if (
      rel.type === REL_OLE ||
      rel.type === REL_VML ||
      (rel.type === REL_IMAGE && /image(8|9|10|11|12|13)\.png$/i.test(rel.target))
    ) {
      file.removeRelationship(slidePath, rel.id);
    }
  }
}

function remapRIdsInDoc(doc, idMap) {
  const walk = (node) => {
    if (node.nodeType === 1 && node.attributes) {
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        if (attr.namespaceURI === NS_R && idMap.has(attr.value)) {
          attr.value = idMap.get(attr.value);
        }
      }
    }
    for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
  };
  walk(doc);
}

function cloneSlideWithNotes(file, fromSlidePath, fromNotesPath) {
  const newSlidePath = file.nextFreePath('ppt/slides/slide1.xml');
  file.copyPart(fromSlidePath, newSlidePath);

  const idMap = new Map();
  for (const rel of file.relationships(fromSlidePath)) {
    if (
      rel.type === REL_NOTES ||
      rel.type === REL_OLE ||
      rel.type === REL_VML ||
      (rel.type === REL_IMAGE && /image(8|9|10|11|12|13)\.png$/i.test(rel.target))
    ) {
      continue;
    }
    const newRId = file.addRelationship(newSlidePath, rel.type, rel.target);
    idMap.set(rel.id, newRId);
  }
  remapRIdsInDoc(file.editXml(newSlidePath), idMap);

  const newNotesPath = file.nextFreePath('ppt/notesSlides/notesSlide1.xml');
  file.copyPart(fromNotesPath, newNotesPath);
  file.addRelationship(newSlidePath, REL_NOTES, newNotesPath);
  file.addRelationship(newNotesPath, REL_NOTES_MASTER, 'ppt/notesMasters/notesMaster1.xml');
  file.addRelationship(newNotesPath, REL_SLIDE, newSlidePath);

  const presRId = file.addRelationship('ppt/presentation.xml', REL_SLIDE, newSlidePath);
  return { slidePath: newSlidePath, notesPath: newNotesPath, presRId };
}

function getNotesPathForSlide(file, slidePath) {
  const rel = file.relationships(slidePath).find((r) => r.type === REL_NOTES);
  return rel ? rel.target : null;
}

function findPresRelId(file, slidePath) {
  const rel = file.relationships('ppt/presentation.xml').find((r) => r.type === REL_SLIDE && r.target === slidePath);
  return rel ? rel.id : null;
}

// =========================================================================
// BUILD EXACTLY 15 SLIDES
// =========================================================================
const file = await openOfficeFile(TEMPLATE_PATH);

for (let i = 1; i <= 7; i++) {
  const buf = fs.readFileSync(`${FIG_DIR}/fig${i}.png`);
  file.addPart(`ppt/media/proposal_fig${i}.png`, buf, 'image/png');
}

// Clone 5 extra figure slides from slide8 (for 图1, 图3, 图4, 图5, 图6) BEFORE editing slide8
const s5Fig1 = cloneSlideWithNotes(file, 'ppt/slides/slide8.xml', 'ppt/notesSlides/notesSlide8.xml');
const s7Fig3 = cloneSlideWithNotes(file, 'ppt/slides/slide8.xml', 'ppt/notesSlides/notesSlide8.xml');
const s8Fig4 = cloneSlideWithNotes(file, 'ppt/slides/slide8.xml', 'ppt/notesSlides/notesSlide8.xml');
const s9Fig5 = cloneSlideWithNotes(file, 'ppt/slides/slide8.xml', 'ppt/notesSlides/notesSlide8.xml');
const s10Fig6 = cloneSlideWithNotes(file, 'ppt/slides/slide8.xml', 'ppt/notesSlides/notesSlide8.xml');

const FINAL_SLIDES = [
  { num: 1, slidePath: 'ppt/slides/slide1.xml' },   // 封面
  { num: 2, slidePath: 'ppt/slides/slide2.xml' },   // 目录
  { num: 3, slidePath: 'ppt/slides/slide14.xml' },  // 研究背景与意义（客服现实困难 + 本体简介，分点呈现）
  { num: 4, slidePath: 'ppt/slides/slide4.xml' },   // 国内外研究现状与问题（4方向清爽对比表）
  { num: 5, slidePath: s5Fig1.slidePath },          // 关键科学问题与总体研究框架 (图1)
  { num: 6, slidePath: 'ppt/slides/slide8.xml' },   // 1. 基于SQL表结构的本体构建方法 (图2)
  { num: 7, slidePath: s7Fig3.slidePath },          // 1. 核心机制：语义引导的隐含外键发现 (图3)
  { num: 8, slidePath: s8Fig4.slidePath },          // 2. 基于本体的Text-to-SQL知识检索增强 (图4)
  { num: 9, slidePath: s9Fig5.slidePath },          // 2. 核心机制一：多层次多维度检索与选表 (图5)
  { num: 10, slidePath: s10Fig6.slidePath },        // 2. 核心机制二：外键路径自适应检索 (图6)
  { num: 11, slidePath: 'ppt/slides/slide12.xml' }, // 3. 基于本体的运营商客服智能体 (图7)
  { num: 12, slidePath: 'ppt/slides/slide13.xml' }, // 实验验证与可行性分析
  { num: 13, slidePath: 'ppt/slides/slide15.xml' }, // 可能的创新之处与预期成果
  { num: 14, slidePath: 'ppt/slides/slide17.xml' }, // 学位论文工作计划
  { num: 15, slidePath: 'ppt/slides/slide18.xml' }, // 致谢
];

// --- Slide 1: 封面 ---
{
  const doc = file.editXml(FINAL_SLIDES[0].slidePath);
  setById(doc, 79, '硕士研究生学位论文开题报告');
  const tSp = setById(doc, 78, '基于本体的运营商客服业务检索增强方法研究与实现', { sz: 3500 });
  setShapeBounds(tSp, 0.38, 1.98, 12.57, 0.72);
  setById(doc, 77, ['北京邮电大学AIoT实验室', '汇报人：王涛', '2026年12月']);
  setSlideNumber(doc, 1);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[0].slidePath)), [
    '各位评委老师好，我是王涛，今天汇报的开题题目是《基于本体的运营商客服业务检索增强方法研究与实现》。',
    '课题面向运营商物联网连接管理平台的客服数据查询场景，围绕领域本体构建、知识检索增强与客服智能体实现展开研究。'
  ], 1);
}

// --- Slide 2: 目录 ---
{
  const doc = file.editXml(FINAL_SLIDES[1].slidePath);
  setById(doc, 7, '研究背景与现状');
  setById(doc, 10, '研究问题与方案');
  setById(doc, 20, '实验验证与可行性');
  setById(doc, 28, '创新点与工作计划');
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[1].slidePath)), [
    '汇报分为四部分：一、研究背景与国内外现状；二、关键科学问题与三项核心研究方案；三、实验验证设计与可行性分析；四、创新点、预期成果与工作计划。'
  ], 2);
}

// --- Slide 3: 研究背景与意义 (2-column, 3 crisp bulleted items per column, NO wall of text) ---
{
  const doc = file.editXml(FINAL_SLIDES[2].slidePath);
  setById(doc, 2, '研究背景与意义');
  setById(doc, 17, '运营商客服查库面临的现实困难与领域本体引入价值');

  // Column headers positioned slightly higher to give generous space for 3 clean items per column
  setShapeBounds(findShapeById(doc, 18), 0.68, 1.96, 5.71, 0.50);
  setShapeBounds(findShapeById(doc, 19), 0.71, 1.96, 5.65, 0.50);
  setById(doc, 19, '运营商客服面临的现实困难', { sz: 1950 });

  setShapeBounds(findShapeById(doc, 20), 6.90, 1.96, 5.75, 0.50);
  setShapeBounds(findShapeById(doc, 21), 6.93, 1.96, 5.69, 0.50);
  setById(doc, 21, '什么是本体与引入价值', { sz: 1950 });

  // Left Column Item 1
  setShapeBounds(findShapeById(doc, 22), 0.72, 2.66, 5.60, 0.34);
  setById(doc, 22, '① 跨表查库流转慢、人力成本高', { sz: 1750 });
  setShapeBounds(findShapeById(doc, 23), 0.72, 3.04, 5.60, 0.68);
  setById(doc, 23, '停复机排查、套餐核对、短信异常等工单需跨多表联查，目前依赖转交研发运维手写SQL，周期长且依赖个人经验。', { sz: 1500, lnSpcPct: 118 });
  setShapeBounds(findShapeById(doc, 26), 0.68, 3.88, 5.71, 0.02);

  // Left Column Item 2
  setShapeBounds(findShapeById(doc, 28), 0.72, 4.06, 5.60, 0.34);
  setById(doc, 28, '② 真实业务库语义鸿沟深、无显式外键', { sz: 1750 });
  setShapeBounds(findShapeById(doc, 29), 0.72, 4.44, 5.60, 0.68);
  setById(doc, 29, '表名与字段多为英文缩写，状态编码含义分散在注释中，且缺乏显式外键约束，大模型直出SQL极易出错。', { sz: 1500, lnSpcPct: 118 });
  cloneShapeOnSlide(doc, 26, 0.68, 5.28, 5.71, 0.02);

  // Left Column Item 3 (cloned from id=28 & 29)
  const l3H = cloneShapeOnSlide(doc, 28, 0.72, 5.46, 5.60, 0.34);
  setTextLines(l3H, '③ 现有文档型检索冗余且易漏关联表', { sz: 1750 });
  const l3T = cloneShapeOnSlide(doc, 29, 0.72, 5.84, 5.60, 0.72);
  setTextLines(l3T, '直接用于业务库易混入大量无关表（单表实测约2.9万token/14张表）或漏召回多跳桥接表，引发字段幻觉。', { sz: 1500, lnSpcPct: 118 });

  // Right Column Item 1 — What is Ontology
  setShapeBounds(findShapeById(doc, 24), 6.94, 2.66, 5.64, 0.34);
  setById(doc, 24, '① 什么是本体（Ontology）', { sz: 1750 });
  setShapeBounds(findShapeById(doc, 25), 6.94, 3.04, 5.64, 0.68);
  setById(doc, 25, '对领域中的概念（类）、属性及相互关系进行显式、规范语义描述的形式化知识模型，具备精确语义约束能力。', { sz: 1500, lnSpcPct: 118 });
  setShapeBounds(findShapeById(doc, 27), 6.90, 3.88, 5.75, 0.02);

  // Right Column Item 2 — How Ontology Bridges the Gap
  setShapeBounds(findShapeById(doc, 30), 6.94, 4.06, 5.64, 0.34);
  setById(doc, 30, '② 面向业务库的精简可追溯语义底座', { sz: 1750 });
  setShapeBounds(findShapeById(doc, 31), 6.94, 4.44, 5.64, 0.68);
  setById(doc, 31, '以领域本体统一表达表结构、中文业务说明、编码取值与隐含外键，为大模型提供准确、精简、可追溯的上下文。', { sz: 1500, lnSpcPct: 118 });
  cloneShapeOnSlide(doc, 27, 6.90, 5.28, 5.75, 0.02);

  // Right Column Item 3 — Practical & Scientific Significance
  const r3H = cloneShapeOnSlide(doc, 30, 6.94, 5.46, 5.64, 0.34);
  setTextLines(r3H, '③ 实际应用前景与科学意义', { sz: 1750 });
  const r3T = cloneShapeOnSlide(doc, 31, 6.94, 5.84, 5.64, 0.72);
  setTextLines(r3T, '使一线客服能够用自然语言安全直查业务数据并核验依据，显著缩短工单耗时，推动检索增强走向结构化数据问答。', { sz: 1500, lnSpcPct: 118 });

  setSlideNumber(doc, 3);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[2].slidePath)), [
    '首先汇报研究背景。随着5G和物联网业务规模化发展，物联网连接管理平台承载着海量卡、企业、套餐、流量池与短信数据。',
    '一线客服处理工单面临三类现实困难：一是跨表查库依赖转交研发运维手写SQL，流转慢；二是真实业务库缩写晦涩、码值分散且缺显式外键；三是现有文档型检索直接用于业务库会混入大量无关表，前期单表实测上下文就达约2.9万token、涉及14张表。',
    '为此，我们引入领域本体作为语义层。本体是对领域概念、属性和关系的形式化规范描述，能够显式承载表结构、码值和隐含外键，既助力客服安全直查、缩短工单耗时，也推动检索增强走向结构化数据问答。'
  ], 3);
}

// --- Slide 4: 国内外研究现状与现存问题 (Clean spacious 5x3 table, zero text wall) ---
{
  const doc = file.editXml(FINAL_SLIDES[3].slidePath);
  setById(doc, 2, '国内外研究现状与问题');
  setById(doc, 17, '梳理四大研究方向进展，剖析面向运营商复杂业务库的现存问题');

  setTableData(doc, [
    ['研究方向', '已有研究进展', '当今研究面临的问题'],
    ['本体构建', '• LLMs4OL、OLLM 面向文本开展本体学习\n• W3C直接映射、Ontop、RIGOR 由关系表生成 OWL', '• 文本方法难处理表结构，关系库方法强依赖显式外键\n• 面对特殊默认值与多类型条件引用，难准确发现隐含关联'],
    ['Text-to-SQL', '• Spider、BIRD 推动跨领域与真实业务基准评测\n• DIN-SQL、DAIL-SQL、CHESS、MAC-SQL 优化模式筛选', '• 默认外键完备且字段命名规范\n• 面对晦涩缩写、密集码值与无外键库，易引入无关表并漏多跳路径'],
    ['检索增强生成', '• GraphRAG、HippoRAG、LightRAG 探索图索引与双层检索\n• 倒数排名融合（RRF）有效整合多路异构排序', '• 主要面向非结构化文档设计，对本体结构利用不足\n• 直接用于查表时上下文冗余、时延高，难保关联表完整召回'],
    ['本体与智能体融合', '• Allemang 等引入本体语义层，问答准确率由 16% 提至 54%\n• ReAct 等推理行动范式推动自主工具协同', '• 面向无外键表结构的检索增强本体构建方法缺失\n• 充分利用本体的检索增强与运营商客服闭环智能体有待研究'],
  ].map((row) => row.map((cell) => cell.split('\n'))), {
    frame: { x: 0.55, y: 1.94, w: 12.25, h: 4.30 },
    rowHeights: [0.50, 0.95, 0.95, 0.95, 0.95],
    headerSz: 1600,
    bodySz: 1350,
    col0Bold: true,
    lnSpcPct: 112,
  });

  const citSp = setById(
    doc,
    19,
    '代表文献：LLMs4OL (ISWC 2023) · OLLM/HippoRAG (NeurIPS 2024) · RIGOR (2025) · CHESS/LightRAG (2024) · MAC-SQL (COLING 2025) · Allemang等 (2024)',
    { sz: 1100 }
  );
  setShapeBounds(citSp, 0.55, 6.40, 12.25, 0.42);
  setSlideNumber(doc, 4);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[3].slidePath)), [
    '第二页梳理国内外研究现状及当今研究在运营商复杂业务库上的不足。',
    '在本体构建上，现有关系库方法依赖显式外键，难以应对特殊默认值和多类型条件引用；在Text-to-SQL上，缺少外键与晦涩缩写导致模式链接易出错；在检索增强上，主流图检索面向文档设计，难以兼顾精简上下文与多表完整召回；Allemang等虽证明本体语义层可将复杂问答准确率从16%提升到54%，但面向无外键业务库的端到端本体构建、检索增强与客服智能体闭环仍有待系统研究。'
  ], 4);
}

// Helper for all 7 Transparent Figure Slides (Slides 5..11)
function populateFigureSlide(slidePath, slideNum, cfg) {
  const doc = file.editXml(slidePath);
  cleanOleRels(file, slidePath);
  const rId = file.addRelationship(slidePath, REL_IMAGE, `ppt/media/proposal_fig${cfg.figIdx}.png`);

  setById(doc, 2, cfg.title, cfg.titleSz ? { sz: cfg.titleSz } : {});
  setById(doc, 17, cfg.subtitle, cfg.subSz ? { sz: cfg.subSz } : {});

  createTransparentFigurePic(doc, rId, cfg.figIdx, cfg.box || { x: 0.54, y: 1.76, w: 12.25, h: 4.50 });

  const bg = findShapeById(doc, 19);
  const bar = findShapeById(doc, 20);
  const txt = findShapeById(doc, 21);
  const barY = cfg.barY || 6.38;
  const barH = cfg.barH || 0.62;
  if (bg) setShapeBounds(bg, 0.54, barY, 12.25, barH);
  if (bar) setShapeBounds(bar, 0.54, barY, 0.06, barH);
  if (txt) {
    setShapeBounds(txt, 0.72, barY + 0.02, 11.94, barH - 0.04);
    if (cfg.takeawayRich) {
      setRichParagraph(txt, cfg.takeawayRich, { sz: cfg.takeawaySz || 1400, lnSpcPct: 112 });
    } else {
      setTextLines(txt, cfg.takeaway, { sz: cfg.takeawaySz || 1400, lnSpcPct: 112 });
    }
  }

  setSlideNumber(doc, slideNum);
  const nPath = getNotesPathForSlide(file, slidePath);
  if (nPath) setNotes(file.editXml(nPath), cfg.notes, slideNum);
}

// --- Slide 5: 关键科学问题与总体研究框架 (图1) ---
populateFigureSlide(FINAL_SLIDES[4].slidePath, 5, {
  figIdx: 1,
  title: '关键科学问题与总体研究框架',
  subtitle: '由三大关键科学问题引出“本体构建—检索增强—智能体实现”研究闭环',
  box: { x: 0.54, y: 1.74, w: 12.25, h: 4.42 },
  barY: 6.26,
  barH: 0.74,
  takeaway: [
    '三大核心难点：① 语义分散且无外键，需兼顾语义完整与修改可追溯；② 问句常漏中间桥接表且受同名字段干扰；③ 兼顾响应效率与表卡片约束、只读校验及依据可核验。'
  ],
  takeawaySz: 1350,
  notes: [
    '结合背景与现状，课题提炼出图1顶部的三大关键科学问题：数据表结构语义表达模糊、语义信息检索准确率低、运营商客服智能体效率低。',
    '针对这三个问题，总体研究架构分为三项递进的研究内容：研究内容一恢复隐含外键并构建表和字段两层本体；研究内容二确定性实例化并完成多层次检索、实体投票选表与外键路径自适应检索；研究内容三实现安全可控的四层客服智能体，并经客服反馈回流驱动本体持续完善。'
  ]
});

// --- Slide 6: 研究内容1 — 本体构建流程 (图2) ---
populateFigureSlide(FINAL_SLIDES[5].slidePath, 6, {
  figIdx: 2,
  title: '1. 基于SQL表结构的本体构建方法',
  subtitle: '按“隐含依赖恢复 → 依赖驱动迭代生成 → 语义增强校验”构建两层本体',
  takeaway: '关键设计：物理表与本体类一一对应（表→类、字段→数据属性、外键→对象属性）并保留来源标注；循环依赖以强连通分量消环，规则映射保底零遗漏。',
  takeawaySz: 1400,
  notes: [
    '研究内容一针对业务库缺乏显式外键、现有迭代式构建方法无法确定表顺序的问题，设计了图2所示的三步本体构建方案。',
    '第一步发现隐含外键恢复表间依赖；第二步按依赖顺序迭代生成两层OWL本体（环路采用强连通分量合并消环），先规则映射保底字段零遗漏；第三步逐列比对DDL注释补充中文业务语义、编码取值与外键生效条件，并通过覆盖率与逻辑一致性校验。'
  ]
});

// --- Slide 7: 研究内容1 — 隐含外键发现 (图3) ---
populateFigureSlide(FINAL_SLIDES[6].slidePath, 7, {
  figIdx: 3,
  title: '1. 基于SQL表结构的本体构建方法',
  subtitle: '核心机制：语义引导的隐含外键发现与条件包含度验证',
  takeawayRich: [
    '条件包含度验证：Inc(R.A→S.B | φ) = |π', { t: 'A', sub: true }, '(σ', { t: 'φ', sub: true }, '(R)) ∩ π', { t: 'B', sub: true }, '(S)| / |π', { t: 'A', sub: true }, '(σ', { t: 'φ', sub: true }, '(R))| ≥ τ；差异化设谓词φ覆盖普通、特殊业务值（如A≠0）及多类型条件引用，经人工审核确认。'
  ],
  takeawaySz: 1350,
  notes: [
    '图3展示语义引导的隐含外键发现机制：先通过规则匹配与大模型局部上下文语义推断识别隐含关联并消除命名歧义，将其归为普通引用、特殊业务值引用（如默认0表示通用）和多类型条件引用三类，并转为条件谓词φ。',
    '随后结合脱敏统计信息用条件包含度公式进行数据层验证，统计不可得时可回退至语义推荐，最终交业务人员审核确认，形成可追溯的表间依赖关系。'
  ]
});

// --- Slide 8: 研究内容2 — 知识检索增强总览 (图4) ---
populateFigureSlide(FINAL_SLIDES[7].slidePath, 8, {
  figIdx: 4,
  title: '2. 基于本体的Text-to-SQL知识检索增强方法',
  titleSz: 2800,
  subtitle: '“检索负责选表、生成只看卡片”：离线确定性实例化与在线检索生成',
  takeaway: '离线模板实例化（实体层过滤通用审计字段，关系层仅索引外键，每表生成独立完整表卡片）；在线精准选表与路径补全后，面向MySQL 8.0约束式生成只读SQL。',
  takeawaySz: 1350,
  notes: [
    '研究内容二解决文档型检索上下文冗余（单表约2.9万token/14张表）与关联表漏召回问题。',
    '图4展示离线与在线两条链路：离线按确定性模板把本体实例化存入Neo4j、向量库与表卡片库，确保结果可复现、可追溯；在线坚持“检索负责选表、生成只看卡片”，仅把选中表及桥接表卡片与连接条件送入大模型约束生成MySQL 8.0查询语句。'
  ]
});

// --- Slide 9: 研究内容2 — 多层次多维度检索与实体投票 (图5) ---
populateFigureSlide(FINAL_SLIDES[8].slidePath, 9, {
  figIdx: 5,
  title: '2. 基于本体的Text-to-SQL知识检索增强方法',
  titleSz: 2800,
  subtitle: '核心机制一：面向本体的多层次多维度检索与倒数排名实体投票选表',
  takeawayRich: [
    '双粒度关键词提取 + 双层向量召回 + 本体一跳邻接拓展与轮询归并去重；实体投票按倒数排名融合 S(t) = Σ', { t: 'e∈Et', sub: true }, ' 1/(k + r', { t: 'e', sub: true }, ') 选表，再以最大表数与相对阈值截断。'
  ],
  takeawaySz: 1350,
  notes: [
    '图5细化多层次多维度检索流程：从客服问句中分别提取细粒度实体关键词与粗粒度关系关键词，分别在实体层与关系层做向量语义检索。',
    '随后利用本体拓扑开展一跳邻接关系拓展与关系两端实体召回，经交替轮询归并去重后，由每个命中实体为所属表投票，按倒数排名融合累加表得分，对跨通道分数尺度不敏感，可有效抑制长尾弱相关噪声。'
  ]
});

// --- Slide 10: 研究内容2 — 外键路径自适应检索 (图6) ---
populateFigureSlide(FINAL_SLIDES[9].slidePath, 10, {
  figIdx: 6,
  title: '2. 基于本体的Text-to-SQL知识检索增强方法',
  titleSz: 2800,
  subtitle: '核心机制二：语义反馈驱动的外键路径自适应检索与上下文隔离',
  takeaway: '分层路径搜索 + 独立会话表卡片语义判别 + 本体局部表目录匹配定位关键中间表以动态调优路径优先级与深度；经上下文隔离仅向SQL生成传递最终表卡片与连接条件。',
  takeawaySz: 1350,
  notes: [
    '图6针对传统最短路径桥接易出现的等长路径语义歧义与非最短有效路径遗漏问题。',
    '以最高分核心表所在连通分量为锚点，按跳数分层搜索；在独立会话中依托完整表卡片判别语义完整性，若语义缺失则构建轻量局部表目录定位关键中间表，动态调整路径优先级和搜索深度；最终通过上下文隔离避免无关候选路径干扰SQL生成。'
  ]
});

// --- Slide 11: 研究内容3 — 运营商客服智能体架构 (图7) ---
populateFigureSlide(FINAL_SLIDES[10].slidePath, 11, {
  figIdx: 7,
  title: '3. 基于本体的运营商客服智能体设计与实现',
  subtitle: '四层解耦架构、只读安全可控执行与客服反馈迭代闭环',
  takeaway: '知识层、检索层、生成与执行层、应用层分层协作；只读账号+语法/行数校验+敏感脱敏+审计日志保障安全，展示SQL与依据表可核验，客服反馈回流驱动本体演进。',
  takeawaySz: 1350,
  notes: [
    '图7展示运营商客服智能体四层架构：知识层管理本体与三大存储；检索层完成多层次检索、选表与外键路径自适应检索；生成与执行层实施约束式SQL生成、安全校验、只读执行和审计日志；应用层提供客服问答与本体管理界面并支持接口接入智能体平台，形成“使用—反馈—完善”闭环。'
  ]
});

// --- Slide 12: 实验验证与可行性分析 ---
{
  const doc = file.editXml(FINAL_SLIDES[11].slidePath);
  setById(doc, 2, '实验验证与可行性分析');
  setById(doc, 17, '分层评测设计、已有原型基础与尚缺条件解决途径');

  setTableData(doc, [
    ['实验环节', '评测环境、数据与对照基线', '核心评测指标'],
    ['隐含外键发现独立评测', '业务库脱敏抽样统计 + 去显式外键公开基准；严格评测审核前算法原始输出，对比纯大模型推断与传统包含依赖算法。', '隐含关联发现精确率、召回率与F1值（检验三类引用）'],
    ['检索增强消融与综合对比', '200+题六类场景标注集（单表/多表/多跳/口语/歧义/不可答）；消融码值、隐含外键、实体投票与自适应路径，对比全量提示/向量/文档图检索。', '选表召回率/精确率、路径准确率、SQL执行准确率、token量与时延'],
    ['客服应用效用对照实验', '基于真实DDL搭建本地MySQL 8.0仿真库，组织客服对比本智能体与传统人工查表处理同批典型工单。', '工单处理耗时、查询正确率与依据可核验性'],
  ], {
    frame: { x: 0.55, y: 1.82, w: 12.25, h: 3.78 },
    rowHeights: [0.48, 1.04, 1.24, 1.02],
    headerSz: 1550,
    bodySz: 1350,
    col0Bold: true,
    lnSpcPct: 110,
  });

  const oldNote = findShapeById(doc, 19);
  if (oldNote && oldNote.parentNode) oldNote.parentNode.removeChild(oldNote);

  appendCalloutBarFromTemplate(
    file,
    doc,
    'ppt/slides/slide8.xml',
    { x: 0.55, y: 5.76, w: 12.25, h: 1.22 },
    [
      '• 研究基础与已有条件：参与物联网连接管理平台研发；已构建79表/849字段原型检索图谱并初验选表与桥接；具备10核16GB主机、Neo4j/向量库/MySQL 8.0与真实DDL。',
      '• 尚缺条件与解决途径：深化图论与OWL理论；结合脱敏抽样统计与去外键公开基准独立评测外键算法；构建200+标注集与本地仿真库保障安全复现，后期开展客服工单试用。'
    ],
    { sz: 1300, lnSpcPct: 112, spcAftPt: 4 }
  );

  setSlideNumber(doc, 12);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[11].slidePath)), [
    '实验验证分三层：一是隐含外键发现独立评测，用业务库脱敏统计和去显式外键公开基准测人工审核前的算法原始输出；二是在200+题六类场景测试集上开展消融与综合对比；三是在本地MySQL 8.0仿真库组织客服工单对照实验。',
    '可行性方面，我们已完成79表、849字段的原型验证，具备软硬件与真实DDL条件，尚缺数据均已有安全可控的构建与获取路径。'
  ], 12);
}

// --- Slide 13: 可能的创新之处与预期成果 ---
{
  const doc = file.editXml(FINAL_SLIDES[12].slidePath);
  setById(doc, 2, '可能的创新之处与预期成果');
  setById(doc, 17, '三大核心创新点与可量化研究目标');

  const row1Ids = [18, 19, 20, 21, 22];
  const row2Ids = [23, 24, 25, 26, 27];
  const row3Ids = [28, 29, 30, 31];
  for (const id of row1Ids) shiftShapeY(findShapeById(doc, id), -0.34);
  for (const id of row2Ids) shiftShapeY(findShapeById(doc, id), -0.46);
  for (const id of row3Ids) shiftShapeY(findShapeById(doc, id), -0.58);

  setById(doc, 19, 'SQL表结构本体构建', { sz: 1900 });
  setById(doc, 20, '提出语义引导的隐含外键发现，统一处理普通、特殊业务值与多类型条件引用并经条件包含度验证。', { sz: 1650 });
  setById(doc, 21, '按表间依赖迭代生成物理表一一对应的两层OWL本体并补齐语义与码值，规范且可追溯。', { sz: 1500 });

  setById(doc, 24, '本体驱动检索增强', { sz: 1900 });
  setById(doc, 25, '将本体确定性实例化为双层实体与独立表卡片，融合双层向量检索、本体推理与倒数排名投票选表。', { sz: 1650 });
  setById(doc, 26, '设计语义反馈驱动的外键路径自适应检索与上下文隔离，解决等长路径歧义与非最短路径遗漏。', { sz: 1450 });

  setById(doc, 29, '安全可控客服智能体', { sz: 1900 });
  setById(doc, 30, '实现覆盖本体构建、图谱检索、SQL生成、只读执行与结果解释的运营商客服智能体工程方案。', { sz: 1650 });
  setById(doc, 31, '结合安全校验、审计日志、依据展示与本体审核管理功能，形成持续演进的业务知识闭环。', { sz: 1500 });

  appendCalloutBarFromTemplate(
    file,
    doc,
    'ppt/slides/slide8.xml',
    { x: 0.60, y: 6.12, w: 12.06, h: 0.86 },
    [
      '预期成果与量化目标：构建覆盖业务库全部表和字段、隐含外键准确的领域本体底座；实现精准低时延检索增强（预期选表召回率≥90%、上下文规模较文档型图检索减少80%以上、SQL执行准确率显著提升）；交付可用智能体缩短客服工单处理耗时并完成硕士学位论文。'
    ],
    { sz: 1350, lnSpcPct: 114 }
  );

  setSlideNumber(doc, 13);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[12].slidePath)), [
    '课题的三大创新点分别落在无外键表结构本体构建、本体驱动的多层次与路径自适应检索增强，以及安全可控、可核验闭环的客服智能体工程方案。',
    '量化目标明确：本体全库覆盖、选表召回率不低于90%、上下文规模较文档型图检索减少80%以上，最终缩短一线客服数据查询工单处理耗时。'
  ], 13);
}

// --- Slide 14: 学位论文工作计划 ---
{
  const doc = file.editXml(FINAL_SLIDES[13].slidePath);
  setById(doc, 2, '学位论文工作计划');
  setById(doc, 17, '2026年9月—2028年5月');
  setTableData(doc, [
    ['时间', '研究内容', '预期效果'],
    ['2026.09—2026.12', '前期调研', '完成开题报告'],
    ['2027.01—2027.03', '构建测试集，复现基线方法', '得到基线实验结果'],
    ['2027.03—2027.05', '隐含外键发现、表结构本体构建与全量实例化', '本体覆盖全部业务表，外键完整准确'],
    ['2027.05—2027.07', '多层次多维度检索优化', '选表召回率和SQL准确率达到预期'],
    ['2027.07—2027.09', '对比实验与消融实验', '形成完整的实验结论'],
    ['2027.09—2027.12', '智能体开发与运营商客服用户实验', '智能体稳定可用，验证效率提升'],
    ['2028.01—2028.05', '总结研究成果', '完成毕业论文，准备答辩'],
  ], {
    headerSz: 1650,
    bodySz: 1380,
    col0Bold: true,
  });
  setSlideNumber(doc, 14);
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[13].slidePath)), [
    '工作计划涵盖2026年9月至2028年5月共七个阶段，与开题报告正文保持完全一致，稳步推进测试集与基线复现、本体构建与实例化、检索优化、对比与消融实验、智能体开发试用及论文定稿答辩。'
  ], 14);
}

// --- Slide 15: 致谢 ---
{
  const doc = file.editXml(FINAL_SLIDES[14].slidePath);
  setById(doc, 8, '请 各 位 专 家 批 评 指 正 ！');
  const labSp = setById(doc, 5, 'AIoT实验室 · 王涛');
  setShapeBounds(labSp, 4.17, 5.81, 5.00, 0.50);
  for (const pPr of getElementsByLocal(labSp, 'pPr')) pPr.setAttribute('algn', 'ctr');
  setNotes(file.editXml(getNotesPathForSlide(file, FINAL_SLIDES[14].slidePath)), [
    '以上就是我的开题汇报全部内容，恳请各位专家老师批评指正，谢谢大家！'
  ], 15);
}

// =========================================================================
// REBUILD presentation.xml & PRUNE UNUSED TEMPLATE PARTS
// =========================================================================
{
  const presDoc = file.editXml('ppt/presentation.xml');
  const sldIdLst = getElementsByLocal(presDoc, 'sldIdLst')[0];

  const existingRelToId = new Map();
  let maxId = 256;
  for (const el of getDirectChildrenByLocal(sldIdLst, 'sldId')) {
    const rid = el.getAttributeNS(NS_R, 'id');
    const idVal = parseInt(el.getAttribute('id') || '256', 10);
    existingRelToId.set(rid, idVal);
    if (idVal > maxId) maxId = idVal;
    sldIdLst.removeChild(el);
  }

  const keptSlidePaths = new Set(FINAL_SLIDES.map((s) => s.slidePath));
  for (const item of FINAL_SLIDES) {
    const rid = findPresRelId(file, item.slidePath);
    if (!rid) throw new Error(`Missing pres rel for ${item.slidePath}`);
    const sldIdEl = presDoc.createElementNS(NS_P, 'p:sldId');
    const idVal = existingRelToId.has(rid) ? existingRelToId.get(rid) : ++maxId;
    sldIdEl.setAttribute('id', String(idVal));
    sldIdEl.setAttributeNS(NS_R, 'r:id', rid);
    sldIdLst.appendChild(sldIdEl);
  }

  for (let i = 1; i <= 18; i++) {
    const sp = `ppt/slides/slide${i}.xml`;
    if (keptSlidePaths.has(sp)) continue;
    const rid = findPresRelId(file, sp);
    if (rid) file.removeRelationship('ppt/presentation.xml', rid);
    const np = getNotesPathForSlide(file, sp);
    if (np && file.has(np)) file.removePart(np);
    if (file.has(sp)) file.removePart(sp);
  }

  const obsoleteParts = [
    'ppt/embeddings/oleObject1.bin',
    'ppt/embeddings/oleObject2.bin',
    'ppt/embeddings/oleObject3.bin',
    'ppt/embeddings/oleObject4.bin',
    'ppt/drawings/vmlDrawing1.vml',
    'ppt/drawings/vmlDrawing2.vml',
    'ppt/drawings/vmlDrawing3.vml',
    'ppt/drawings/vmlDrawing4.vml',
    'ppt/media/image8.png',
    'ppt/media/image9.png',
    'ppt/media/image10.png',
    'ppt/media/image11.png',
    'ppt/media/image12.png',
    'ppt/media/image13.png',
  ];
  for (const p of obsoleteParts) {
    if (file.has(p)) file.removePart(p);
  }
}

await save(OUT_PATH, file);
console.log('Successfully generated refactored 15-slide deck:', OUT_PATH);
