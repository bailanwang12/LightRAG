import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const PIC_NS = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const IMG_PATH = '/Users/wangtao/project/LightRAG/tmp/v7_fig5_new.png';

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(node) {
  return Array.from(node.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function findUniqueParagraph(needle) {
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  return hits[0];
}

function setPlainParagraphText(p, newText) {
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) throw new Error('Has hyperlinks');
  if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) throw new Error('Has oMath');
  const runs = Array.from(p.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
  );
  const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
  for (const r of runs) p.removeChild(r);
  const newR = doc.createElementNS(W_NS, 'w:r');
  if (rPrClone) newR.appendChild(rPrClone);
  const newT = doc.createElementNS(W_NS, 'w:t');
  if (/^\s|\s$/.test(newText)) newT.setAttributeNS(XML_NS, 'xml:space', 'preserve');
  newT.textContent = newText;
  newR.appendChild(newT);
  p.appendChild(newR);
}

function makeBodyParagraphLike(templateP, textContent) {
  const clone = templateP.cloneNode(true);
  setPlainParagraphText(clone, textContent);
  return clone;
}

function replaceSingleRunNumber(p, oldNum, newNum) {
  const runs = Array.from(p.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
  );
  const hits = runs.filter((r) => getText(r) === oldNum);
  if (hits.length !== 1) {
    throw new Error(`Expected 1 run with exact text ${JSON.stringify(oldNum)}, found ${hits.length} in "${getText(p).slice(0, 40)}"`);
  }
  const t = hits[0].getElementsByTagNameNS(W_NS, 't')[0];
  t.textContent = newNum;
}

// 1. Renumber old 图6 -> 图7 first
{
  const pIntro6 = findUniqueParagraph('智能体架构如图6所示');
  replaceSingleRunNumber(pIntro6, '6', '7');
  const pCap6 = findUniqueParagraph('图6 运营商客服智能体架构');
  replaceSingleRunNumber(pCap6, '6 ', '7 ');
  console.log('[Renumber] 图6 -> 图7');
}

// 2. Renumber old 图5 -> 图6
{
  const pIntro5 = findUniqueParagraph('语义反馈驱动的外键路径自适应检索机制，如图5所示');
  replaceSingleRunNumber(pIntro5, '5', '6');
  const pCap5 = findUniqueParagraph('图5 语义反馈驱动的外键路径自适应检索方案');
  replaceSingleRunNumber(pCap5, '5 ', '6 ');
  console.log('[Renumber] 图5 -> 图6');
}

// 3. Add new 图5 media part and relationship
const pngBytes = readFileSync(IMG_PATH);
const newPath = file.nextFreePath('word/media/image1.png');
file.addPart(newPath, pngBytes, 'image/png');
const newRelId = file.addRelationship(file.mainPart, 'image', newPath);
console.log(`[Media] Added ${newPath} (${newRelId})`);

// 4. Build new 图5 image paragraph by cloning the DrawingML paragraph before old 图5 (now 图6) caption
const pCap6New = findUniqueParagraph('图6 语义反馈驱动的外键路径自适应检索方案');
let templateImgP = pCap6New.previousSibling;
while (templateImgP && templateImgP.nodeType !== 1) templateImgP = templateImgP.previousSibling;
if (!templateImgP || templateImgP.getElementsByTagNameNS(A_NS, 'blip').length !== 1) {
  throw new Error('Could not find DrawingML image paragraph before 图6 caption');
}

const fig5ImgP = templateImgP.cloneNode(true);
const wPx = 4064;
const hPx = 1656;
const cx = 5560000; // ~438pt, consistent with 图3
const cy = Math.round((cx * hPx) / wPx); // 2265571 (~178.4pt)

for (const ext of Array.from(fig5ImgP.getElementsByTagNameNS(WP_NS, 'extent'))) {
  ext.setAttribute('cx', String(cx));
  ext.setAttribute('cy', String(cy));
}
for (const ext of Array.from(fig5ImgP.getElementsByTagNameNS(A_NS, 'ext'))) {
  ext.setAttribute('cx', String(cx));
  ext.setAttribute('cy', String(cy));
}
const docPr = fig5ImgP.getElementsByTagNameNS(WP_NS, 'docPr')[0];
if (docPr) {
  docPr.setAttribute('id', '50');
  docPr.setAttribute('name', 'Picture 50');
}
const cNvPr = fig5ImgP.getElementsByTagNameNS(PIC_NS, 'cNvPr')[0];
if (cNvPr) {
  cNvPr.setAttribute('id', '0');
  cNvPr.setAttribute('name', 'fig5_multilevel_retrieval.png');
}
const blip = fig5ImgP.getElementsByTagNameNS(A_NS, 'blip')[0];
blip.setAttributeNS(R_NS, 'r:embed', newRelId);

// 5. Build new 图5 caption paragraph by cloning caption style
const fig5CapP = pCap6New.cloneNode(true);
setPlainParagraphText(fig5CapP, '图5 面向本体的多层次多维度检索方案');

// 6. Split P138 (offline + Fig 5 intro -> Fig 5 image -> Fig 5 caption -> online retrieval detail + voting lead-in)
const p138 = findUniqueParagraph('离线部分按确定性模板将本体实例化');
const fig5DetailP = makeBodyParagraphLike(
  p138,
  '首先，在双粒度关键词提取阶段，从客服自然语言问题中分别提取细粒度实体关键词（对应表名、字段与业务取值）与粗粒度关系关键词（对应业务意图与跨表关联）。其次，在双层向量语义检索阶段，于向量空间中分别触发实体层与关系层的语义召回：实体层面向表实体与已过滤通用审计字段的业务字段开展细粒度匹配，关系层仅针对表间外键关系捕捉关联语义、不引入表和字段从属关系。再次，在本体结构推理与融合阶段，依托Neo4j图数据库中的本体结构对双路召回结果开展推理融合，一方面通过表和字段从属关系将命中的字段实体准确映射至所属表，另一方面借助表间外键拓扑关联外键两端表实体以补全跨表关联，进而对双路结果进行归并与去噪，输出候选命中实体集合。选表时，每个命中实体为所属的表投票，表的得分为：',
);

setPlainParagraphText(
  p138,
  '离线部分按确定性模板将本体实例化：类和数据属性分别转化为表实体和字段实体，对象属性及其关联生效条件转化为表间外键关系描述，同时为每张表生成包含用途、主键、字段编码说明与关联关系的独立表卡片，分别存入Neo4j图数据库、向量库和表卡片库；构建向量索引时，关系层仅对外键关联建立向量，不添加表和字段从属关系；实体层则过滤创建时间、备注等各表通用的审计字段（仅保留在表卡片中），以减少检索时的无关表干扰。针对在线检索环节，本文设计面向本体的多层次多维度检索方案，如图5所示。',
);

const parent = p138.parentNode;
const afterP138 = p138.nextSibling;
parent.insertBefore(fig5ImgP, afterP138);
parent.insertBefore(fig5CapP, afterP138);
parent.insertBefore(fig5DetailP, afterP138);
console.log('[Insert] Inserted 图5 image, caption, and detail paragraph after P138');

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
