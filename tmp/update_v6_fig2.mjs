import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const DOC_PATH = 'outputs/开题报告-第六稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
const hits = paragraphs.filter((p) => getText(p) === '图2 基于SQL表结构的本体构建方案');
if (hits.length !== 1) throw new Error(`Expected 1 caption for 图2, found ${hits.length}`);

let prev = hits[0].previousSibling;
while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
const imagedataNodes = Array.from(prev.getElementsByTagName('*')).filter(
  (el) => el.localName === 'imagedata',
);
if (imagedataNodes.length !== 1) throw new Error(`Expected 1 imagedata before 图2 caption`);

const oldRelId = imagedataNodes[0].getAttributeNS(R_NS, 'id');
const rels = file.relationships(file.mainPart);
const oldRel = rels.find((r) => r.id === oldRelId);
if (!oldRel) throw new Error(`Could not resolve relationship ${oldRelId}`);

const pngBytes = readFileSync('tmp/v6_fig2.png');
const newPath = file.nextFreePath('word/media/image1.png');
file.addPart(newPath, pngBytes, 'image/png');
const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

imagedataNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
file.removeRelationship(file.mainPart, oldRel.id);
file.removePart(oldRel.target);

await save(DOC_PATH, file);
console.log(`Replaced ${oldRel.target} (${oldRel.id}) -> ${newPath} (${newRelId}) in ${DOC_PATH}`);
