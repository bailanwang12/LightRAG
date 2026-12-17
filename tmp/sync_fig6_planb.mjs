import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const PNG_PATH = '/Users/wangtao/project/LightRAG/tmp/ppt_figs/fig6.png';
const DOCX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const P_NS = 'http://schemas.openxmlformats.org/presentationml/2006/main';

const pngBytes = readFileSync(PNG_PATH);

// =========================================================================
// PART 1: Replace 图6 in outputs/开题报告-第七稿.docx
// =========================================================================
{
  const docx = await openOfficeFile(DOCX_PATH);
  const doc = docx.editXml(docx.mainPart);
  const getText = (p) => Array.from(p.getElementsByTagNameNS(W_NS, 't')).map((t) => t.textContent || '').join('').trim();
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p) === '图6 语义反馈驱动的外键路径自适应检索方案');
  if (hits.length !== 1) throw new Error(`Expected 1 caption for 图6 in docx, found ${hits.length}`);

  let prev = hits[0].previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
  const vmlNodes = Array.from(prev.getElementsByTagName('*')).filter((el) => el.localName === 'imagedata');
  const blipNodes = Array.from(prev.getElementsByTagNameNS(A_NS, 'blip'));
  const rels = docx.relationships(docx.mainPart);

  const newPath = docx.nextFreePath('word/media/image6.png');
  docx.addPart(newPath, pngBytes, 'image/png');
  const newRelId = docx.addRelationship(docx.mainPart, 'image', newPath);

  if (vmlNodes.length === 1) {
    const oldRelId = vmlNodes[0].getAttributeNS(R_NS, 'id');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve docx rel ${oldRelId}`);
    vmlNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
    docx.removeRelationship(docx.mainPart, oldRel.id);
    docx.removePart(oldRel.target);
    console.log(`[DOCX] Replaced 图6: ${oldRel.target} -> ${newPath}`);
  } else if (blipNodes.length === 1) {
    const oldRelId = blipNodes[0].getAttributeNS(R_NS, 'embed');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve docx rel ${oldRelId}`);
    blipNodes[0].setAttributeNS(R_NS, 'r:embed', newRelId);
    docx.removeRelationship(docx.mainPart, oldRel.id);
    docx.removePart(oldRel.target);
    console.log(`[DOCX] Replaced 图6 (blip): ${oldRel.target} -> ${newPath}`);
  } else {
    throw new Error('Could not locate image node before 图6 caption in docx');
  }

  await save(DOCX_PATH, docx);
}

// =========================================================================
// PART 2: Replace 图6 in outputs/开题答辩PPT-初稿.pptx (Slide 12)
// =========================================================================
{
  const pptx = await openOfficeFile(PPTX_PATH);
  const slidePart = 'ppt/slides/slide12.xml';
  const s12 = pptx.editXml(slidePart);
  const pics = Array.from(s12.getElementsByTagNameNS(P_NS, 'pic'));
  const targetPic = pics.find((pic) => {
    const cnv = pic.getElementsByTagNameNS(P_NS, 'cNvPr')[0];
    return cnv && cnv.getAttribute('id') === '101';
  });
  if (!targetPic) throw new Error('Pic id=101 (图6) not found on slide12.xml');

  const blip = targetPic.getElementsByTagNameNS(A_NS, 'blip')[0];
  const oldRelId = blip.getAttributeNS(R_NS, 'embed');
  const rels = pptx.relationships(slidePart);
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve pptx rel ${oldRelId}`);

  const newPath = pptx.nextFreePath('ppt/media/image15.png');
  pptx.addPart(newPath, pngBytes, 'image/png');
  const newRelId = pptx.addRelationship(slidePart, 'image', newPath);
  blip.setAttributeNS(R_NS, 'r:embed', newRelId);
  pptx.removeRelationship(slidePart, oldRel.id);
  pptx.removePart(oldRel.target);
  console.log(`[PPTX] Replaced Slide 12 图6: ${oldRel.target} -> ${newPath}`);

  await save(PPTX_PATH, pptx);
}
