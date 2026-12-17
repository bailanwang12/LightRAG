import fs from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const fig4Bytes = fs.readFileSync('/Users/wangtao/project/LightRAG/tmp/ppt_figs/fig4.png');

// 1. Update PPTX Slide 10 image (ppt/media/image12.png)
const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const pptx = await openOfficeFile(PPTX_PATH);
if (!pptx.has('ppt/media/image12.png')) {
  throw new Error('ppt/media/image12.png not found in PPTX');
}
const pptCt = pptx.contentTypeOf('ppt/media/image12.png') || 'image/png';
pptx.removePart('ppt/media/image12.png');
pptx.addPart('ppt/media/image12.png', fig4Bytes, pptCt);
await save(PPTX_PATH, pptx);
console.log('Updated PPTX ppt/media/image12.png ->', fig4Bytes.length, 'bytes, ct =', pptCt);

// 2. Update DOCX Figure 4 image (resolve rId10 from word/_rels/document.xml.rels)
const DOCX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const docx = await openOfficeFile(DOCX_PATH);
const relsDoc = docx.readXml('word/_rels/document.xml.rels');
let target = null;
for (const rel of Array.from(relsDoc.getElementsByTagName('Relationship'))) {
  if (rel.getAttribute('Id') === 'rId10') {
    target = rel.getAttribute('Target');
    break;
  }
}
if (!target) throw new Error('rId10 not found in word/_rels/document.xml.rels');
const partPath = target.startsWith('/') ? target.slice(1) : `word/${target}`;
if (!docx.has(partPath)) throw new Error(`${partPath} not found in DOCX`);
const docCt = docx.contentTypeOf(partPath) || 'image/png';
docx.removePart(partPath);
docx.addPart(partPath, fig4Bytes, docCt);
await save(DOCX_PATH, docx);
console.log(`Updated DOCX ${partPath} (rId10) ->`, fig4Bytes.length, 'bytes, ct =', docCt);
