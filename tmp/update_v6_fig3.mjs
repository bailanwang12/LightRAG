import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

const DOC_PATH = 'outputs/开题报告-第六稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

// 1. Replace 图3 image and update extent cy for 3386 x 2056
{
  const hits = paragraphs.filter((p) => getText(p) === '图3 语义引导的隐含外键发现方案');
  if (hits.length !== 1) throw new Error(`Expected 1 caption for 图3, found ${hits.length}`);

  let prev = hits[0].previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
  const blips = Array.from(prev.getElementsByTagNameNS(A_NS, 'blip'));
  if (blips.length !== 1) throw new Error(`Expected 1 blip before 图3 caption, found ${blips.length}`);

  const oldRelId = blips[0].getAttributeNS(R_NS, 'embed');
  const rels = file.relationships(file.mainPart);
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve relationship ${oldRelId}`);

  const pngBytes = readFileSync('tmp/v6_fig3.png');
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  blips[0].setAttributeNS(R_NS, 'r:embed', newRelId);

  const cx = 5400000;
  const cy = Math.round((cx * 2056) / 3386); // 3278913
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
  console.log(`[fig3] Replaced ${oldRel.target} (${oldRel.id}) -> ${newPath} (${newRelId}), cy=${cy}`);
}

// 2. Sync P127 mechanism paragraph closing sentence to match simplified 图3
{
  const oldEnd =
    '最后，在校验与审核阶段，综合语义匹配度与数据包含比例开展关联可信度评估，经覆盖与一致性校验后，将确认的隐含外键及其过滤或分支条件作为对象属性与关联条件约束写入本体，从而直接支撑下游多表连接与SQL过滤条件生成。';
  const newEnd =
    '最后，依据包含依赖检测结果直接输出隐含外键及其关联条件约束，并补全为本体中的对象属性与约束条件，从而直接支撑下游多表连接与SQL过滤条件生成。';

  const hits = paragraphs.filter((p) => getText(p).includes(oldEnd));
  if (hits.length !== 1) throw new Error(`Expected 1 paragraph with oldEnd, found ${hits.length}`);
  const p = hits[0];
  const newText = getText(p).replace(oldEnd, newEnd);
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  const firstRPr = runs[0].getElementsByTagNameNS(W_NS, 'rPr')[0];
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
  console.log('[P127] Synced mechanism paragraph closing sentence');
}

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
