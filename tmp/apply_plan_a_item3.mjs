import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';

const DOC_PATH = 'outputs/开题报告-第五稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);
const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function replacePlain(p, oldStr, newStr) {
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) {
    throw new Error('Refusing to flatten paragraph with hyperlinks');
  }
  if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) {
    throw new Error('Refusing to flatten paragraph with math');
  }
  const full = getText(p);
  if (!full.includes(oldStr)) throw new Error(`Missing "${oldStr}"`);
  const updated = full.replace(oldStr, newStr);
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
  for (const r of runs) {
    if (r.parentNode === p) p.removeChild(r);
  }
  const newR = doc.createElementNS(W_NS, 'w:r');
  if (rPrClone) newR.appendChild(rPrClone);
  const newT = doc.createElementNS(W_NS, 'w:t');
  newT.textContent = updated;
  newR.appendChild(newT);
  p.appendChild(newR);
}

function replaceInPlace(p, oldStr, newStr) {
  // Handle single w:t or contiguous w:t runs without touching hyperlinks
  const tNodes = Array.from(p.getElementsByTagNameNS(W_NS, 't'));
  const single = tNodes.find((t) => (t.textContent || '').includes(oldStr));
  if (single) {
    single.textContent = single.textContent.replace(oldStr, newStr);
    return;
  }
  // If split across consecutive w:t nodes after last hyperlink, locate span
  let acc = '';
  const spans = tNodes.map((t) => {
    const start = acc.length;
    acc += t.textContent || '';
    return { t, start, end: acc.length };
  });
  const pos = acc.indexOf(oldStr);
  if (pos === -1) throw new Error(`Missing "${oldStr}" across runs`);
  const endPos = pos + oldStr.length;
  let replaced = false;
  for (const s of spans) {
    if (s.end <= pos || s.start >= endPos) continue;
    const txt = s.t.textContent || '';
    const localStart = Math.max(0, pos - s.start);
    const localEnd = Math.min(txt.length, endPos - s.start);
    if (!replaced) {
      s.t.textContent = txt.slice(0, localStart) + newStr + txt.slice(localEnd);
      replaced = true;
    } else {
      s.t.textContent = txt.slice(0, localStart) + txt.slice(localEnd);
    }
  }
}

function applyOne(oldStr, newStr, { preserveRuns = false } = {}) {
  const hits = paragraphs.filter((p) => getText(p).includes(oldStr));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${oldStr}", found ${hits.length}`);
  }
  if (preserveRuns) replaceInPlace(hits[0], oldStr, newStr);
  else replacePlain(hits[0], oldStr, newStr);
  console.log(`[ok] "${oldStr}" -> "${newStr}"`);
}

applyOne('以及面向运营商客服的智能体仍有待研究。', '以及基于本体的运营商客服智能体仍有待研究。', { preserveRuns: true });
applyOne('面向运营商客服的智能体设计与实现。', '基于本体的运营商客服智能体设计与实现。');
applyOne('（3）面向运营商客服的智能体设计与实现', '（3）基于本体的运营商客服智能体设计与实现');
applyOne('本文将设计并实现面向运营商客服的智能体。', '本文将设计并实现基于本体的运营商客服智能体。');
applyOne('（3）设计并实现高效的运营商客服智能体', '（3）基于本体设计并实现高效的运营商客服智能体');
applyOne('（3）面向运营商客服的智能体方案', '（3）基于本体的运营商客服智能体方案');
applyOne('3. 设计并实现面向运营商客服的智能体', '3. 设计并实现基于本体的运营商客服智能体');

await save(DOC_PATH, file);
console.log('Saved outputs/开题报告-第五稿.docx successfully.');
