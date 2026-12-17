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
const rows = getElementsByLocal(slideDoc, 'tr');
const row3 = rows[3];
if (!row3) throw new Error('Row 3 not found');
const cell0 = getDirectChildrenByLocal(row3, 'tc')[0];
const txBody = getDirectChildrenByLocal(cell0, 'txBody')[0];
const existingPs = getDirectChildrenByLocal(txBody, 'p');
const tplP = existingPs[0];
const tplPPr = getDirectChildrenByLocal(tplP, 'pPr')[0];
const tplR = getDirectChildrenByLocal(tplP, 'r')[0];
const tplRPr = getDirectChildrenByLocal(tplR, 'rPr')[0];

for (const p of existingPs) txBody.removeChild(p);

for (const line of ['本体与', '智能体融合']) {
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
console.log('Fixed orphan wrap on Slide 4 row 3 col 1.');
