import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const file = await openOfficeFile('outputs/开题报告-第三稿.docx');
const doc = file.editXml(file.mainPart);

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const hits = paragraphs.filter((p) => getText(p).includes('借鉴RIGOR的迭代式表结构映射思想'));
if (hits.length !== 1) {
  throw new Error(`Expected 1 match, found ${hits.length}`);
}

const p = hits[0];
const updatedText = getText(p).replace('借鉴RIGOR的迭代式表结构映射思想', '借鉴迭代式表结构映射思想');
const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
const firstRPr = runs[0].getElementsByTagNameNS(W_NS, 'rPr')[0];
const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;

for (const r of runs) {
  if (r.parentNode === p) {
    p.removeChild(r);
  }
}

const newRun = doc.createElementNS(W_NS, 'w:r');
if (rPrClone) {
  newRun.appendChild(rPrClone);
}
const newT = doc.createElementNS(W_NS, 'w:t');
newT.textContent = updatedText;
newRun.appendChild(newT);
p.appendChild(newRun);

console.log('Updated P92:', updatedText);
await save('outputs/开题报告-第三稿.docx', file);
