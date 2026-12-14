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

const CUR_TO_NEW = {
  2: 1,   // Liu et al. NL2SQL Survey
  3: 2,   // Lewis et al. RAG
  4: 3,   // Gao et al. RAG Survey
  5: 4,   // Noy & McGuinness Ontology 101
  7: 5,   // Neuhaus Applied Ontology
  8: 6,   // LLMs4OL
  9: 7,   // OLLM
  10: 8,  // W3C Direct Mapping
  11: 9,  // Ontop
  12: 10, // RIGOR
  13: 11, // Spider
  14: 12, // DIN-SQL
  15: 13, // DAIL-SQL
  16: 14, // CHESS
  17: 15, // MAC-SQL
  1: 16,  // Li et al. BIRD
  18: 17, // GraphRAG
  19: 18, // HippoRAG
  20: 19, // LightRAG
  21: 20, // RRF
  6: 21,  // Allemang & Sequeda Ontologies to the rescue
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

const p50 = paragraphs.find((p) => getText(p).includes('大语言模型使“用自然语言查询数据库”成为可能'));
const p51 = paragraphs.find((p) => getText(p).includes('本体能够对领域中的概念、属性和关系进行显式、规范的语义描述'));
const p53 = paragraphs.find((p) => getText(p).startsWith('在本体构建方面，'));
const p54 = paragraphs.find((p) => getText(p).startsWith('在Text-to-SQL方面，'));
const p55 = paragraphs.find((p) => getText(p).startsWith('在检索增强生成方面，'));
const p56 = paragraphs.find((p) => getText(p).includes('Allemang等'));

if (!p50 || !p51 || !p53 || !p54 || !p55 || !p56) {
  throw new Error('Failed to locate one or more Section 1 paragraphs');
}

// Section 1.1: [1]-[5] (each cited once)
rebuildParagraphWithSegments(p50, [
  '大语言模型使“用自然语言查询数据库”成为可能，但在真实企业业务库上仍面临诸多困难：表名和字段名多为英文缩写，与客服日常口语表达之间存在明显语义鸿沟；大量状态与类型字段采用编码取值，其业务含义仅分散在字段注释中；业务库表间关系错综复杂，却通常不声明显式外键约束，模型无法直接得知多表查询如何连接。既有综述指出，模式链接与隐含语义理解是真实数据库问答中的核心瓶颈',
  1,
  '。检索增强生成虽可为大模型补充外部知识、有效缓解模型幻觉，已成为大模型落地的主流方式',
  2, 3,
  '，但现有方法主要面向非结构化文档设计，直接用于业务库时往往混入大量无关表信息或遗漏关键关联表，导致检索到的上下文既冗余又不完整，极易引发字段幻觉与SQL执行错误。',
]);

rebuildParagraphWithSegments(p51, [
  '本体能够对领域中的概念、属性和关系进行显式、规范的语义描述',
  4,
  '。基于业务库的表结构构建领域本体，并以本体为结构化底座组织检索增强所需的表结构与关联知识，可以为大模型提供准确、精简且可追溯的业务上下文，使运营商客服能够用自然语言安全、直接地获取业务数据并核验查询依据，显著缩短工单处理时间、降低跨部门运维成本，在运营商客服及同类企业数据问答场景中具有良好的应用前景。同时，本体在精确语义约束与领域知识规范化表达方面与大语言模型具有显著互补性，二者的深度融合已成为重要前沿趋势',
  5,
  '，该研究对推动检索增强生成从文档问答走向结构化数据问答具有重要的科学意义。',
]);

// Section 1.2: [6]-[23] (each cited once, zero duplicates!)
rebuildParagraphWithSegments(p53, [
  '在本体构建方面，传统方法依赖领域专家人工完成，成本高且难以复用。随着大语言模型的发展，LLMs4OL探索了利用大模型从文本中开展术语分类、层级构建与关系抽取等本体学习任务',
  6,
  '，OLLM进一步提出端到端的大模型本体构建方法，能够直接从文本语料中生成概念层次结构',
  7,
  '，但这类方法主要面向非结构化文本。针对关系数据库，W3C直接映射规定了把表和列映射为RDF的方法',
  8,
  '，Ontop借助本体和映射把语义查询改写为SQL',
  9,
  '，但这类方法只是对表结构的机械翻译，难以表达未声明的表间关联等业务语义。RIGOR在直接映射的基础上由大模型逐表进行语义增强，提高了本体质量，但其依赖显式外键且以生成通用规范本体为目标，未考虑无外键业务库场景以及本体如何服务于下游检索增强智能体',
  10,
  '。',
]);

rebuildParagraphWithSegments(p54, [
  '在Text-to-SQL方面，Spider推动了跨领域研究',
  11,
  '，DIN-SQL、DAIL-SQL和CHESS分别通过任务分解、示例选择和模式筛选提升了准确率',
  12, 13, 14,
  '，MAC-SQL进一步提出由选择器、分解器和修正器协同工作的多智能体框架以应对复杂查询',
  15,
  '。BIRD表明在真实业务数据库上大模型的准确率仍明显低于人类，模式链接是其中的核心问题',
  16,
  '。然而，这类方法大多依赖完备的显式外键与规范命名，面对缩写晦涩、编码密集且缺乏外键约束的运营商业务库时，仅靠提示词筛选模式仍易引入无关表噪声并遗漏多跳连接路径。',
]);

rebuildParagraphWithSegments(p55, [
  '在检索增强生成方面，近年来研究者围绕图结构索引与多路融合开展了深入探索。GraphRAG通过从文档中抽取实体和关系构建图索引，结合社区摘要支持全局语义问答',
  17,
  '；HippoRAG借鉴人类长期记忆机制，利用结构化图索引与个性化PageRank实现多跳关联检索',
  18,
  '；LightRAG提出实体级和关系级相结合的双层检索，由大模型提取低层和高层关键词分别匹配，兼顾效率和效果',
  19,
  '；在多路检索结果融合方面，倒数排名融合（Reciprocal Rank Fusion，RRF）通过排名倒数加权有效整合异构排序列表',
  20,
  '。但这些方法大多面向文档设计，对本体等结构化知识的利用程度较低，用于数据库问答时上下文冗余、时延较高，又难以保证多表查询所需的关联表都被召回。',
]);

rebuildParagraphWithSegments(p56, [
  '在本体与大语言模型及智能体融合方面，Allemang等的研究表明，在大语言模型与企业SQL数据库之间引入领域本体作为语义层，能够显式弥合业务概念与底层表结构之间的语义鸿沟，可将复杂企业数据问答的准确率从约16%提升至约54%',
  21,
  '。与此同时，以ReAct为代表的推理与行动协同范式推动了基于大语言模型的自主智能体发展',
  22, 23,
  '，使模型能够结合外部工具完成复杂业务任务。然而，面向业务表结构、服务于检索增强的本体构建方法，能够充分利用本体知识的检索增强方法，以及面向运营商客服的端到端智能体仍有待研究。',
]);

// Reorder reference list [1]..[23]
const refHeaderIdx = paragraphs.findIndex((p) => getText(p).trim().startsWith('主要参考文献'));
const refParas = [];
for (let i = refHeaderIdx + 1; i < paragraphs.length; i++) {
  const txt = getText(paragraphs[i]).trim();
  const m = /^\[(\d+)\]\s*(.*)$/.exec(txt);
  if (m) {
    refParas.push({ p: paragraphs[i], curNum: Number(m[1]), body: m[2] });
  } else if (refParas.length > 0) {
    break;
  }
}
if (refParas.length !== 23) {
  throw new Error(`Expected 23 refs, found ${refParas.length}`);
}

const bodyByNewNum = {};
for (const entry of refParas) {
  const newNum = CUR_TO_NEW[entry.curNum];
  if (!newNum) throw new Error(`Missing mapping for [${entry.curNum}]`);
  bodyByNewNum[newNum] = entry.body;
}

for (let idx = 0; idx < 23; idx++) {
  const newNum = idx + 1;
  const p = refParas[idx].p;
  const bmStart = p.getElementsByTagNameNS(W_NS, 'bookmarkStart')[0];
  if (bmStart) {
    bmStart.setAttributeNS(W_NS, 'w:name', `ref_${newNum}`);
  }
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  runs[0].getElementsByTagNameNS(W_NS, 't')[0].textContent = `[${newNum}]`;
  const t1 = runs[1].getElementsByTagNameNS(W_NS, 't')[0];
  t1.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  t1.textContent = ` ${bodyByNewNum[newNum]}`;
  for (let j = 2; j < runs.length; j++) {
    if (runs[j].parentNode === p) p.removeChild(runs[j]);
  }
}

console.log('Removed all duplicate citations: [1]-[5] in Section 1.1, [6]-[23] in Section 1.2.');
await save('outputs/开题报告-第三稿.docx', file);
