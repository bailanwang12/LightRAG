import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';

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
const s3 = pptx.editXml('ppt/slides/slide3.xml');
const spTree = getElementsByLocal(s3, 'spTree')[0];
let sp105 = null;
let sp108 = null;
for (let c = spTree.firstChild; c; c = c.nextSibling) {
  if (c.nodeType !== 1 || c.localName !== 'sp') continue;
  const cnv = getElementsByLocal(c, 'cNvPr')[0];
  const sid = cnv ? cnv.getAttribute('id') : null;
  if (sid === '105') sp105 = c;
  if (sid === '108') sp108 = c;
}
if (sp105 && sp108) {
  const p105 = getElementsByLocal(sp105, 'p')[0];
  const pPr105 = getElementsByLocal(p105, 'pPr')[0];
  for (const p of getElementsByLocal(sp108, 'p')) {
    const oldPPr = getElementsByLocal(p, 'pPr')[0];
    if (oldPPr) p.removeChild(oldPPr);
    if (pPr105) {
      p.insertBefore(pPr105.cloneNode(true), p.firstChild);
    } else {
      const pPr = s3.createElementNS(NS_A, 'a:pPr');
      const ls = s3.createElementNS(NS_A, 'a:lnSpc');
      const pct = s3.createElementNS(NS_A, 'a:spcPct');
      pct.setAttribute('val', '125000');
      ls.appendChild(pct);
      pPr.appendChild(ls);
      p.insertBefore(pPr, p.firstChild);
    }
  }
  await save(PPTX_PATH, pptx);
  console.log('Fixed line spacing on Slide 3 bottom-right item (id=108).');
} else {
  console.log('Could not locate sp105/sp108');
}
