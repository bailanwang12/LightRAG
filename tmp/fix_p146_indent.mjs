import { openOfficeFile, save } from 'droid:document';

const DOCX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const docx = await openOfficeFile(DOCX_PATH);
const doc = docx.editXml('word/document.xml');

const paragraphs = Array.from(doc.getElementsByTagNameNS(NS_W, 'p'));
let fixed = false;
for (const p of paragraphs) {
  const texts = Array.from(p.getElementsByTagNameNS(NS_W, 't'));
  const full = texts.map((t) => t.textContent || '').join('');
  if (!full.startsWith('首先，以得分最高的核心表所在连通分量为锚点')) continue;

  const pPr = Array.from(p.childNodes).find((n) => n.nodeType === 1 && n.localName === 'pPr');
  if (!pPr) throw new Error('Expected pPr on target paragraph');

  // 1. Remove accidental w:jc center
  for (const child of Array.from(pPr.childNodes)) {
    if (child.nodeType === 1 && child.localName === 'jc') {
      pPr.removeChild(child);
    }
  }

  // 2. Add w:ind w:firstLine="480" in valid OOXML order (after spacing, before rPr)
  let ind = Array.from(pPr.childNodes).find((n) => n.nodeType === 1 && n.localName === 'ind');
  if (!ind) {
    ind = doc.createElementNS(NS_W, 'w:ind');
    const rPr = Array.from(pPr.childNodes).find((n) => n.nodeType === 1 && n.localName === 'rPr');
    if (rPr) {
      pPr.insertBefore(ind, rPr);
    } else {
      pPr.appendChild(ind);
    }
  }
  ind.setAttributeNS(NS_W, 'w:firstLine', '480');

  // 3. Also fix missing period between 常规有界路径搜索 and 若达到最大判别轮次
  for (let i = 0; i < texts.length; i++) {
    const s = texts[i].textContent || '';
    if (s.includes('常规有界路径搜索若达到')) {
      texts[i].textContent = s.replace('常规有界路径搜索若达到', '常规有界路径搜索。若达到');
      console.log('Fixed missing period inside single run');
      break;
    }
    if (s.endsWith('常规有界路径搜索') && i + 1 < texts.length && (texts[i + 1].textContent || '').startsWith('若达到')) {
      texts[i].textContent = s + '。';
      console.log('Fixed missing period across adjacent runs');
      break;
    }
  }

  fixed = true;
  break;
}

if (!fixed) throw new Error('Target paragraph not found');
await save(DOCX_PATH, docx);
console.log('Fixed P146 indent, alignment, and missing period.');
