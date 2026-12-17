import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_XMLNS = 'http://www.w3.org/2000/xmlns/';
const NS_A14 = 'http://schemas.microsoft.com/office/drawing/2010/main';

const pptx = await openOfficeFile(PPTX_PATH);
const s11 = pptx.editXml('ppt/slides/slide11.xml');

const walk = (node) => {
  for (let c = node.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1) {
      if (c.localName === 'Choice' && c.getAttribute('Requires') === 'a14') {
        c.setAttributeNS(NS_XMLNS, 'xmlns:a14', NS_A14);
      }
      walk(c);
    }
  }
};
walk(s11);

await save(PPTX_PATH, pptx);
console.log('Added xmlns:a14 on mc:Choice in slide11.xml');
