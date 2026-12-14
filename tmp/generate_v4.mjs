import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const file = await openOfficeFile('outputs/开题报告-第三稿.docx');
const doc = file.editXml(file.mainPart);

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function replacePlainParagraph(p, newText) {
  // Only for paragraphs with NO hyperlinks and NO math elements
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) {
    throw new Error('Refusing to flatten paragraph with hyperlinks');
  }
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  if (runs.length === 0) throw new Error('Paragraph has no runs');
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
}

function applyExactReplacement(needle, replacer, { preserveRuns = false } = {}) {
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  const p = hits[0];
  if (preserveRuns) {
    // Replace directly inside the matching w:t node (safe for paragraphs with hyperlinks)
    const tNodes = Array.from(p.getElementsByTagNameNS(W_NS, 't'));
    const targetT = tNodes.find((t) => (t.textContent || '').includes(needle));
    if (!targetT) {
      throw new Error(`Could not find single w:t containing "${needle}"`);
    }
    targetT.textContent = targetT.textContent.replace(needle, replacer);
    console.log(`[in-place w:t] "${needle}" -> "${replacer}"`);
  } else {
    const oldText = getText(p);
    const newText = oldText.replace(needle, replacer);
    replacePlainParagraph(p, newText);
    console.log(`[paragraph] "${needle}" -> "${replacer}"`);
  }
}

// 一、1: 统一第一项命名
applyExactReplacement('面向运营商客服业务表结构的本体构建方法', '基于运营商客服业务SQL表结构的本体构建方法');
applyExactReplacement('基于数据表结构的本体构建方法', '基于SQL表结构的本体构建方法');

// 一、2: 统一第二项命名
applyExactReplacement('2. 提出基于本体的Text-to-SQL知识检索增强优化方法', '2. 提出基于本体的Text-to-SQL知识检索增强方法');

// 一、3: 删除「端到端」（智能体相关表述）
applyExactReplacement('面向运营商客服的端到端智能体仍有待研究', '面向运营商客服的智能体仍有待研究', { preserveRuns: true });
applyExactReplacement('3. 设计并实现面向运营商的端到端客服智能体', '3. 设计并实现面向运营商客服的智能体');
applyExactReplacement(
  '从本体构建、图谱检索到SQL生成、安全执行和结果解释的端到端客服智能体',
  '覆盖本体构建、图谱检索、SQL生成、安全执行与结果解释的运营商客服智能体',
);

// 一、4: 图2、图3引文统一用「方案」
applyExactReplacement('本体构建流程如图2所示', '本体构建方案如图2所示');
applyExactReplacement('知识检索增强流程如图3所示', '知识检索增强方案如图3所示');

// 三、2: 统一成「粗粒度关系关键词」
applyExactReplacement('粗粒度主题关键词', '粗粒度关系关键词');

// 三、3: 「表与字段」统一为「表和字段」，并调整工作计划表述
const pWithByf = paragraphs.filter((p) => getText(p).includes('表与字段从属关系'));
if (pWithByf.length !== 2) {
  throw new Error(`Expected 2 paragraphs with "表与字段从属关系", found ${pWithByf.length}`);
}
for (const p of pWithByf) {
  replacePlainParagraph(p, getText(p).replaceAll('表与字段从属关系', '表和字段从属关系'));
  console.log('[paragraph] "表与字段从属关系" -> "表和字段从属关系"');
}

applyExactReplacement('表结构本体构建与实例化', '表结构本体完善、外键审核与全量实例化');

await save('outputs/开题报告-第四稿.docx', file);
