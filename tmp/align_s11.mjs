import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const EMU = 914400;
const emu = (inches) => String(Math.round(inches * EMU));

function getElementsByLocal(parent, localName) {
  const out = [];
  const walk = (node) => {
    for (let c = node.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 1) {
        if (c.localName === localName) out.push(c);
        walk(c);
      }
    }
  };
  walk(parent);
  return out;
}

const pptx = await openOfficeFile(PPTX_PATH);
const s11 = pptx.editXml('ppt/slides/slide11.xml');
const spTree = getElementsByLocal(s11, 'spTree')[0];
for (let c = spTree.firstChild; c; c = c.nextSibling) {
  if (c.nodeType !== 1) continue;
  const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
  if (cNvPr && cNvPr.getAttribute('id') === '303') {
    const xfrm = getElementsByLocal(c, 'xfrm')[0];
    const off = getElementsByLocal(xfrm, 'off')[0];
    off.setAttribute('y', emu(5.44 + 0.05));
    const bodyPr = getElementsByLocal(c, 'bodyPr')[0];
    bodyPr.setAttribute('anchor', 't');
  }
}
await save(PPTX_PATH, pptx);
console.log('Aligned Slide 11 left & right card titles to exact same top baseline.');
