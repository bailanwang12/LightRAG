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

function makeFontRun(doc, text, opts = {}) {
  const r = doc.createElementNS(NS_A, 'a:r');
  const rPr = doc.createElementNS(NS_A, 'a:rPr');
  rPr.setAttribute('lang', 'zh-CN');
  rPr.setAttribute('altLang', 'en-US');
  rPr.setAttribute('sz', String(opts.sz ?? 1200));
  if (opts.b) rPr.setAttribute('b', '1');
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

function makeCardTextBox(doc, { id, name, x, y, w, h, title, body }) {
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

  // Title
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
  // Body
  {
    const p = doc.createElementNS(NS_A, 'a:p');
    const pPr = doc.createElementNS(NS_A, 'a:pPr');
    const ls = doc.createElementNS(NS_A, 'a:lnSpc');
    const pct = doc.createElementNS(NS_A, 'a:spcPct');
    pct.setAttribute('val', '122000');
    ls.appendChild(pct);
    pPr.appendChild(ls);
    p.appendChild(pPr);
    p.appendChild(makeFontRun(doc, body, { sz: 1200, color: '1E293B' }));
    txBody.appendChild(p);
  }

  sp.appendChild(txBody);
  return sp;
}

const pptx = await openOfficeFile(PPTX_PATH);

// 1. Unify ALL content slide Title (30pt) & Subtitle (26pt) across Slides 3, 4, 6, 8, 9, 10, 11, 12, 13, 15
const contentSlides = [3, 4, 6, 8, 9, 10, 11, 12, 13, 15];
for (const snum of contentSlides) {
  const sdoc = pptx.editXml(`ppt/slides/slide${snum}.xml`);
  const spTree = getElementsByLocal(sdoc, 'spTree')[0];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1 || c.localName !== 'sp') continue;
    const cnv = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cnv ? cnv.getAttribute('id') : null;
    const sname = cnv ? cnv.getAttribute('name') : '';
    if (sid === '2' && sname === 'Title') {
      for (const rPr of getElementsByLocal(c, 'rPr')) {
        if (rPr.namespaceURI === NS_A) rPr.setAttribute('sz', '3000');
      }
      // Ensure wide enough box (still well clear of BUPT logo at x=10.77" & motto at x≈10.1")
      const xfrm = getElementsByLocal(c, 'xfrm')[0];
      const ext = getElementsByLocal(xfrm, 'ext')[0];
      if (ext) ext.setAttribute('cx', emu(9.65));
    }
    if (sid === '17' && sname === 'Subtitle') {
      for (const rPr of getElementsByLocal(c, 'rPr')) {
        if (rPr.namespaceURI === NS_A) rPr.setAttribute('sz', '2600');
      }
    }
  }
}

// 2. Rebuild Slide 8 left 3 cards with exact user text & unified 14.5pt title + 12pt body
{
  const s8 = pptx.editXml('ppt/slides/slide8.xml');
  const spTree = getElementsByLocal(s8, 'spTree')[0];

  // Remove old misaligned rects & 18pt Text 66 (ids 3, 4, 6, 7, 19, 20, 21)
  const removeIds = new Set(['3', '4', '6', '7', '19', '20', '21']);
  const toRemove = [];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cnv = getElementsByLocal(c, 'cNvPr')[0];
    if (cnv && removeIds.has(cnv.getAttribute('id'))) toRemove.push(c);
  }
  for (const n of toRemove) spTree.removeChild(n);

  // Add 3 cleanly aligned borderless #EBF3FB cards matching Slides 6, 10, 12, 13
  const cardX = 0.54;
  const cardW = 4.44; // Picture 2 is at x=5.15" -> clean 0.17" gap
  const cards = [
    {
      y: 1.92,
      h: 1.56,
      title: '① 隐含外键发现',
      body: '融合规则匹配、语义推断与条件包含依赖验证，发掘无明确外键证据的隐含关联与生效条件，恢复缺失的表间依赖。',
    },
    {
      y: 3.64,
      h: 1.54,
      title: '② 迭代式初始本体生成',
      body: '按表间依赖排序逐表迭代生成 OWL，规则映射保底零遗漏，确保物理表与类一一对应且可溯源。',
    },
    {
      y: 5.34,
      h: 1.58,
      title: '③ 语义增强与本体校验',
      body: '补充表和字段中文业务说明，规范写入编码取值与关联条件，经覆盖率与一致性校验确保本体紧凑且语义完整。',
    },
  ];
  let nextId = 701;
  cards.forEach((card, idx) => {
    spTree.appendChild(makeBorderlessRect(s8, {
      id: nextId++,
      name: `卡片底色 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: cardW,
      h: card.h,
      fillHex: 'EBF3FB',
    }));
    spTree.appendChild(makeBorderlessRect(s8, {
      id: nextId++,
      name: `卡片强调条 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: 0.05,
      h: card.h,
      fillHex: '003F87',
    }));
    spTree.appendChild(makeCardTextBox(s8, {
      id: nextId++,
      name: `卡片文字 ${idx + 1}`,
      x: cardX + 0.07,
      y: card.y,
      w: cardW - 0.09,
      h: card.h,
      title: card.title,
      body: card.body,
    }));
  });
}

// 3. Unify Slide 10 Card 1 & 3 body font from 12.5pt to 12pt (matching Slides 6, 8, 12, 13)
{
  const s10 = pptx.editXml('ppt/slides/slide10.xml');
  for (const rPr of getElementsByLocal(s10, 'rPr')) {
    if (rPr.namespaceURI === NS_A && rPr.getAttribute('sz') === '1250') {
      rPr.setAttribute('sz', '1200');
    }
  }
}

// 4. Unify Slide 9 & Slide 11 card heading titles from 14pt to 14.5pt
for (const [snum, ids] of [[9, new Set(['203'])], [11, new Set(['303', '306'])]]) {
  const sdoc = pptx.editXml(`ppt/slides/slide${snum}.xml`);
  const spTree = getElementsByLocal(sdoc, 'spTree')[0];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cnv = getElementsByLocal(c, 'cNvPr')[0];
    if (cnv && ids.has(cnv.getAttribute('id'))) {
      for (const rPr of getElementsByLocal(c, 'rPr')) {
        if (rPr.namespaceURI === NS_A && rPr.getAttribute('sz') === '1400') {
          rPr.setAttribute('sz', '1450');
        }
      }
    }
  }
}

await save(PPTX_PATH, pptx);
console.log('Unified all content titles (30pt), subtitles (26pt), and card typography (14.5pt title / 12pt body).');
