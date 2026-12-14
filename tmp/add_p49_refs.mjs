import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const file = await openOfficeFile('outputs/开题报告-第三稿.docx');
const doc = file.editXml(file.mainPart);

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function makeTextRun(text, templateRPr) {
  const r = doc.createElementNS(W_NS, 'w:r');
  if (templateRPr) {
    r.appendChild(templateRPr.cloneNode(true));
  }
  const t = doc.createElementNS(W_NS, 'w:t');
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function makeCiteHyperlink(num) {
  const hl = doc.createElementNS(W_NS, 'w:hyperlink');
  hl.setAttributeNS(W_NS, 'w:anchor', `ref_${num}`);
  hl.setAttributeNS(W_NS, 'w:tooltip', `跳转到参考文献 [${num}]`);

  const r = doc.createElementNS(W_NS, 'w:r');
  const rPr = doc.createElementNS(W_NS, 'w:rPr');
  const rFonts = doc.createElementNS(W_NS, 'w:rFonts');
  rFonts.setAttributeNS(W_NS, 'w:ascii', 'Times New Roman');
  rFonts.setAttributeNS(W_NS, 'w:hAnsi', 'Times New Roman');
  const color = doc.createElementNS(W_NS, 'w:color');
  color.setAttributeNS(W_NS, 'w:val', '000000');
  const sz = doc.createElementNS(W_NS, 'w:sz');
  sz.setAttributeNS(W_NS, 'w:val', '24');
  const vertAlign = doc.createElementNS(W_NS, 'w:vertAlign');
  vertAlign.setAttributeNS(W_NS, 'w:val', 'superscript');
  rPr.appendChild(rFonts);
  rPr.appendChild(color);
  rPr.appendChild(sz);
  rPr.appendChild(vertAlign);

  const t = doc.createElementNS(W_NS, 'w:t');
  t.textContent = `[${num}]`;
  r.appendChild(rPr);
  r.appendChild(t);
  hl.appendChild(r);
  return hl;
}

// 1. Shift ALL existing ref_1..ref_23 hyperlinks by +3 -> ref_4..ref_26 in-place (preserving 100% of existing text)
const existingHls = Array.from(doc.getElementsByTagNameNS(W_NS, 'hyperlink'));
let shiftedHls = 0;
for (const hl of existingHls) {
  const oldAnchor = hl.getAttributeNS(W_NS, 'anchor') || hl.getAttribute('w:anchor');
  const m = /^ref_(\d+)$/.exec(oldAnchor || '');
  if (!m) continue;
  const newNum = Number(m[1]) + 3;
  hl.setAttributeNS(W_NS, 'w:anchor', `ref_${newNum}`);
  hl.setAttributeNS(W_NS, 'w:tooltip', `跳转到参考文献 [${newNum}]`);
  const tNodes = Array.from(hl.getElementsByTagNameNS(W_NS, 't'));
  if (tNodes.length > 0) {
    tNodes[0].textContent = `[${newNum}]`;
    for (let i = 1; i < tNodes.length; i++) tNodes[i].textContent = '';
  }
  shiftedHls += 1;
}
if (shiftedHls !== 23) {
  throw new Error(`Expected 23 existing citation hyperlinks, shifted ${shiftedHls}`);
}

// 2. Update P49 (first paragraph of 1. 研究目的与意义) to include [1] and [2][3]
const p49 = paragraphs.find((p) => getText(p).includes('物联网连接管理平台承载着海量物联网卡'));
if (!p49) {
  throw new Error('Could not find P49');
}
const firstRun = p49.getElementsByTagNameNS(W_NS, 'r')[0];
const templateRPr = firstRun ? firstRun.getElementsByTagNameNS(W_NS, 'rPr')[0] : null;
for (const child of Array.from(p49.childNodes)) {
  if (child.nodeType === 1 && child.localName !== 'pPr') {
    p49.removeChild(child);
  }
}
const p49Segments = [
  '随着5G与物联网业务的规模化发展',
  1,
  '，运营商的物联网连接管理平台承载着海量物联网卡、企业客户账号、套餐、流量池和短信等核心业务数据。运营商客服在处理停复机排查、套餐核对、短信异常等咨询和故障工单时，经常需要跨多张业务表联合查询数据。目前这类需求通常要转交开发或运维人员人工编写SQL查库，不仅流转环节多、处理周期长，而且高度依赖个人对库表结构的经验积累，既占用大量研发运维人力，也成为制约运营商客服效率与服务质量提升的关键瓶颈；如何借助大语言模型赋能电信网络运维与客户服务自动化，已成为运营商智能化转型的重要方向',
  2, 3,
  '。',
];
for (const seg of p49Segments) {
  if (typeof seg === 'string') {
    p49.appendChild(makeTextRun(seg, templateRPr));
  } else {
    p49.appendChild(makeCiteHyperlink(seg));
  }
}

// 3. Find max existing bookmark id so new bookmarks have guaranteed unique IDs
let maxBmId = 0;
for (const bm of Array.from(doc.getElementsByTagNameNS(W_NS, 'bookmarkStart'))) {
  const idVal = Number(bm.getAttributeNS(W_NS, 'id') || bm.getAttribute('w:id') || 0);
  if (!Number.isNaN(idVal) && idVal > maxBmId) maxBmId = idVal;
}

// 4. Shift existing 23 reference list paragraphs [1]..[23] -> [4]..[26], then prepend new [1]..[3]
const refHeaderIdx = paragraphs.findIndex((p) => getText(p).trim().startsWith('主要参考文献'));
if (refHeaderIdx === -1) throw new Error('Could not find 主要参考文献');

const refParas = [];
for (let i = refHeaderIdx + 1; i < paragraphs.length; i++) {
  const txt = getText(paragraphs[i]).trim();
  const m = /^\[(\d+)\]\s*(.*)$/.exec(txt);
  if (m) {
    refParas.push({ p: paragraphs[i], oldNum: Number(m[1]), body: m[2] });
  } else if (refParas.length > 0) {
    break;
  }
}
if (refParas.length !== 23) {
  throw new Error(`Expected 23 existing reference entries, found ${refParas.length}`);
}

for (const entry of refParas) {
  const newNum = entry.oldNum + 3;
  const bmStart = entry.p.getElementsByTagNameNS(W_NS, 'bookmarkStart')[0];
  if (bmStart) {
    bmStart.setAttributeNS(W_NS, 'w:name', `ref_${newNum}`);
  }
  const runs = Array.from(entry.p.getElementsByTagNameNS(W_NS, 'r'));
  runs[0].getElementsByTagNameNS(W_NS, 't')[0].textContent = `[${newNum}]`;
}

// Build 3 new reference paragraphs matching exact template of refParas[0].p
const newRefs = [
  'Chettri L, Bera R. A comprehensive survey on Internet of Things (IoT) toward 5G wireless systems[J]. IEEE Internet of Things Journal, 2020, 7(1): 16-32.',
  'Zhou H, Hu C, Yuan Y, et al. Large language model (LLM) for telecommunications: A comprehensive survey on principles, key techniques, and opportunities[J]. IEEE Communications Surveys & Tutorials, 2025, 27(3): 1955-2005.',
  'Bariah L, Zhao Q, Zou H, et al. Large generative AI models for telecom: The next big thing?[J]. IEEE Communications Magazine, 2024, 62(11): 84-90.',
];

const firstExistingRefP = refParas[0].p;
const refParent = firstExistingRefP.parentNode;
const refPPrTemplate = firstExistingRefP.getElementsByTagNameNS(W_NS, 'pPr')[0];
const refRuns = Array.from(firstExistingRefP.getElementsByTagNameNS(W_NS, 'r'));
const refRPrTemplate = refRuns[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];

for (let i = 0; i < newRefs.length; i++) {
  const num = i + 1;
  const bmId = String(maxBmId + num);
  const newP = doc.createElementNS(W_NS, 'w:p');
  if (refPPrTemplate) newP.appendChild(refPPrTemplate.cloneNode(true));

  const bmStart = doc.createElementNS(W_NS, 'w:bookmarkStart');
  bmStart.setAttributeNS(W_NS, 'w:id', bmId);
  bmStart.setAttributeNS(W_NS, 'w:name', `ref_${num}`);

  const rLabel = doc.createElementNS(W_NS, 'w:r');
  if (refRPrTemplate) rLabel.appendChild(refRPrTemplate.cloneNode(true));
  const tLabel = doc.createElementNS(W_NS, 'w:t');
  tLabel.textContent = `[${num}]`;
  rLabel.appendChild(tLabel);

  const bmEnd = doc.createElementNS(W_NS, 'w:bookmarkEnd');
  bmEnd.setAttributeNS(W_NS, 'w:id', bmId);

  const rBody = doc.createElementNS(W_NS, 'w:r');
  if (refRPrTemplate) rBody.appendChild(refRPrTemplate.cloneNode(true));
  const tBody = doc.createElementNS(W_NS, 'w:t');
  tBody.setAttributeNS(XML_NS, 'xml:space', 'preserve');
  tBody.textContent = ` ${newRefs[i]}`;
  rBody.appendChild(tBody);

  newP.appendChild(bmStart);
  newP.appendChild(rLabel);
  newP.appendChild(bmEnd);
  newP.appendChild(rBody);

  refParent.insertBefore(newP, firstExistingRefP);
}

console.log('Added 3 verified IEEE references [1]-[3] to P49 and shifted existing references to [4]-[26].');
await save('outputs/开题报告-第三稿.docx', file);
