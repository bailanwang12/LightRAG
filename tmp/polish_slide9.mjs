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

function getDirectChildrenByLocal(parent, localName) {
  const out = [];
  for (let c = parent.firstChild; c; c = c.nextSibling) {
    if (c.nodeType === 1 && c.localName === localName) out.push(c);
  }
  return out;
}

const pptx = await openOfficeFile(PPTX_PATH);
const slideDoc = pptx.editXml('ppt/slides/slide9.xml');
const spTree = getElementsByLocal(slideDoc, 'spTree')[0];

for (let c = spTree.firstChild; c; c = c.nextSibling) {
  if (c.nodeType !== 1) continue;
  const cNvPr = getElementsByLocal(c, 'cNvPr')[0];
  const sid = cNvPr ? cNvPr.getAttribute('id') : null;
  if (c.localName === 'AlternateContent' && sid === '4') {
    for (const xfrm of getElementsByLocal(c, 'xfrm')) {
      const off = getDirectChildrenByLocal(xfrm, 'off')[0];
      if (off) off.setAttribute('y', emu(2.30));
    }
  }
  if (sid === '204') {
    const xfrm = getElementsByLocal(c, 'xfrm')[0];
    const off = getDirectChildrenByLocal(xfrm, 'off')[0];
    if (off) off.setAttribute('y', emu(1.92 + 1.36));
  }
}

await save(PPTX_PATH, pptx);
console.log('Polished vertical spacing inside Slide 9 formula card.');
