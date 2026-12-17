import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(node) {
  return Array.from(node.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
const hits = paragraphs.filter((p) => getText(p).includes('在本体结构推理与融合阶段，依托本体对双路召回结果开展推理融合'));
if (hits.length !== 1) {
  throw new Error(`Expected 1 paragraph for P141, found ${hits.length}`);
}

const p = hits[0];
if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) throw new Error('Has hyperlinks');
if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) throw new Error('Has oMath');

const oldText = getText(p);
const oldSub = '依托本体对双路召回结果开展推理融合，一方面通过表和字段从属关系将命中的字段实体准确映射至所属表，另一方面借助表间外键拓扑关联外键两端表实体以补全跨表关联，进而对双路结果进行归并与去噪，输出候选命中实体集合。';
const newSub = '依托本体对双路召回结果开展推理融合：一方面针对实体层命中的节点开展一跳邻接的关系拓展，获取其相连的本体关联边；另一方面针对关系层命中的表间外键关系召回其两端关联的实体节点；进而对双路结果进行交替轮询归并与去重，输出候选命中实体与关系集合。';

if (!oldText.includes(oldSub)) {
  throw new Error(`Target substring not found in P141: ${oldText}`);
}

const updatedText = oldText.replace(oldSub, newSub);
const runs = Array.from(p.childNodes).filter(
  (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
);
const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
for (const r of runs) p.removeChild(r);

const newR = doc.createElementNS(W_NS, 'w:r');
if (rPrClone) newR.appendChild(rPrClone);
const newT = doc.createElementNS(W_NS, 'w:t');
if (/^\s|\s$/.test(updatedText)) newT.setAttributeNS(XML_NS, 'xml:space', 'preserve');
newT.textContent = updatedText;
newR.appendChild(newT);
p.appendChild(newR);

console.log('[P141] Updated Section 3.1(2) multi-level retrieval prose to match user-modified 图5');
await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
