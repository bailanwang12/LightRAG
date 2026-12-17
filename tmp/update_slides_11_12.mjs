import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const NS_MC = 'http://schemas.openxmlformats.org/markup-compatibility/2006';
const NS_A14 = 'http://schemas.microsoft.com/office/drawing/2010/main';
const NS_M = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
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
  rPr.setAttribute('sz', String(opts.sz ?? 1200));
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

function makeBorderlessRect(doc, { id, name, x, y, w, h, fillHex }) {
  const sp = doc.createElementNS(NS_P, 'p:sp');
  const nv = doc.createElementNS(NS_P, 'p:nvSpPr');
  const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPr.setAttribute('id', String(id));
  cNvPr.setAttribute('name', name);
  nv.appendChild(cNvPr);
  nv.appendChild(doc.createElementNS(NS_P, 'p:cNvSpPr'));
  nv.appendChild(doc.createElementNS(NS_P, 'p:nvPr'));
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

  const sf = doc.createElementNS(NS_A, 'a:solidFill');
  const sc = doc.createElementNS(NS_A, 'a:srgbClr');
  sc.setAttribute('val', fillHex);
  sf.appendChild(sc);
  spPr.appendChild(sf);

  const ln = doc.createElementNS(NS_A, 'a:ln');
  ln.appendChild(doc.createElementNS(NS_A, 'a:noFill'));
  spPr.appendChild(ln);
  sp.appendChild(spPr);

  const txBody = doc.createElementNS(NS_P, 'p:txBody');
  txBody.appendChild(doc.createElementNS(NS_A, 'a:bodyPr'));
  txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));
  txBody.appendChild(doc.createElementNS(NS_A, 'a:p'));
  sp.appendChild(txBody);
  return sp;
}

function makeRichTextBox(doc, { id, name, x, y, w, h, paragraphs, anchor = 'ctr', lIns = 0.08, rIns = 0.08, tIns = 0.05, bIns = 0.05 }) {
  const sp = doc.createElementNS(NS_P, 'p:sp');
  const nv = doc.createElementNS(NS_P, 'p:nvSpPr');
  const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
  cNvPr.setAttribute('id', String(id));
  cNvPr.setAttribute('name', name);
  const cNvSpPr = doc.createElementNS(NS_P, 'p:cNvSpPr');
  cNvSpPr.setAttribute('txBox', '1');
  nv.appendChild(cNvPr);
  nv.appendChild(cNvSpPr);
  nv.appendChild(doc.createElementNS(NS_P, 'p:nvPr'));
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
      const pct = doc.createElementNS(NS_A, 'a:spcPct');
      pct.setAttribute('val', String(Math.round(para.lnSpcPct * 1000)));
      ls.appendChild(pct);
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

// Build native PowerPoint oMath shape for Formula (2): S(t) = Σ_{e∈E_t} 1/(k + r_e)
function makeFormula2MathShape(doc, { id, name, x, y, w, h, sz = 1550 }) {
  const mkMathRPr = (italic = true) => {
    const rPr = doc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    rPr.setAttribute('altLang', 'en-US');
    rPr.setAttribute('sz', String(sz));
    rPr.setAttribute('i', italic ? '1' : '0');
    const fill = doc.createElementNS(NS_A, 'a:solidFill');
    const clr = doc.createElementNS(NS_A, 'a:srgbClr');
    clr.setAttribute('val', '0F172A');
    fill.appendChild(clr);
    rPr.appendChild(fill);
    const latin = doc.createElementNS(NS_A, 'a:latin');
    latin.setAttribute('typeface', 'Cambria Math');
    rPr.appendChild(latin);
    return rPr;
  };
  const mkCtrlPr = () => {
    const cp = doc.createElementNS(NS_M, 'm:ctrlPr');
    cp.appendChild(mkMathRPr(false));
    return cp;
  };
  const mkMRun = (text, plain = false) => {
    const mr = doc.createElementNS(NS_M, 'm:r');
    if (plain) {
      const mrPr = doc.createElementNS(NS_M, 'm:rPr');
      const sty = doc.createElementNS(NS_M, 'm:sty');
      sty.setAttributeNS(NS_M, 'm:val', 'p');
      mrPr.appendChild(sty);
      mr.appendChild(mrPr);
    }
    mr.appendChild(mkMathRPr(!plain));
    const mt = doc.createElementNS(NS_M, 'm:t');
    mt.textContent = text;
    mr.appendChild(mt);
    return mr;
  };
  const mkSub = (baseText, subText) => {
    const sSub = doc.createElementNS(NS_M, 'm:sSub');
    const sSubPr = doc.createElementNS(NS_M, 'm:sSubPr');
    sSubPr.appendChild(mkCtrlPr());
    sSub.appendChild(sSubPr);
    const e = doc.createElementNS(NS_M, 'm:e');
    e.appendChild(mkMRun(baseText, false));
    sSub.appendChild(e);
    const sub = doc.createElementNS(NS_M, 'm:sub');
    sub.appendChild(mkMRun(subText, false));
    sSub.appendChild(sub);
    return sSub;
  };

  // Build m:oMath
  const oMath = doc.createElementNS(NS_M, 'm:oMath');
  oMath.appendChild(mkMRun('S', false));
  {
    const d = doc.createElementNS(NS_M, 'm:d');
    const dPr = doc.createElementNS(NS_M, 'm:dPr');
    dPr.appendChild(mkCtrlPr());
    d.appendChild(dPr);
    const e = doc.createElementNS(NS_M, 'm:e');
    e.appendChild(mkMRun('t', false));
    d.appendChild(e);
    oMath.appendChild(d);
  }
  oMath.appendChild(mkMRun('=', true));

  // Summation ∑_{e ∈ E_t}
  {
    const nary = doc.createElementNS(NS_M, 'm:nary');
    const naryPr = doc.createElementNS(NS_M, 'm:naryPr');
    const chr = doc.createElementNS(NS_M, 'm:chr');
    chr.setAttributeNS(NS_M, 'm:val', '∑');
    const limLoc = doc.createElementNS(NS_M, 'm:limLoc');
    limLoc.setAttributeNS(NS_M, 'm:val', 'undOvr');
    const supHide = doc.createElementNS(NS_M, 'm:supHide');
    supHide.setAttributeNS(NS_M, 'm:val', '1');
    naryPr.appendChild(chr);
    naryPr.appendChild(limLoc);
    naryPr.appendChild(supHide);
    naryPr.appendChild(mkCtrlPr());
    nary.appendChild(naryPr);

    const sub = doc.createElementNS(NS_M, 'm:sub');
    sub.appendChild(mkMRun('e', false));
    sub.appendChild(mkMRun('∈', true));
    sub.appendChild(mkSub('E', 't'));
    nary.appendChild(sub);
    nary.appendChild(doc.createElementNS(NS_M, 'm:sup'));

    // Fraction 1 / (k + r_e)
    const e = doc.createElementNS(NS_M, 'm:e');
    const f = doc.createElementNS(NS_M, 'm:f');
    const fPr = doc.createElementNS(NS_M, 'm:fPr');
    fPr.appendChild(mkCtrlPr());
    f.appendChild(fPr);
    const num = doc.createElementNS(NS_M, 'm:num');
    num.appendChild(mkMRun('1', true));
    f.appendChild(num);
    const den = doc.createElementNS(NS_M, 'm:den');
    den.appendChild(mkMRun('k', false));
    den.appendChild(mkMRun('+', true));
    den.appendChild(mkSub('r', 'e'));
    f.appendChild(den);
    e.appendChild(f);
    nary.appendChild(e);
    oMath.appendChild(nary);
  }

  // Choice shape
  const makeSp = (withMath) => {
    const sp = doc.createElementNS(NS_P, 'p:sp');
    const nv = doc.createElementNS(NS_P, 'p:nvSpPr');
    const cNvPr = doc.createElementNS(NS_P, 'p:cNvPr');
    cNvPr.setAttribute('id', String(id));
    cNvPr.setAttribute('name', name);
    const cNvSpPr = doc.createElementNS(NS_P, 'p:cNvSpPr');
    cNvSpPr.setAttribute('txBox', '1');
    nv.appendChild(cNvPr);
    nv.appendChild(cNvSpPr);
    nv.appendChild(doc.createElementNS(NS_P, 'p:nvPr'));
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
    bodyPr.setAttribute('anchor', 'ctr');
    txBody.appendChild(bodyPr);
    txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));

    const p = doc.createElementNS(NS_A, 'a:p');
    const pPr = doc.createElementNS(NS_A, 'a:pPr');
    pPr.setAttribute('algn', 'ctr');
    p.appendChild(pPr);

    if (withMath) {
      const a14m = doc.createElementNS(NS_A14, 'a14:m');
      const oMathPara = doc.createElementNS(NS_M, 'm:oMathPara');
      const oMathParaPr = doc.createElementNS(NS_M, 'm:oMathParaPr');
      const jc = doc.createElementNS(NS_M, 'm:jc');
      jc.setAttributeNS(NS_M, 'm:val', 'centerGroup');
      oMathParaPr.appendChild(jc);
      oMathPara.appendChild(oMathParaPr);
      oMathPara.appendChild(oMath);
      a14m.appendChild(oMathPara);
      p.appendChild(a14m);
    } else {
      p.appendChild(makeFontRun(doc, 'S(t) = Σ 1 / (k + r_e)', { sz: 1350, b: true, color: '0F172A' }));
    }
    txBody.appendChild(p);
    sp.appendChild(txBody);
    return sp;
  };

  const ac = doc.createElementNS(NS_MC, 'mc:AlternateContent');
  const choice = doc.createElementNS(NS_MC, 'mc:Choice');
  choice.setAttribute('Requires', 'a14');
  choice.appendChild(makeSp(true));
  const fallback = doc.createElementNS(NS_MC, 'mc:Fallback');
  fallback.appendChild(makeSp(false));
  ac.appendChild(choice);
  ac.appendChild(fallback);
  return ac;
}

const pptx = await openOfficeFile(PPTX_PATH);

// =========================================================================
// PART 1: Redesign Slide 11 (Top 图5 + Bottom 2 side-by-side #EBF3FB cards)
// =========================================================================
{
  const s11 = pptx.editXml('ppt/slides/slide11.xml');
  const spTree = getElementsByLocal(s11, 'spTree')[0];

  let picFig5 = null;
  const toRemove = [];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cNvPr ? cNvPr.getAttribute('id') : null;
    if (sid === '19' || sid === '20' || sid === '21') toRemove.push(c);
    if (sid === '101') picFig5 = c;
  }
  for (const n of toRemove) spTree.removeChild(n);
  if (!picFig5) throw new Error('图5 (id=101) not found on slide11.xml');

  // Position 图5 cleanly across top (keep exact aspect ratio 10.95 / 4.46 = 2.4552)
  {
    const xfrm = getElementsByLocal(picFig5, 'xfrm')[0];
    const off = getDirectChildrenByLocal(xfrm, 'off')[0];
    const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
    const newW = 8.92;
    const newH = newW / (10.95 / 4.46);
    off.setAttribute('x', emu((13.333 - newW) / 2));
    off.setAttribute('y', emu(1.72));
    ext.setAttribute('cx', emu(newW));
    ext.setAttribute('cy', emu(newH));
  }

  const cardY = 5.44;
  const cardH = 1.62;

  // Bottom-Left Card: ① 双路语义召回与本体结构融合
  const leftX = 0.54;
  const leftW = 5.96;
  spTree.appendChild(makeBorderlessRect(s11, { id: 301, name: '左卡底色', x: leftX, y: cardY, w: leftW, h: cardH, fillHex: 'EBF3FB' }));
  spTree.appendChild(makeBorderlessRect(s11, { id: 302, name: '左卡强调条', x: leftX, y: cardY, w: 0.05, h: cardH, fillHex: '003F87' }));
  spTree.appendChild(makeRichTextBox(s11, {
    id: 303,
    name: '左卡文字',
    x: leftX + 0.08,
    y: cardY,
    w: leftW - 0.12,
    h: cardH,
    anchor: 'ctr',
    paragraphs: [
      {
        spcAftPt: 4,
        runs: [{ text: '① 双路语义召回与本体结构融合', sz: 1400, b: true, color: '003F87' }],
      },
      {
        lnSpcPct: 118,
        spcAftPt: 3,
        runs: [
          { text: '• 双层去噪召回：', sz: 1150, b: true, color: '003F87' },
          { text: '细粒度实体词匹配表实体与业务字段（过滤审计字段），粗粒度关系词仅匹配表间外键关系（不引入从属关系）。', sz: 1150, color: '1E293B' },
        ],
      },
      {
        lnSpcPct: 118,
        runs: [
          { text: '• 本体结构融合：', sz: 1150, b: true, color: '003F87' },
          { text: '实体命中向一跳邻接关系拓展，关系命中召回两端关联实体，两路结果交替轮询归并去重。', sz: 1150, color: '1E293B' },
        ],
      },
    ],
  }));

  // Bottom-Right Card: ② 倒数排名实体投票选表 + Native Formula (2)
  const rightX = 6.72;
  const rightW = 6.07;
  spTree.appendChild(makeBorderlessRect(s11, { id: 304, name: '右卡底色', x: rightX, y: cardY, w: rightW, h: cardH, fillHex: 'EBF3FB' }));
  spTree.appendChild(makeBorderlessRect(s11, { id: 305, name: '右卡强调条', x: rightX, y: cardY, w: 0.05, h: cardH, fillHex: '003F87' }));
  spTree.appendChild(makeRichTextBox(s11, {
    id: 306,
    name: '右卡标题',
    x: rightX + 0.08,
    y: cardY + 0.05,
    w: rightW - 0.14,
    h: 0.32,
    anchor: 't',
    paragraphs: [
      { runs: [{ text: '② 倒数排名实体投票选表', sz: 1400, b: true, color: '003F87' }] },
    ],
  }));

  // Native PowerPoint oMath Formula (2) on left half of right card
  spTree.appendChild(makeFormula2MathShape(s11, {
    id: 307,
    name: '公式2原生数学对象',
    x: rightX + 0.12,
    y: cardY + 0.36,
    w: 2.30,
    h: 1.18,
    sz: 1550,
  }));

  // Concise explanation on right half of right card
  spTree.appendChild(makeRichTextBox(s11, {
    id: 308,
    name: '公式2说明',
    x: rightX + 2.42,
    y: cardY + 0.36,
    w: rightW - 2.50,
    h: 1.20,
    anchor: 'ctr',
    lIns: 0.04,
    rIns: 0.06,
    paragraphs: [
      {
        lnSpcPct: 118,
        spcAftPt: 3,
        runs: [
          { text: '• 符号：', sz: 1100, b: true, color: '003F87' },
          { text: 'E', sz: 1100, i: true, color: '1E293B' },
          { text: 't', sz: 900, i: true, baseline: -25000, color: '1E293B' },
          { text: ' 为指向表 ', sz: 1100, color: '1E293B' },
          { text: 't', sz: 1100, i: true, color: '1E293B' },
          { text: ' 的命中实体集，', sz: 1100, color: '1E293B' },
          { text: 'r', sz: 1100, i: true, color: '1E293B' },
          { text: 'e', sz: 900, i: true, baseline: -25000, color: '1E293B' },
          { text: ' 为排名，', sz: 1100, color: '1E293B' },
          { text: 'k', sz: 1100, i: true, color: '1E293B' },
          { text: ' 为平滑常数。', sz: 1100, color: '1E293B' },
        ],
      },
      {
        lnSpcPct: 118,
        runs: [
          { text: '• 优势与截断：', sz: 1100, b: true, color: '003F87' },
          { text: '对分数尺度不敏感、抑制长尾噪声；按', sz: 1100, color: '1E293B' },
          { text: '最大表数', sz: 1100, b: true, color: '003F87' },
          { text: '与', sz: 1100, color: '1E293B' },
          { text: '相对阈值', sz: 1100, b: true, color: '003F87' },
          { text: '截断输出候选表。', sz: 1100, color: '1E293B' },
        ],
      },
    ],
  }));

  console.log('Redesigned Slide 11 cleanly.');
}

// =========================================================================
// PART 2: Redesign Slide 12 (Left 3 separate #EBF3FB cards + Right enlarged 图6)
// =========================================================================
{
  const s12 = pptx.editXml('ppt/slides/slide12.xml');
  const spTree = getElementsByLocal(s12, 'spTree')[0];

  let picFig6 = null;
  const toRemove = [];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cNvPr ? cNvPr.getAttribute('id') : null;
    if (sid === '19' || sid === '20' || sid === '21') toRemove.push(c);
    if (sid === '101') picFig6 = c;
  }
  for (const n of toRemove) spTree.removeChild(n);
  if (!picFig6) throw new Error('图6 (id=101) not found on slide12.xml');

  // Move and enlarge 图6 on the right (exact aspect ratio 6.90 / 4.46 = 1.5471)
  {
    const xfrm = getElementsByLocal(picFig6, 'xfrm')[0];
    const off = getDirectChildrenByLocal(xfrm, 'off')[0];
    const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
    const newW = 7.62;
    const newH = newW / (6.90 / 4.46);
    off.setAttribute('x', emu(5.38));
    off.setAttribute('y', emu(1.94));
    ext.setAttribute('cx', emu(newW));
    ext.setAttribute('cy', emu(newH));
  }

  const cardX = 0.54;
  const cardW = 4.62;
  const cards = [
    {
      y: 1.92,
      h: 1.52,
      title: '① 解决两类多表路径痛点',
      runs: [
        { text: '针对传统最短路径易引发', sz: 1200, color: '1E293B' },
        { text: '等长路径语义歧义', sz: 1200, b: true, color: '003F87' },
        { text: '、且', sz: 1200, color: '1E293B' },
        { text: '遗漏非最短有效路径', sz: 1200, b: true, color: '003F87' },
        { text: '的问题，以最高分核心表连通分量为锚点按跳数分层搜索；单表或唯一单跳直连直接跳过迭代。', sz: 1200, color: '1E293B' },
      ],
    },
    {
      y: 3.60,
      h: 1.72,
      title: '② 独立会话判别与局部目录引导',
      runs: [
        { text: '调取完整表卡片在独立会话中判别语义完整性；若不满足，按本体限定跳数构建轻量', sz: 1200, color: '1E293B' },
        { text: '局部表目录', sz: 1200, b: true, color: '003F87' },
        { text: '（表名、中文名与用途）匹配缺失语义，定位关键中间表并动态提升对应路径优先级、按需递增深度。', sz: 1200, color: '1E293B' },
      ],
    },
    {
      y: 5.48,
      h: 1.44,
      title: '③ 有界退化与上下文隔离',
      runs: [
        { text: '无法定位中间表时回退至有界搜索，达最大判别轮次仍无解则', sz: 1200, color: '1E293B' },
        { text: '显式标注关联不足而非臆造连接', sz: 1200, b: true, color: '003F87' },
        { text: '；路径判别与 SQL 生成严格隔离，仅向下游传递最终表卡片与连接条件。', sz: 1200, color: '1E293B' },
      ],
    },
  ];

  let nextId = 401;
  cards.forEach((card, idx) => {
    spTree.appendChild(makeBorderlessRect(s12, {
      id: nextId++,
      name: `卡片底色 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: cardW,
      h: card.h,
      fillHex: 'EBF3FB',
    }));
    spTree.appendChild(makeBorderlessRect(s12, {
      id: nextId++,
      name: `卡片强调条 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: 0.05,
      h: card.h,
      fillHex: '003F87',
    }));
    spTree.appendChild(makeRichTextBox(s12, {
      id: nextId++,
      name: `卡片文字 ${idx + 1}`,
      x: cardX + 0.07,
      y: card.y,
      w: cardW - 0.09,
      h: card.h,
      anchor: 'ctr',
      paragraphs: [
        { spcAftPt: 4, runs: [{ text: card.title, sz: 1450, b: true, color: '003F87' }] },
        { lnSpcPct: 120, runs: card.runs },
      ],
    }));
  });

  console.log('Redesigned Slide 12 cleanly.');
}

await save(PPTX_PATH, pptx);
