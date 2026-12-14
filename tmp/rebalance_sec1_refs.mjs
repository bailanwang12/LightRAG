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

// Strict bijection old_ref_num (1..23) -> new_ref_num (1..23)
const OLD_TO_NEW = {
  12: 1,  // Li et al. BIRD
  13: 2,  // Liu et al. NL2SQL Survey
  14: 3,  // Lewis et al. RAG
  15: 4,  // Gao et al. RAG Survey
  1: 5,   // Noy & McGuinness Ontology 101
  20: 6,  // Allemang & Sequeda Ontologies to the rescue
  21: 7,  // Neuhaus Applied Ontology
  2: 8,   // LLMs4OL
  3: 9,   // OLLM
  4: 10,  // W3C Direct Mapping
  5: 11,  // Ontop
  6: 12,  // RIGOR
  7: 13,  // Spider
  8: 14,  // DIN-SQL
  9: 15,  // DAIL-SQL
  10: 16, // CHESS
  11: 17, // MAC-SQL
  16: 18, // GraphRAG
  17: 19, // HippoRAG
  18: 20, // LightRAG
  19: 21, // RRF
  22: 22, // ReAct
  23: 23, // Wang et al. Agents Survey
};

function makeTextRun(text, templateRPr) {
  const r = doc.createElementNS(W_NS, 'w:r');
  if (templateRPr) {
    r.appendChild(templateRPr.cloneNode(true));
  }
  const t = doc.createElementNS(W_NS, 'w:t');
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function makeCiteHyperlink(num) {
  const hl = doc.createElementNS(W_NS, 'w:hyperlink');
  hl.setAttributeNS(W_NS, 'w:anchor', `ref_${num}`);
  hl.setAttributeNS(W_NS, 'w:tooltip', `跳转到参考文献 [${num}]`);

  const r = doc.createElementNS(W_NS, 'w:r');
  const rPr = doc.createElementNS(W_NS, 'w:rPr');
  const rFonts = doc.createElementNS(W_NS, 'w:rFonts');
  rFonts.setAttributeNS(W_NS, 'w:ascii', 'Times New Roman');
  rFonts.setAttributeNS(W_NS, 'w:hAnsi', 'Times New Roman');
  const color = doc.createElementNS(W_NS, 'w:color');
  color.setAttributeNS(W_NS, 'w:val', '000000');
  const sz = doc.createElementNS(W_NS, 'w:sz');
  sz.setAttributeNS(W_NS, 'w:val', '24');
  const vertAlign = doc.createElementNS(W_NS, 'w:vertAlign');
  vertAlign.setAttributeNS(W_NS, 'w:val', 'superscript');
  rPr.appendChild(rFonts);
  rPr.appendChild(color);
  rPr.appendChild(sz);
  rPr.appendChild(vertAlign);

  const t = doc.createElementNS(W_NS, 'w:t');
  t.textContent = `[${num}]`;
  r.appendChild(rPr);
  r.appendChild(t);
  hl.appendChild(r);
  return hl;
}

function rebuildParagraphWithSegments(p, segments) {
  const firstRun = p.getElementsByTagNameNS(W_NS, 'r')[0];
  const templateRPr = firstRun ? firstRun.getElementsByTagNameNS(W_NS, 'rPr')[0] : null;
  for (const child of Array.from(p.childNodes)) {
    if (child.nodeType === 1 && child.localName !== 'pPr') {
      p.removeChild(child);
    }
  }
  for (const seg of segments) {
    if (typeof seg === 'string') {
      p.appendChild(makeTextRun(seg, templateRPr));
    } else if (typeof seg === 'number') {
      p.appendChild(makeCiteHyperlink(seg));
    }
  }
}

// 1. Update P50 and P51 in "1. 研究目的与意义" to cite [1]-[7]
const p50 = paragraphs.find((p) => getText(p).includes('大语言模型使“用自然语言查询数据库”成为可能'));
const p51 = paragraphs.find((p) => getText(p).includes('本体能够对领域中的概念、属性和关系进行显式、规范的语义描述'));
if (!p50 || !p51) {
  throw new Error('Could not locate P50 or P51');
}

rebuildParagraphWithSegments(p50, [
  '大语言模型使“用自然语言查询数据库”成为可能，但在真实企业业务库上仍面临诸多困难：表名和字段名多为英文缩写，与客服日常口语表达之间存在明显语义鸿沟；大量状态与类型字段采用编码取值，其业务含义仅分散在字段注释中；业务库表间关系错综复杂，却通常不声明显式外键约束，模型无法直接得知多表查询如何连接。研究表明，大语言模型在真实复杂业务数据库上的查询准确率仍明显低于人类，模式链接与隐含语义理解仍是核心瓶颈',
  1, 2,
  '。检索增强生成虽可为大模型补充外部知识、有效缓解模型幻觉',
  3, 4,
  '，但现有方法主要面向非结构化文档设计，直接用于业务库时往往混入大量无关表信息或遗漏关键关联表，导致检索到的上下文既冗余又不完整，极易引发字段幻觉与SQL执行错误。',
]);

rebuildParagraphWithSegments(p51, [
  '本体能够对领域中的概念、属性和关系进行显式、规范的语义描述',
  5,
  '。基于业务库的表结构构建领域本体，并以本体为结构化底座组织检索增强所需的表结构与关联知识，可以为大模型提供准确、精简且可追溯的业务上下文，使运营商客服能够用自然语言安全、直接地获取业务数据并核验查询依据，显著缩短工单处理时间、降低跨部门运维成本，在运营商客服及同类企业数据问答场景中具有良好的应用前景。同时，既有研究表明，引入领域本体能够显著提升大语言模型在复杂企业数据问答中的准确率',
  6,
  '，本体与大语言模型的深度融合已成为重要前沿趋势',
  7,
  '，该研究对推动检索增强生成从文档问答走向结构化数据问答具有重要的科学意义。',
]);

// 2. Remap existing hyperlinks in P53, P54, P55 in-place (0 text altered!)
const p53 = paragraphs.find((p) => getText(p).startsWith('在本体构建方面，'));
const p54 = paragraphs.find((p) => getText(p).startsWith('在Text-to-SQL方面，'));
const p55 = paragraphs.find((p) => getText(p).startsWith('在检索增强生成方面，'));
const p56 = paragraphs.find((p) => getText(p).startsWith('Allemang等的研究表明'));
if (!p53 || !p54 || !p55 || !p56) {
  throw new Error('Could not locate P53-P56');
}

for (const p of [p53, p54, p55]) {
  const hls = Array.from(p.getElementsByTagNameNS(W_NS, 'hyperlink'));
  for (const hl of hls) {
    const oldAnchor = hl.getAttributeNS(W_NS, 'anchor') || hl.getAttribute('w:anchor');
    const m = /^ref_(\d+)$/.exec(oldAnchor || '');
    if (!m) continue;
    const oldNum = Number(m[1]);
    const newNum = OLD_TO_NEW[oldNum];
    if (!newNum) throw new Error(`Missing mapping for ref_${oldNum}`);
    hl.setAttributeNS(W_NS, 'w:anchor', `ref_${newNum}`);
    hl.setAttributeNS(W_NS, 'w:tooltip', `跳转到参考文献 [${newNum}]`);
    const tNodes = Array.from(hl.getElementsByTagNameNS(W_NS, 't'));
    if (tNodes.length > 0) {
      tNodes[0].textContent = `[${newNum}]`;
      for (let i = 1; i < tNodes.length; i++) {
        tNodes[i].textContent = '';
      }
    }
  }
}

// 3. Smoothly refine P56 opening so it deepens rather than repeats P51, with updated [6][7][22][23]
rebuildParagraphWithSegments(p56, [
  '在本体与大语言模型及智能体融合方面，Allemang等进一步量化验证了在企业SQL数据库上引入领域本体语义层的效果，将复杂数据问答准确率从约16%提升至约54%',
  6,
  '；Neuhaus则从语义约束与规范化知识表达的角度系统阐述了二者互补融合的发展方向',
  7,
  '。与此同时，以ReAct为代表的推理与行动协同范式推动了基于大语言模型的自主智能体发展',
  22, 23,
  '，使模型能够结合外部工具完成复杂业务任务。然而，面向业务表结构、服务于检索增强的本体构建方法，能够充分利用本体知识的检索增强方法，以及面向运营商客服的端到端智能体仍有待研究。',
]);

// 4. Reorder the 23 reference list paragraphs (P58..P80) according to OLD_TO_NEW
const refHeaderIdx = paragraphs.findIndex((p) => getText(p).trim().startsWith('主要参考文献'));
if (refHeaderIdx === -1) {
  throw new Error('Could not find 主要参考文献 heading');
}

const refParas = [];
for (let i = refHeaderIdx + 1; i < paragraphs.length; i++) {
  const txt = getText(paragraphs[i]).trim();
  const m = /^\[(\d+)\]\s*(.*)$/.exec(txt);
  if (m) {
    refParas.push({ p: paragraphs[i], oldNum: Number(m[1]), body: m[2] });
  } else if (refParas.length > 0) {
    break;
  }
}

if (refParas.length !== 23) {
  throw new Error(`Expected 23 reference paragraphs, found ${refParas.length}`);
}

// Map newNum (1..23) -> original body text
const bodyByNewNum = {};
for (const entry of refParas) {
  const newNum = OLD_TO_NEW[entry.oldNum];
  if (!newNum) throw new Error(`Missing ref mapping for old [${entry.oldNum}]`);
  bodyByNewNum[newNum] = entry.body;
}

// Update each reference paragraph slot in-place (preserving exact pPr, bookmark id, rPr, and fonts)
for (let idx = 0; idx < 23; idx++) {
  const newNum = idx + 1;
  const p = refParas[idx].p;
  const bmStart = p.getElementsByTagNameNS(W_NS, 'bookmarkStart')[0];
  if (bmStart) {
    bmStart.setAttributeNS(W_NS, 'w:name', `ref_${newNum}`);
  }
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  if (runs.length < 2) {
    throw new Error(`Reference slot ${newNum} has unexpected run count: ${runs.length}`);
  }
  const t0 = runs[0].getElementsByTagNameNS(W_NS, 't')[0];
  t0.textContent = `[${newNum}]`;
  const t1 = runs[1].getElementsByTagNameNS(W_NS, 't')[0];
  t1.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  t1.textContent = ` ${bodyByNewNum[newNum]}`;
  for (let j = 2; j < runs.length; j++) {
    if (runs[j].parentNode === p) {
      p.removeChild(runs[j]);
    }
  }
}

console.log('Successfully redistributed references [1]-[7] into Section 1.1 and renumbered all 23 references & links.');
await save('outputs/开题报告-第三稿.docx', file);
