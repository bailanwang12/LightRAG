import { openOfficeFile, save } from 'droid:document';

const SRC_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const DST_PATH = '/Users/wangtao/project/LightRAG/outputs/TopicReport (3).docx';

const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL_TYPE_IMAGE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image';

function directChildrenByLocal(parent, localName) {
  const out = [];
  for (let c = parent.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1 && c.localName === localName) out.push(c);
  }
  return out;
}

function makeSongRun(doc, text) {
  const r = doc.createElementNS(NS_W, 'w:r');
  const rPr = doc.createElementNS(NS_W, 'w:rPr');
  const rFonts = doc.createElementNS(NS_W, 'w:rFonts');
  rFonts.setAttributeNS(NS_W, 'w:ascii', '宋体');
  rFonts.setAttributeNS(NS_W, 'w:hAnsi', '宋体');
  rFonts.setAttributeNS(NS_W, 'w:hint', 'eastAsia');
  rPr.appendChild(rFonts);
  const szCs = doc.createElementNS(NS_W, 'w:szCs');
  szCs.setAttributeNS(NS_W, 'w:val', '21');
  rPr.appendChild(szCs);
  r.appendChild(rPr);
  const t = doc.createElementNS(NS_W, 'w:t');
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function remapRids(node, ridMap) {
  if (node.nodeType !== 1) return;
  for (const attrName of ['id', 'embed', 'link']) {
    const val = node.getAttributeNS(NS_R, attrName);
    if (val && ridMap.has(val)) {
      node.setAttributeNS(NS_R, `r:${attrName}`, ridMap.get(val));
    }
  }
  for (let c = node.firstChild; c; c = c.nextSibling) {
    remapRids(c, ridMap);
  }
}

function getParagraphText(p) {
  let out = '';
  const walk = (n) => {
    if (n.nodeType === 1 && n.localName === 't' && n.namespaceURI === NS_W) {
      out += n.textContent || '';
    }
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
  };
  walk(p);
  return out;
}

const src = await openOfficeFile(SRC_PATH);
const dst = await openOfficeFile(DST_PATH);

const srcDoc = src.readXml('word/document.xml');
const srcRelsDoc = src.readXml('word/_rels/document.xml.rels');
const dstDoc = dst.editXml('word/document.xml');

const srcBody = directChildrenByLocal(srcDoc.documentElement, 'body')[0];
const dstBody = directChildrenByLocal(dstDoc.documentElement, 'body')[0];
const srcTbls = directChildrenByLocal(srcBody, 'tbl');
const dstTbls = directChildrenByLocal(dstBody, 'tbl');

if (srcTbls.length < 6 || dstTbls.length < 7) {
  throw new Error(`Unexpected table counts: src=${srcTbls.length}, dst=${dstTbls.length}`);
}

// 1. Copy all image parts referenced inside V7 Sections 1-5 (srcTbls[1..4]) into dst with fresh rIds
const srcRelTarget = new Map();
for (const rel of Array.from(srcRelsDoc.getElementsByTagName('Relationship'))) {
  srcRelTarget.set(rel.getAttribute('Id'), rel.getAttribute('Target'));
}

const referencedRids = new Set();
const collectRids = (node) => {
  if (node.nodeType !== 1) return;
  for (const attrName of ['id', 'embed', 'link']) {
    const v = node.getAttributeNS(NS_R, attrName);
    if (v) referencedRids.add(v);
  }
  for (let c = node.firstChild; c; c = c.nextSibling) collectRids(c);
};
for (const ti of [1, 2, 3, 4]) collectRids(srcTbls[ti]);

const ridMap = new Map();
let figIdx = 1;
for (const oldRid of Array.from(referencedRids).sort()) {
  const relTarget = srcRelTarget.get(oldRid);
  if (!relTarget) throw new Error(`Missing rel target for ${oldRid} in V7`);
  const srcPartPath = relTarget.startsWith('/') ? relTarget.slice(1) : `word/${relTarget}`;
  const bytes = src.readBytes(srcPartPath);
  const ext = srcPartPath.split('.').pop().toLowerCase();
  const ct = ext === 'png' ? 'image/png' : (ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'application/octet-stream');
  const dstPartPath = `word/media/v7_fig${figIdx}.${ext}`;
  figIdx++;
  dst.addPart(dstPartPath, bytes, ct);
  const newRid = dst.addRelationship('word/document.xml', REL_TYPE_IMAGE, dstPartPath);
  ridMap.set(oldRid, newRid);
  console.log(`Copied image ${oldRid} (${srcPartPath}) -> ${newRid} (${dstPartPath}, ${bytes.length} bytes)`);
}

// 2. Fill Page 2 R2 empty cells (开题日期 & 开题地点) from V7 while keeping ALL course rows untouched
{
  const srcR2 = directChildrenByLocal(srcTbls[0], 'tr')[2];
  const dstR2 = directChildrenByLocal(dstTbls[0], 'tr')[2];
  const srcCells = directChildrenByLocal(srcR2, 'tc');
  const dstCells = directChildrenByLocal(dstR2, 'tc');
  const dateText = getParagraphText(directChildrenByLocal(srcCells[1], 'p')[0]).trim();
  const locText = getParagraphText(directChildrenByLocal(srcCells[3], 'p')[0]).trim();

  for (const [ci, val] of [[1, dateText], [3, locText]]) {
    if (!val) continue;
    const p = directChildrenByLocal(dstCells[ci], 'p')[0];
    if (!getParagraphText(p).trim()) {
      p.appendChild(makeSongRun(dstDoc, val));
      console.log(`Filled Page 2 R2 C${ci} = "${val}"`);
    }
  }
}

// 3. Copy Sections 1, 2, 3, 4, 5 body paragraphs verbatim from V7 into dst
// Mapping: [srcTblIdx, srcRowIdx, dstTblIdx, dstRowIdx, label]
const sectionMappings = [
  [1, 0, 1, 0, '一、立题依据'],
  [2, 0, 2, 0, '二、研究内容和目标'],
  [3, 0, 3, 0, '三、研究方案设计及可行性分析'],
  [4, 0, 4, 0, '四、创新之处'],
  [4, 1, 4, 1, '五、研究基础与工作条件'],
];

for (const [sTi, sRi, dTi, dRi, label] of sectionMappings) {
  const srcTc = directChildrenByLocal(directChildrenByLocal(srcTbls[sTi], 'tr')[sRi], 'tc')[0];
  const dstTc = directChildrenByLocal(directChildrenByLocal(dstTbls[dTi], 'tr')[dRi], 'tc')[0];

  const srcPs = directChildrenByLocal(srcTc, 'p');
  const dstPs = directChildrenByLocal(dstTc, 'p');
  if (srcPs.length < 2 || dstPs.length < 1) {
    throw new Error(`Unexpected paragraph count for ${label}: src=${srcPs.length}, dst=${dstPs.length}`);
  }

  // Preserve dst's original P0 section prompt header, remove placeholder paragraphs P1..end
  for (let i = 1; i < dstPs.length; i++) {
    dstTc.removeChild(dstPs[i]);
  }

  // Import V7's P1..end verbatim with remapped image rIds
  let importedCount = 0;
  for (let i = 1; i < srcPs.length; i++) {
    const imported = dstDoc.importNode(srcPs[i], true);
    remapRids(imported, ridMap);
    dstTc.appendChild(imported);
    importedCount++;
  }
  console.log(`Migrated ${label}: ${importedCount} paragraphs copied`);
}

// 4. Fill Work Plan Table (dstTbls[5] R2..R8 <- srcTbls[5] R1..R7)
{
  const srcRows = directChildrenByLocal(srcTbls[5], 'tr'); // R0=header, R1..R7=7 data rows
  const dstRows = directChildrenByLocal(dstTbls[5], 'tr'); // R0=工作计划, R1=header, R2..R8=7 empty rows
  if (srcRows.length !== 8 || dstRows.length !== 9) {
    throw new Error(`Unexpected WorkPlan row counts: src=${srcRows.length}, dst=${dstRows.length}`);
  }
  for (let i = 0; i < 7; i++) {
    const sCells = directChildrenByLocal(srcRows[1 + i], 'tc');
    const dCells = directChildrenByLocal(dstRows[2 + i], 'tc');
    for (let c = 0; c < 3; c++) {
      const txt = directChildrenByLocal(sCells[c], 'p').map(getParagraphText).join('').trim();
      const dp = directChildrenByLocal(dCells[c], 'p')[0];
      // Clear any existing runs in dp while keeping pPr
      for (const ch of Array.from(dp.childNodes)) {
        if (ch.nodeType === 1 && ch.localName !== 'pPr') dp.removeChild(ch);
      }
      if (txt) dp.appendChild(makeSongRun(dstDoc, txt));
    }
  }
  console.log('Filled Work Plan Table: 7 rows copied into R2..R8');
}

await save(DST_PATH, dst);
console.log('Successfully merged V7 content into TopicReport (3).docx!');
