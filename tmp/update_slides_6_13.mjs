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

function makeRichTextBox(doc, { id, name, x, y, w, h, title, runs }) {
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
    for (const r of runs) {
      p.appendChild(makeFontRun(doc, r.text, r));
    }
    txBody.appendChild(p);
  }

  sp.appendChild(txBody);
  return sp;
}

function applyThreeCardsAndRightPic(slideDoc, { picAspect, picW, cards, startId }) {
  const spTree = getElementsByLocal(slideDoc, 'spTree')[0];
  let picNode = null;
  const toRemove = [];
  for (let c = spTree.firstChild; c; c = c.nextSibling) {
    if (c.nodeType !== 1) continue;
    const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
    const sid = cNvPr ? cNvPr.getAttribute('id') : null;
    if (sid === '19' || sid === '20' || sid === '21') toRemove.push(c);
    if (sid === '101') picNode = c;
  }
  for (const n of toRemove) spTree.removeChild(n);
  if (!picNode) throw new Error('Main figure (id=101) not found');

  // Position picture on right, vertically centered in [1.92", 6.92"]
  const newH = picW / picAspect;
  const newY = 1.92 + (5.00 - newH) / 2;
  const xfrm = getElementsByLocal(picNode, 'xfrm')[0];
  const off = getDirectChildrenByLocal(xfrm, 'off')[0];
  const ext = getDirectChildrenByLocal(xfrm, 'ext')[0];
  off.setAttribute('x', emu(5.38));
  off.setAttribute('y', emu(newY));
  ext.setAttribute('cx', emu(picW));
  ext.setAttribute('cy', emu(newH));

  // Add 3 borderless #EBF3FB cards on left
  const cardX = 0.54;
  const cardW = 4.62;
  let nextId = startId;
  cards.forEach((card, idx) => {
    spTree.appendChild(makeBorderlessRect(slideDoc, {
      id: nextId++,
      name: `卡片底色 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: cardW,
      h: card.h,
      fillHex: 'EBF3FB',
    }));
    spTree.appendChild(makeBorderlessRect(slideDoc, {
      id: nextId++,
      name: `卡片强调条 ${idx + 1}`,
      x: cardX,
      y: card.y,
      w: 0.05,
      h: card.h,
      fillHex: '003F87',
    }));
    spTree.appendChild(makeRichTextBox(slideDoc, {
      id: nextId++,
      name: `卡片文字 ${idx + 1}`,
      x: cardX + 0.07,
      y: card.y,
      w: cardW - 0.09,
      h: card.h,
      title: card.title,
      runs: card.runs,
    }));
  });
}

const pptx = await openOfficeFile(PPTX_PATH);

// Slide 6: 总体研究框架 (图1 aspect 7.60 / 4.46 = 1.704)
{
  const s6 = pptx.editXml('ppt/slides/slide6.xml');
  applyThreeCardsAndRightPic(s6, {
    picAspect: 7.60 / 4.46,
    picW: 7.62,
    startId: 501,
    cards: [
      {
        y: 1.92,
        h: 1.50,
        title: '① 本体底座：难点与目标',
        runs: [
          { text: '针对无外键库表语义分散在注释与经验中的难题，构建覆盖业务库', sz: 1200, color: '1E293B' },
          { text: '全部表和字段', sz: 1200, b: true, color: '003F87' },
          { text: '的两层领域本体，兼顾语义完整与每处修改可审核追溯。', sz: 1200, color: '1E293B' },
        ],
      },
      {
        y: 3.58,
        h: 1.66,
        title: '② 检索增强：难点与目标',
        runs: [
          { text: '解决多表查询首尾表难命中中间桥接表、同名字段带入无关表的痛点，预期', sz: 1200, color: '1E293B' },
          { text: '选表召回率 ≥90%', sz: 1200, b: true, color: '003F87' },
          { text: '、上下文较文档型图检索', sz: 1200, color: '1E293B' },
          { text: '减少 80% 以上', sz: 1200, b: true, color: '003F87' },
          { text: '、SQL 准确率显著提升。', sz: 1200, color: '1E293B' },
        ],
      },
      {
        y: 5.40,
        h: 1.52,
        title: '③ 客服智能体：难点与目标',
        runs: [
          { text: '通过提示约束、执行校验与依据展示兼顾低时延与结果可靠，助力客服自然语言直查、', sz: 1200, color: '1E293B' },
          { text: '缩短工单处理耗时', sz: 1200, b: true, color: '003F87' },
          { text: '，并经反馈持续完善本体。', sz: 1200, color: '1E293B' },
        ],
      },
    ],
  });
  console.log('Redesigned Slide 6 cleanly.');
}

// Slide 13: 3. 基于本体的运营商客服智能体设计与实现 (图7 aspect 8.43 / 4.46 = 1.8901)
{
  const s13 = pptx.editXml('ppt/slides/slide13.xml');
  applyThreeCardsAndRightPic(s13, {
    picAspect: 8.43 / 4.46,
    picW: 7.62,
    startId: 601,
    cards: [
      {
        y: 1.92,
        h: 1.54,
        title: '① 四层解耦与平台集成',
        runs: [
          { text: '知识层管本体与三库、检索层做选表与路径补全、生成执行层管校验执行、应用层服务客服与管理员；检索与生成能力', sz: 1200, color: '1E293B' },
          { text: '封装为标准接口', sz: 1200, b: true, color: '003F87' },
          { text: '，可接入智能体平台。', sz: 1200, color: '1E293B' },
        ],
      },
      {
        y: 3.62,
        h: 1.72,
        title: '② 多重安全与可信核验',
        runs: [
          { text: '只读账号', sz: 1200, b: true, color: '003F87' },
          { text: '执行查询，叠加仅放行查询语句、限制返回行数、敏感脱敏与全程审计日志；以', sz: 1200, color: '1E293B' },
          { text: '表格 + 自然语言解释', sz: 1200, b: true, color: '003F87' },
          { text: '呈现结果，同步展示 ', sz: 1200, color: '1E293B' },
          { text: 'SQL 与依据表', sz: 1200, b: true, color: '003F87' },
          { text: '供核验。', sz: 1200, color: '1E293B' },
        ],
      },
      {
        y: 5.50,
        h: 1.42,
        title: '③ “使用—反馈—完善”闭环',
        runs: [
          { text: '客服对回答正确性提交反馈，结合问答日志定位本体中缺失的业务语义与隐含外键，经管理员审核后回流补充至本体，驱动准确率持续提升。', sz: 1200, color: '1E293B' },
        ],
      },
    ],
  });
  console.log('Redesigned Slide 13 cleanly.');
}

await save(PPTX_PATH, pptx);
