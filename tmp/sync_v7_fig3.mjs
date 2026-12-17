import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

const DOC_PATH = 'outputs/开题报告-第七稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
const hits = paragraphs.filter((p) => getText(p) === '图3 语义引导的隐含外键发现方案');
if (hits.length !== 1) throw new Error(`Expected 1 caption for 图3, found ${hits.length}`);

let prev = hits[0].previousSibling;
while (prev && prev.nodeType !== 1) prev = prev.previousSibling;

const vmlNodes = Array.from(prev.getElementsByTagName('*')).filter((el) => el.localName === 'imagedata');
const blipNodes = Array.from(prev.getElementsByTagNameNS(A_NS, 'blip'));
const rels = file.relationships(file.mainPart);

const pngBytes = readFileSync('tmp/v7_fig3_new.png');
const newPath = file.nextFreePath('word/media/image1.png');
file.addPart(newPath, pngBytes, 'image/png');
const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

const wPx = 3944;
const hPx = 1968;

if (vmlNodes.length === 1) {
  const oldRelId = vmlNodes[0].getAttributeNS(R_NS, 'id');
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve rel ${oldRelId}`);
  vmlNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
  const shape = vmlNodes[0].parentNode;
  if (shape && shape.localName === 'shape') {
    const style = shape.getAttribute('style') || '';
    const wPt = 468;
    const hPt = ((wPt * hPx) / wPx).toFixed(2); // 233.52pt
    const updated = style
      .replace(/width:[0-9.]+pt/, `width:${wPt}pt`)
      .replace(/height:[0-9.]+pt/, `height:${hPt}pt`);
    shape.setAttribute('style', updated);
    console.log(`[vml] Updated style to width:${wPt}pt;height:${hPt}pt`);
  }
  file.removeRelationship(file.mainPart, oldRel.id);
  file.removePart(oldRel.target);
  console.log(`[fig3] Replaced ${oldRel.target} -> ${newPath}`);
} else if (blipNodes.length === 1) {
  const oldRelId = blipNodes[0].getAttributeNS(R_NS, 'embed');
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve rel ${oldRelId}`);
  blipNodes[0].setAttributeNS(R_NS, 'r:embed', newRelId);
  const cx = 5600000;
  const cy = Math.round((cx * hPx) / wPx);
  for (const ext of Array.from(prev.getElementsByTagNameNS(WP_NS, 'extent'))) {
    ext.setAttribute('cx', String(cx));
    ext.setAttribute('cy', String(cy));
  }
  for (const ext of Array.from(prev.getElementsByTagNameNS(A_NS, 'ext'))) {
    ext.setAttribute('cx', String(cx));
    ext.setAttribute('cy', String(cy));
  }
  file.removeRelationship(file.mainPart, oldRel.id);
  file.removePart(oldRel.target);
  console.log(`[fig3] Replaced ${oldRel.target} -> ${newPath}`);
} else {
  throw new Error('Could not find 图3 image node');
}

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
