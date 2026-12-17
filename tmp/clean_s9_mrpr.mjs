import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_M = 'http://schemas.openxmlformats.org/officeDocument/2006/math';

const pptx = await openOfficeFile(PPTX_PATH);
const s9 = pptx.editXml('ppt/slides/slide9.xml');

let cleaned = 0;
const walk = (node) => {
  for (let c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1) {
      if (c.namespaceURI === NS_M && c.localName === 'rPr' && c.hasAttribute('sz')) {
        c.removeAttribute('sz');
        cleaned++;
      }
      walk(c);
    }
  }
};
walk(s9);
if (cleaned > 0) {
  await save(PPTX_PATH, pptx);
}
console.log('Cleaned stray sz on m:rPr in slide9.xml:', cleaned);
