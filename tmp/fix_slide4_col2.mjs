import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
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

const pptx = await openOfficeFile(PPTX_PATH);
const slideDoc = pptx.editXml('ppt/slides/slide3.xml');
const row2 = getElementsByLocal(slideDoc, 'tr')[2];
const cell2 = getDirectChildrenByLocal(row2, 'tc')[2];
const txBody = getDirectChildrenByLocal(cell2, 'txBody')[0];
const existingPs = getDirectChildrenByLocal(txBody, 'p');
const tplP = existingPs[0];
const tplPPr = getDirectChildrenByLocal(tplP, 'pPr')[0]?.cloneNode(true) || null;
const tplR = getDirectChildrenByLocal(tplP, 'r')[0];
const tplRPr = tplR ? getDirectChildrenByLocal(tplR, 'rPr')[0]?.cloneNode(true) || null : null;

for (const p of existingPs) txBody.removeChild(p);
const lines = [
  '• 模式检索依赖显式外键与规范命名，遇晦涩缩写易出错',
  '• 文档型图检索缺结构约束，查表冗余高且易漏多跳表',
];
for (const line of lines) {
  const p = slideDoc.createElementNS(NS_A, 'a:p');
  if (tplPPr) p.appendChild(tplPPr.cloneNode(true));
  const r = slideDoc.createElementNS(NS_A, 'a:r');
  if (tplRPr) r.appendChild(tplRPr.cloneNode(true));
  const t = slideDoc.createElementNS(NS_A, 'a:t');
  t.textContent = line;
  r.appendChild(t);
  p.appendChild(r);
  txBody.appendChild(p);
}

await save(PPTX_PATH, pptx);
console.log('Tightened Slide 4 Row 2 Col 2 to remove orphan characters.');
