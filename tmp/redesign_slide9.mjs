import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const EMU = 914400;
const emu = (inches) => String(Math.round(inches * EMU));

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

function makeFontRun(doc, text, opts = {}) {
  const r = doc.createElementNS(NS_A, 'a:r');
  const rPr = doc.createElementNS(NS_A, 'a:rPr');
  rPr.setAttribute('lang', 'zh-CN');
  rPr.setAttribute('altLang', 'en-US');
  rPr.setAttribute('sz', String(opts.sz ?? 1100));
  if (opts.b) rPr.setAttribute('b', '1');
  if (opts.i) rPr.setAttribute('i', '1');
  if (opts.baseline !== undefined) rPr.setAttribute('baseline', String(opts.baseline));
  rPr.setAttribute('dirty', '0');

  const fill = doc.createElementNS(NS_A, 'a:solidFill');
  const clr = doc.createElementNS(NS_A, 'a:srgbClr');
  clr.setAttribute('val', opts.color ?? '1E293B');
  fill.appendChild(clr);
  rPr.appendChild(fill);

  const latin = doc.createElementNS(NS_A, 'a:latin');
  latin.setAttribute('typeface', opts.font ?? '微软雅黑');
  rPr.appendChild(latin);
  const ea = doc.createElementNS(NS_A, 'a:ea');
  ea.setAttribute('typeface', opts.font ?? '微软雅黑');
  rPr.appendChild(ea);

  r.appendChild(rPr);
  const t = doc.createElementNS(NS_A, 'a:t');
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function makeRectShape(doc, { id, name, x, y, w, h, fillHex, borderHex, borderPt = 0.75, prst = 'rect' }) {
  const sp = doc.createElementNS(NS_P, 'p:sp');
  const nv = doc.createElementNS(NS_P, 'p:nvSpPr');
  const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPr.setAttribute('id', String(id));
  cNvPr.setAttribute('name', name);
  const cNvSpPr = doc.createElementNS(NS_P, 'p:cNvSpPr');
  const nvPr = doc.createElementNS(NS_P, 'p:nvPr');
  nv.appendChild(cNvPr);
  nv.appendChild(cNvSpPr);
  nv.appendChild(nvPr);
  sp.appendChild(nv);

  const spPr = doc.createElementNS(NS_P, 'p:spPr');
  const xfrm = doc.createElementNS(NS_A, 'a:xfrm');
  const off = doc.createElementNS(NS_A, 'a:off');
  off.setAttribute('x', emu(x));
  off.setAttribute('y', emu(y));
  const ext = doc.createElementNS(NS_A, 'a:ext');
  ext.setAttribute('cx', emu(w));
  ext.setAttribute('cy', emu(h));
  xfrm.appendChild(off);
  xfrm.appendChild(ext);
  spPr.appendChild(xfrm);

  const geom = doc.createElementNS(NS_A, 'a:prstGeom');
  geom.setAttribute('prst', prst);
  geom.appendChild(doc.createElementNS(NS_A, 'a:avLst'));
  spPr.appendChild(geom);

  if (fillHex) {
    const sf = doc.createElementNS(NS_A, 'a:solidFill');
    const sc = doc.createElementNS(NS_A, 'a:srgbClr');
    sc.setAttribute('val', fillHex);
    sf.appendChild(sc);
    spPr.appendChild(sf);
  } else {
    spPr.appendChild(doc.createElementNS(NS_A, 'a:noFill'));
  }

  const ln = doc.createElementNS(NS_A, 'a:ln');
  if (borderHex) {
    ln.setAttribute('w', String(Math.round(borderPt * 12700)));
    const sf = doc.createElementNS(NS_A, 'a:solidFill');
    const sc = doc.createElementNS(NS_A, 'a:srgbClr');
    sc.setAttribute('val', borderHex);
    sf.appendChild(sc);
    ln.appendChild(sf);
  } else {
    ln.appendChild(doc.createElementNS(NS_A, 'a:noFill'));
  }
  spPr.appendChild(ln);
  sp.appendChild(spPr);

  const txBody = doc.createElementNS(NS_P, 'p:txBody');
  txBody.appendChild(doc.createElementNS(NS_A, 'a:bodyPr'));
  txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));
  txBody.appendChild(doc.createElementNS(NS_A, 'a:p'));
  sp.appendChild(txBody);
  return sp;
}

function makeTextBox(doc, { id, name, x, y, w, h, paragraphs, anchor = 't', lIns = 0.05, rIns = 0.05, tIns = 0.03, bIns = 0.03 }) {
  const sp = doc.createElementNS(NS_P, 'p:sp');
  const nv = doc.createElementNS(NS_P, 'p:nvSpPr');
  const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPr.setAttribute('id', String(id));
  cNvPr.setAttribute('name', name);
  const cNvSpPr = doc.createElementNS(NS_P, 'p:cNvSpPr');
  cNvSpPr.setAttribute('txBox', '1');
  const nvPr = doc.createElementNS(NS_P, 'p:nvPr');
  nv.appendChild(cNvPr);
  nv.appendChild(cNvSpPr);
  nv.appendChild(nvPr);
  sp.appendChild(nv);

  const spPr = doc.createElementNS(NS_P, 'p:spPr');
  const xfrm = doc.createElementNS(NS_A, 'a:xfrm');
  const off = doc.createElementNS(NS_A, 'a:off');
  off.setAttribute('x', emu(x));
  off.setAttribute('y', emu(y));
  const ext = doc.createElementNS(NS_A, 'a:ext');
  ext.setAttribute('cx', emu(w));
  ext.setAttribute('cy', emu(h));
  xfrm.appendChild(off);
  xfrm.appendChild(ext);
  spPr.appendChild(xfrm);
  const geom = doc.createElementNS(NS_A, 'a:prstGeom');
  geom.setAttribute('prst', 'rect');
  geom.appendChild(doc.createElementNS(NS_A, 'a:avLst'));
  spPr.appendChild(geom);
  spPr.appendChild(doc.createElementNS(NS_A, 'a:noFill'));
  sp.appendChild(spPr);

  const txBody = doc.createElementNS(NS_P, 'p:txBody');
  const bodyPr = doc.createElementNS(NS_A, 'a:bodyPr');
  bodyPr.setAttribute('wrap', 'square');
  bodyPr.setAttribute('anchor', anchor);
  bodyPr.setAttribute('lIns', emu(lIns));
  bodyPr.setAttribute('rIns', emu(rIns));
  bodyPr.setAttribute('tIns', emu(tIns));
  bodyPr.setAttribute('bIns', emu(bIns));
  txBody.appendChild(bodyPr);
  txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));

  for (const para of paragraphs) {
    const p = doc.createElementNS(NS_A, 'a:p');
    const pPr = doc.createElementNS(NS_A, 'a:pPr');
    if (para.algn) pPr.setAttribute('algn', para.algn);
    if (para.lnSpcPct) {
      const ls = doc.createElementNS(NS_A, 'a:lnSpc');
      const spc = doc.createElementNS(NS_A, 'a:spcPct');
      spc.setAttribute('val', String(Math.round(para.lnSpcPct * 1000)));
      ls.appendChild(spc);
      pPr.appendChild(ls);
    }
    if (para.spcAftPt) {
      const sa = doc.createElementNS(NS_A, 'a:spcAft');
      const spc = doc.createElementNS(NS_A, 'a:spcPts');
      spc.setAttribute('val', String(Math.round(para.spcAftPt * 100)));
      sa.appendChild(spc);
      pPr.appendChild(sa);
    }
    p.appendChild(pPr);
    for (const runSpec of para.runs) {
      p.appendChild(makeFontRun(doc, runSpec.text, runSpec));
    }
    txBody.appendChild(p);
  }
  sp.appendChild(txBody);
  return sp;
}

function makeBorderLine(doc, tag, hex, pt = 0.75) {
  const ln = doc.createElementNS(NS_A, `a:${tag}`);
  ln.setAttribute('w', String(Math.round(pt * 12700)));
  ln.setAttribute('cap', 'flat');
  ln.setAttribute('cmpd', 'sng');
  ln.setAttribute('algn', 'ctr');
  const sf = doc.createElementNS(NS_A, 'a:solidFill');
  const sc = doc.createElementNS(NS_A, 'a:srgbClr');
  sc.setAttribute('val', hex);
  sf.appendChild(sc);
  ln.appendChild(sf);
  return ln;
}

function makeTableFrame(doc, { id, name, x, y, w, h, colWidths, rows }) {
  const gf = doc.createElementNS(NS_P, 'p:graphicFrame');
  const nv = doc.createElementNS(NS_P, 'p:nvGraphicFramePr');
  const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPr.setAttribute('id', String(id));
  cNvPr.setAttribute('name', name);
  const cNvGfPr = doc.createElementNS(NS_P, 'p:cNvGraphicFramePr');
  const locks = doc.createElementNS(NS_A, 'a:graphicFrameLocks');
  locks.setAttribute('noGrp', '1');
  cNvGfPr.appendChild(locks);
  const nvPr = doc.createElementNS(NS_P, 'p:nvPr');
  nv.appendChild(cNvPr);
  nv.appendChild(cNvGfPr);
  nv.appendChild(nvPr);
  gf.appendChild(nv);

  const xfrm = doc.createElementNS(NS_P, 'p:xfrm');
  const off = doc.createElementNS(NS_A, 'a:off');
  off.setAttribute('x', emu(x));
  off.setAttribute('y', emu(y));
  const ext = doc.createElementNS(NS_A, 'a:ext');
  ext.setAttribute('cx', emu(w));
  ext.setAttribute('cy', emu(h));
  xfrm.appendChild(off);
  xfrm.appendChild(ext);
  gf.appendChild(xfrm);

  const graphic = doc.createElementNS(NS_A, 'a:graphic');
  const gd = doc.createElementNS(NS_A, 'a:graphicData');
  gd.setAttribute('uri', 'http://schemas.openxmlformats.org/drawingml/2006/table');

  const tbl = doc.createElementNS(NS_A, 'a:tbl');
  const tblPr = doc.createElementNS(NS_A, 'a:tblPr');
  tblPr.setAttribute('firstRow', '1');
  tblPr.setAttribute('bandRow', '1');
  tbl.appendChild(tblPr);

  const tblGrid = doc.createElementNS(NS_A, 'a:tblGrid');
  for (const cw of colWidths) {
    const gc = doc.createElementNS(NS_A, 'a:gridCol');
    gc.setAttribute('w', emu(cw));
    tblGrid.appendChild(gc);
  }
  tbl.appendChild(tblGrid);

  for (const rowSpec of rows) {
    const tr = doc.createElementNS(NS_A, 'a:tr');
    tr.setAttribute('h', emu(rowSpec.h));
    for (const cellSpec of rowSpec.cells) {
      const tc = doc.createElementNS(NS_A, 'a:tc');
      const txBody = doc.createElementNS(NS_A, 'a:txBody');
      const bodyPr = doc.createElementNS(NS_A, 'a:bodyPr');
      txBody.appendChild(bodyPr);
      txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));

      for (const lineSpec of cellSpec.lines) {
        const p = doc.createElementNS(NS_A, 'a:p');
        const pPr = doc.createElementNS(NS_A, 'a:pPr');
        pPr.setAttribute('algn', cellSpec.algn ?? 'l');
        const ls = doc.createElementNS(NS_A, 'a:lnSpc');
        const pct = doc.createElementNS(NS_A, 'a:spcPct');
        pct.setAttribute('val', '115000');
        ls.appendChild(pct);
        pPr.appendChild(ls);
        p.appendChild(pPr);
        for (const rSpec of lineSpec) {
          p.appendChild(makeFontRun(doc, rSpec.text, rSpec));
        }
        txBody.appendChild(p);
      }
      tc.appendChild(txBody);

      const tcPr = doc.createElementNS(NS_A, 'a:tcPr');
      tcPr.setAttribute('marL', emu(0.07));
      tcPr.setAttribute('marR', emu(0.07));
      tcPr.setAttribute('marT', emu(0.05));
      tcPr.setAttribute('marB', emu(0.05));
      tcPr.setAttribute('anchor', 'ctr');
      const bClr = rowSpec.isHeader ? '003F87' : 'CBD5E1';
      tcPr.appendChild(makeBorderLine(doc, 'lnL', bClr, 0.75));
      tcPr.appendChild(makeBorderLine(doc, 'lnR', bClr, 0.75));
      tcPr.appendChild(makeBorderLine(doc, 'lnT', bClr, 0.75));
      tcPr.appendChild(makeBorderLine(doc, 'lnB', bClr, 0.75));
      const sf = doc.createElementNS(NS_A, 'a:solidFill');
      const sc = doc.createElementNS(NS_A, 'a:srgbClr');
      sc.setAttribute('val', rowSpec.fill);
      sf.appendChild(sc);
      tcPr.appendChild(sf);
      tc.appendChild(tcPr);

      tr.appendChild(tc);
    }
    tbl.appendChild(tr);
  }

  gd.appendChild(tbl);
  graphic.appendChild(gd);
  gf.appendChild(graphic);
  return gf;
}

const pptx = await openOfficeFile(PPTX_PATH);
const slideDoc = pptx.editXml('ppt/slides/slide9.xml');
const spTree = getElementsByLocal(slideDoc, 'spTree')[0];

// 1. Remove old leftover shapes id=19, 20, 21 and locate id=101 (图3) and AlternateContent (oMath id=4)
let picFig3 = null;
let oMathNode = null;
const toRemove = [];
for (let c = spTree.firstChild; c; c = c.nextSibling) {
  if (c.nodeType !== 1) continue;
  const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
  const sid = cNvPr ? cNvPr.getAttribute('id') : null;
  if (sid === '19' || sid === '20' || sid === '21') toRemove.push(c);
  if (sid === '101') picFig3 = c;
  if (c.localName === 'AlternateContent' && sid === '4') oMathNode = c;
}
for (const n of toRemove) spTree.removeChild(n);
if (!picFig3) throw new Error('图3 (id=101) not found on slide9.xml');
if (!oMathNode) throw new Error('Native oMath AlternateContent (id=4) not found on slide9.xml');

// 2. Slightly adjust 图3 position/size (keep exact aspect ratio 7.96/4.96 = 1.6048) to create clean margin & gap
{
  const xfrm = getElementsByLocal(picFig3, 'xfrm')[0];
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
  const newW = 7.40;
  const newH = 7.40 / (7.957 / 4.961);
  off.setAttribute('x', emu(5.68));
  off.setAttribute('y', emu(2.06));
  ext.setAttribute('cx', emu(newW));
  ext.setAttribute('cy', emu(newH));
}

// 3. Reposition and scale native oMath equation (Choice & Fallback) cleanly inside the top-left formula card
spTree.removeChild(oMathNode);
for (const xfrm of getElementsByLocal(oMathNode, 'xfrm')) {
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
  if (off && ext) {
    off.setAttribute('x', emu(0.60));
    off.setAttribute('y', emu(2.34));
    ext.setAttribute('cx', emu(4.78));
    ext.setAttribute('cy', emu(0.76));
  }
}
for (const rPr of getElementsByLocal(oMathNode, 'rPr')) {
  rPr.setAttribute('sz', '1450');
}

// 4. Add top-left Formula Card (background + left accent bar + title + native oMath + concise explanation)
const cardX = 0.48;
const cardY = 1.92;
const cardW = 5.02;
const cardH = 2.14;

spTree.appendChild(makeRectShape(slideDoc, {
  id: 201,
  name: '公式卡片底色',
  x: cardX,
  y: cardY,
  w: cardW,
  h: cardH,
  fillHex: 'EEF4FB',
  borderHex: 'C5D7EC',
  borderPt: 0.75,
}));

spTree.appendChild(makeRectShape(slideDoc, {
  id: 202,
  name: '公式卡片强调条',
  x: cardX,
  y: cardY,
  w: 0.06,
  h: cardH,
  fillHex: '003F87',
  borderHex: null,
}));

spTree.appendChild(makeTextBox(slideDoc, {
  id: 203,
  name: '公式卡片标题',
  x: cardX + 0.14,
  y: cardY + 0.06,
  w: cardW - 0.22,
  h: 0.30,
  paragraphs: [
    {
      runs: [{ text: '条件包含度验证公式', sz: 1250, b: true, color: '003F87' }],
    },
  ],
}));

// Place native oMath equation on top of card background
spTree.appendChild(oMathNode);

// Concise formula explanation below equation
spTree.appendChild(makeTextBox(slideDoc, {
  id: 204,
  name: '公式符号说明',
  x: cardX + 0.14,
  y: cardY + 1.24,
  w: cardW - 0.22,
  h: 0.84,
  paragraphs: [
    {
      lnSpcPct: 118,
      spcAftPt: 3,
      runs: [
        { text: '• 含义：', sz: 1050, b: true, color: '003F87' },
        { text: '满足条件 ', sz: 1050, color: '1E293B' },
        { text: 'φ', sz: 1050, i: true, color: '1E293B' },
        { text: ' 的有效取值落入目标主键集合的比例', sz: 1050, color: '1E293B' },
      ],
    },
    {
      lnSpcPct: 118,
      runs: [
        { text: '• 符号：', sz: 1050, b: true, color: '003F87' },
        { text: 'σ', sz: 1050, i: true, color: '1E293B' },
        { text: 'φ', sz: 900, i: true, baseline: -25000, color: '1E293B' },
        { text: '(R)', sz: 1050, i: true, color: '1E293B' },
        { text: ' 条件记录子集；', sz: 1050, color: '1E293B' },
        { text: 'π(·)', sz: 1050, i: true, color: '1E293B' },
        { text: ' 非空去重值集；', sz: 1050, color: '1E293B' },
        { text: 'τ', sz: 1050, i: true, color: '1E293B' },
        { text: '≈1 容错阈值', sz: 1050, color: '1E293B' },
      ],
    },
  ],
}));

// 5. Add bottom-left Three Reference Types Comparison Table (4 rows x 3 cols)
const tblY = 4.22;
const tblH = 2.66;
spTree.appendChild(makeTableFrame(slideDoc, {
  id: 205,
  name: '三类引用关系对照表',
  x: cardX,
  y: tblY,
  w: cardW,
  h: tblH,
  colWidths: [1.14, 2.48, 1.40],
  rows: [
    {
      h: 0.38,
      fill: '003F87',
      isHeader: true,
      cells: [
        { algn: 'ctr', lines: [[{ text: '引用类型', sz: 1100, b: true, color: 'FFFFFF' }]] },
        { algn: 'l', lines: [[{ text: '业务含义与示例', sz: 1100, b: true, color: 'FFFFFF' }]] },
        { algn: 'ctr', lines: [[{ text: '条件谓词 φ', sz: 1100, b: true, color: 'FFFFFF' }]] },
      ],
    },
    {
      h: 0.66,
      fill: 'FFFFFF',
      cells: [
        { algn: 'ctr', lines: [[{ text: '普通引用', sz: 1050, b: true, color: '003F87' }]] },
        { algn: 'l', lines: [[{ text: '字段直接指向目标主键（如企业ID→企业表）', sz: 1000, color: '1E293B' }]] },
        {
          algn: 'ctr',
          lines: [
            [{ text: 'φ = True', sz: 1000, b: true, color: '003F87' }],
            [{ text: '全量验证', sz: 950, color: '475569' }],
          ],
        },
      ],
    },
    {
      h: 0.78,
      fill: 'EEF4FB',
      cells: [
        {
          algn: 'ctr',
          lines: [
            [{ text: '特殊业务值', sz: 1050, b: true, color: '003F87' }],
            [{ text: '引用', sz: 1050, b: true, color: '003F87' }],
          ],
        },
        { algn: 'l', lines: [[{ text: '默认值表通用含义而非外键（如 0 表通用配置）', sz: 1000, color: '1E293B' }]] },
        {
          algn: 'ctr',
          lines: [
            [{ text: '过滤特殊值', sz: 1000, b: true, color: '003F87' }],
            [{ text: '（如 A ≠ 0）', sz: 950, color: '475569' }],
          ],
        },
      ],
    },
    {
      h: 0.84,
      fill: 'FFFFFF',
      cells: [
        {
          algn: 'ctr',
          lines: [
            [{ text: '多类型', sz: 1050, b: true, color: '003F87' }],
            [{ text: '条件引用', sz: 1050, b: true, color: '003F87' }],
          ],
        },
        { algn: 'l', lines: [[{ text: '同字段按类型指向不同表（如对象ID→企业/套餐/卡）', sz: 1000, color: '1E293B' }]] },
        {
          algn: 'ctr',
          lines: [
            [{ text: '按类型分集', sz: 1000, b: true, color: '003F87' }],
            [{ text: '（如 type = k）', sz: 950, color: '475569' }],
          ],
        },
      ],
    },
  ],
}));

await save(PPTX_PATH, pptx);
console.log('Redesigned Slide 9 cleanly while preserving native oMath equation and all user edits.');
