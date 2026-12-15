import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const DOC_PATH = 'outputs/开题报告-第五稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

// 1. Replace Figure 1 (word/media/image1.png via v:imagedata)
{
  const rels = file.relationships(file.mainPart);
  const fig1Rel = rels.find((r) => r.target === 'word/media/image1.png');
  if (!fig1Rel) throw new Error('Could not find relationship for word/media/image1.png');

  const pngBytes = readFileSync('tmp/new_fig1.png');
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  const nodes = Array.from(doc.getElementsByTagName('*')).filter(
    (el) => el.localName === 'imagedata' && el.getAttributeNS(R_NS, 'id') === fig1Rel.id,
  );
  if (nodes.length !== 1) throw new Error(`Expected 1 imagedata for ${fig1Rel.id}, found ${nodes.length}`);
  nodes[0].setAttributeNS(R_NS, 'r:id', newRelId);

  file.removeRelationship(file.mainPart, fig1Rel.id);
  file.removePart('word/media/image1.png');
  console.log(`[fig1] Replaced word/media/image1.png (${fig1Rel.id}) -> ${newPath} (${newRelId})`);
}

// 2. Replace Figure 5 (word/media/image5.png via a:blip)
{
  const rels = file.relationships(file.mainPart);
  const fig5Rel = rels.find((r) => r.target === 'word/media/image5.png');
  if (!fig5Rel) throw new Error('Could not find relationship for word/media/image5.png');

  const pngBytes = readFileSync('tmp/new_fig5.png');
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  const nodes = Array.from(doc.getElementsByTagName('*')).filter(
    (el) => el.localName === 'blip' && el.getAttributeNS(R_NS, 'embed') === fig5Rel.id,
  );
  if (nodes.length !== 1) throw new Error(`Expected 1 blip for ${fig5Rel.id}, found ${nodes.length}`);
  nodes[0].setAttributeNS(R_NS, 'r:embed', newRelId);

  file.removeRelationship(file.mainPart, fig5Rel.id);
  file.removePart('word/media/image5.png');
  console.log(`[fig5] Replaced word/media/image5.png (${fig5Rel.id}) -> ${newPath} (${newRelId})`);
}

// 3. Replace all occurrences of 桥接表补全 in text with 语义反馈驱动的外键路径自适应检索
{
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p).includes('桥接表补全'));
  if (hits.length === 0) throw new Error('Expected at least 1 paragraph containing 桥接表补全');

  for (const p of hits) {
    const oldText = getText(p);
    const newText = oldText.replaceAll('桥接表补全', '语义反馈驱动的外键路径自适应检索');
    const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
    const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
    const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
    for (const r of runs) {
      if (r.parentNode === p) p.removeChild(r);
    }
    const newR = doc.createElementNS(W_NS, 'w:r');
    if (rPrClone) newR.appendChild(rPrClone);
    const newT = doc.createElementNS(W_NS, 'w:t');
    newT.textContent = newText;
    newR.appendChild(newT);
    p.appendChild(newR);
    console.log(`[text] Updated paragraph: ${newText.slice(0, 70)}...`);
  }
}

await save(DOC_PATH, file);
console.log('Saved outputs/开题报告-第五稿.docx successfully.');
