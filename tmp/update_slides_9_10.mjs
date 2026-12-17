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
  rPr.setAttribute('sz', String(opts.sz ?? 1250));
  if (opts.b) rPr.setAttribute('b', '1');
  if (opts.i) rPr.setAttribute('i', '1');
  rPr.setAttribute('dirty', '0');

  const fill = doc.createElementNS(NS_A, 'a:solidFill');
  const clr = doc.createElementNS(NS_A, 'a:srgbClr');
  clr.setAttribute('val', opts.color ?? '1E293B');
  fill.appendChild(clr);
  rPr.appendChild(fill);

  const latin = doc.createElementNS(NS_A, 'a:latin');
  latin.setAttribute('typeface', '微软雅黑');
  rPr.appendChild(latin);
  const ea = doc.createElementNS(NS_A, 'a:ea');
  ea.setAttribute('typeface', '微软雅黑');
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

function makeCardTextBox(doc, { id, name, x, y, w, h, title, bodyParas }) {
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
  bodyPr.setAttribute('lIns', emu(0.08));
  bodyPr.setAttribute('rIns', emu(0.08));
  bodyPr.setAttribute('tIns', emu(0.06));
  bodyPr.setAttribute('bIns', emu(0.06));
  txBody.appendChild(bodyPr);
  txBody.appendChild(doc.createElementNS(NS_A, 'a:lstStyle'));

  // Title paragraph
  {
    const p = doc.createElementNS(NS_A, 'a:p');
    const pPr = doc.createElementNS(NS_A, 'a:pPr');
    const sa = doc.createElementNS(NS_A, 'a:spcAft');
    const spc = doc.createElementNS(NS_A, 'a:spcPts');
    spc.setAttribute('val', '400');
    sa.appendChild(spc);
    pPr.appendChild(sa);
    p.appendChild(pPr);
    p.appendChild(makeFontRun(doc, title, { sz: 1450, b: true, color: '003F87' }));
    txBody.appendChild(p);
  }

  // Body paragraphs
  for (let i = 0; i < bodyParas.length; i++) {
    const bp = bodyParas[i];
    const p = doc.createElementNS(NS_A, 'a:p');
    const pPr = doc.createElementNS(NS_A, 'a:pPr');
    const ls = doc.createElementNS(NS_A, 'a:lnSpc');
    const pct = doc.createElementNS(NS_A, 'a:spcPct');
    pct.setAttribute('val', '120000');
    ls.appendChild(pct);
    pPr.appendChild(ls);
    if (i < bodyParas.length - 1) {
      const sa = doc.createElementNS(NS_A, 'a:spcAft');
      const spc = doc.createElementNS(NS_A, 'a:spcPts');
      spc.setAttribute('val', '300');
      sa.appendChild(spc);
      pPr.appendChild(sa);
    }
    p.appendChild(pPr);
    for (const runSpec of bp) {
      p.appendChild(makeFontRun(doc, runSpec.text, runSpec));
    }
    txBody.appendChild(p);
  }

  sp.appendChild(txBody);
  return sp;
}

const pptx = await openOfficeFile(PPTX_PATH);

// =========================================================================
// PART 1: Polish Slide 9 top-left formula card to match Slide 8 exact style
// =========================================================================
{
  const s9 = pptx.editXml('ppt/slides/slide9.xml');
  const spTree = getElementsByLocal(s9, 'spTree')[0];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cNvPr ? cNvPr.getAttribute('id') : null;
    if (sid === '201') {
      // Exact Slide 8 fill #EBF3FB and NO border line
      const spPr = getDirectChildrenByLocal(c, 'spPr')[0];
      for (const clr of getElementsByLocal(spPr, 'srgbClr')) {
        if (clr.parentNode.parentNode === spPr) clr.setAttribute('val', 'EBF3FB');
      }
      const ln = getDirectChildrenByLocal(spPr, 'ln')[0];
      if (ln) {
        ln.removeAttribute('w');
        while (ln.firstChild) ln.removeChild(ln.firstChild);
        ln.appendChild(s9.createElementNS(NS_A, 'a:noFill'));
      }
    }
    if (sid === '202') {
      // Match Slide 8 accent bar width 0.05"
      const xfrm = getElementsByLocal(c, 'xfrm')[0];
      const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
      if (ext) ext.setAttribute('cx', emu(0.05));
    }
    if (sid === '203') {
      // Stronger bold title matching Slide 8 card heading hierarchy (14pt)
      for (const rPr of getElementsByLocal(c, 'rPr')) {
        rPr.setAttribute('sz', '1400');
      }
    }
    if (sid === '205') {
      // Match alternating table band color to #EBF3FB
      for (const clr of getElementsByLocal(c, 'srgbClr')) {
        if (clr.getAttribute('val') === 'EEF4FB') clr.setAttribute('val', 'EBF3FB');
      }
    }
  }
  console.log('Aligned Slide 9 top-left formula card with Slide 8 borderless #EBF3FB style.');
}

// =========================================================================
// PART 2: Redesign Slide 10 (Left 3 separate #EBF3FB cards + Right enlarged 图4)
// =========================================================================
{
  const s10 = pptx.editXml('ppt/slides/slide10.xml');
  const spTree = getElementsByLocal(s10, 'spTree')[0];

  let picFig4 = null;
  const toRemove = [];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cNvPr ? cNvPr.getAttribute('id') : null;
    if (sid === '19' || sid === '20' || sid === '21') toRemove.push(c);
    if (sid === '101') picFig4 = c;
  }
  for (const n of toRemove) spTree.removeChild(n);
  if (!picFig4) throw new Error('图4 (id=101) not found on slide10.xml');

  // Move and enlarge 图4 on the right (exact original aspect ratio 6.804 / 4.462 = 1.5249)
  {
    const xfrm = getElementsByLocal(picFig4, 'xfrm')[0];
    const off = getDirectChildrenByLocal(xfrm, 'off')[0];
    const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
    const newW = 7.62;
    const newH = newW / (6.804 / 4.462);
    off.setAttribute('x', emu(5.38));
    off.setAttribute('y', emu(1.92));
    ext.setAttribute('cx', emu(newW));
    ext.setAttribute('cy', emu(newH));
  }

  // Build 3 separate borderless #EBF3FB cards with #003F87 left accent bar (0.05"), matching Slide 8
  const cardX = 0.54;
  const cardW = 4.62;
  const cards = [
    {
      y: 1.92,
      h: 1.48,
      title: '① 实测痛点与核心思路',
      bodyParas: [
        [
          { text: '前期单表查询实测：文档型图检索生成约 ', sz: 1250, color: '1E293B' },
          { text: '2.9 万 token', sz: 1250, b: true, color: '003F87' },
          { text: '、混入 ', sz: 1250, color: '1E293B' },
          { text: '14 张表', sz: 1250, b: true, color: '003F87' },
          { text: '（仅 1 张相关），据此提出“检索负责选表、生成只看卡片”。', sz: 1250, color: '1E293B' },
        ],
      ],
    },
    {
      y: 3.56,
      h: 1.74,
      title: '② 离线三库确定性实例化',
      bodyParas: [
        [
          { text: '• 图与向量索引：', sz: 1200, b: true, color: '003F87' },
          { text: '实体层过滤通用审计字段降噪，关系层仅索引表间外键及生效条件。', sz: 1200, color: '1E293B' },
        ],
        [
          { text: '• 独立表卡片库：', sz: 1200, b: true, color: '003F87' },
          { text: '模板确定性生成，含用途、主键、字段编码、常用筛选与关联关系。', sz: 1200, color: '1E293B' },
        ],
      ],
    },
    {
      y: 5.46,
      h: 1.46,
      title: '③ 在线隔离与约束式 SQL 生成',
      bodyParas: [
        [
          { text: '选表与路径补全后仅传入目标表卡片与连接条件；面向 ', sz: 1250, color: '1E293B' },
          { text: 'MySQL 8.0', sz: 1250, b: true, color: '003F87' },
          { text: ' 限定只用卡片字段、按编码过滤，只生成只读 SQL，不足即说明原因。', sz: 1250, color: '1E293B' },
        ],
      ],
    },
  ];

  let nextId = 301;
  cards.forEach((card, idx) => {
    spTree.appendChild(makeBorderlessRect(s10, {
      id: nextId++,
      name: `卡片底色 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: cardW,
      h: card.h,
      fillHex: 'EBF3FB',
    }));
    spTree.appendChild(makeBorderlessRect(s10, {
      id: nextId++,
      name: `卡片强调条 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: 0.05,
      h: card.h,
      fillHex: '003F87',
    }));
    spTree.appendChild(makeCardTextBox(s10, {
      id: nextId++,
      name: `卡片文字 ${idx + 1}`,
      x: cardX + 0.07,
      y: card.y,
      w: cardW - 0.09,
      h: card.h,
      title: card.title,
      bodyParas: card.bodyParas,
    }));
  });

  console.log('Redesigned Slide 10 with 3 separate #EBF3FB cards on the left and enlarged 图4 on the right.');
}

await save(PPTX_PATH, pptx);
