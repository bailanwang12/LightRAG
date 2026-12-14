import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第三稿.docx';

const NEW_REVIEW_TEXTS = [
  '在本体构建方面，传统方法依赖领域专家人工完成[1]，成本高且难以复用。随着大语言模型的发展，LLMs4OL探索了利用大模型从文本中开展术语分类、层级构建与关系抽取等本体学习任务[2]，OLLM进一步提出端到端的大模型本体构建方法，能够直接从文本语料中生成概念层次结构[3]，但这类方法主要面向非结构化文本。针对关系数据库，W3C直接映射规定了把表和列映射为RDF的方法[4]，Ontop借助本体和映射把语义查询改写为SQL[5]，但这类方法只是对表结构的机械翻译，难以表达未声明的表间关联等业务语义。RIGOR在直接映射的基础上由大模型逐表进行语义增强，提高了本体质量，但其目标是生成规范的本体，没有考虑本体如何被检索增强系统使用[6]。',
  '在Text-to-SQL方面，Spider推动了跨领域研究[7]，DIN-SQL、DAIL-SQL和CHESS分别通过任务分解、示例选择和模式筛选提升了准确率[8][9][10]，MAC-SQL进一步提出由选择器、分解器和修正器协同工作的多智能体框架以应对复杂查询[11]。BIRD表明在真实业务数据库上大模型的准确率仍明显低于人类，模式链接是其中的核心问题[12][13]。',
  '在检索增强生成方面，检索外部知识可以缓解大模型的幻觉问题[14]，已成为大模型落地的主流方式[15]。GraphRAG通过从文档中抽取实体和关系构建图索引，结合社区摘要支持全局语义问答[16]；HippoRAG借鉴人类长期记忆机制，利用结构化图索引与个性化PageRank实现多跳关联检索[17]；LightRAG提出实体级和关系级相结合的双层检索，由大模型提取低层和高层关键词分别匹配，兼顾效率和效果[18]；在多路检索结果融合方面，倒数排名融合（Reciprocal Rank Fusion，RRF）通过排名倒数加权有效整合异构排序列表[19]。但这些方法大多面向文档设计，对本体等结构化知识的利用程度较低，用于数据库问答时上下文冗余、时延较高，又难以保证多表查询所需的关联表都被召回。',
  'Allemang等的研究表明，在大语言模型与企业SQL数据库之间引入领域本体作为语义层，能够显式弥合业务概念与底层表结构之间的语义鸿沟，可将复杂企业数据问答的准确率从约16%提升至约54%[20]；Neuhaus进一步指出，本体在精确语义约束与领域知识规范化表达方面与大语言模型具有显著互补性，二者的深度融合已成为重要发展趋势[21]。与此同时，以ReAct为代表的推理与行动协同范式推动了基于大语言模型的自主智能体发展[22][23]，使模型能够结合外部工具完成复杂业务任务。然而，面向业务表结构、服务于检索增强的本体构建方法，能够充分利用本体知识的检索增强方法，以及面向运营商客服的端到端智能体仍有待研究。',
];

const REFERENCES = [
  "Noy N F, McGuinness D L. Ontology development 101: A guide to creating your first ontology[R]. Stanford Knowledge Systems Laboratory Technical Report KSL-01-05, 2001.",
  "Babaei Giglou H, D'Souza J, Auer S. LLMs4OL: Large language models for ontology learning[C]//The Semantic Web – ISWC 2023. Cham: Springer, 2023: 408-427.",
  "Lo A, Jiang A Q, Li W, et al. End-to-end ontology learning with large language models[C]//Advances in Neural Information Processing Systems 37 (NeurIPS). 2024.",
  "Arenas M, Bertails A, Prud'hommeaux E, et al. A direct mapping of relational data to RDF[S]. W3C Recommendation, 2012.",
  "Calvanese D, Cogrel B, Komla-Ebri S, et al. Ontop: Answering SPARQL queries over relational databases[J]. Semantic Web, 2017, 8(3): 471-487.",
  "Fathallah N, Nayyeri A, Yogi A, et al. Retrieval-augmented generation of ontologies from relational databases[J]. arXiv preprint arXiv:2506.01232, 2025.",
  "Yu T, Zhang R, Yang K, et al. Spider: A large-scale human-labeled dataset for complex and cross-domain semantic parsing and text-to-SQL task[C]//Proceedings of EMNLP. 2018: 3911-3921.",
  "Pourreza M, Rafiei D. DIN-SQL: Decomposed in-context learning of text-to-SQL with self-correction[C]//Advances in Neural Information Processing Systems 36 (NeurIPS). 2023.",
  "Gao D, Wang H, Li Y, et al. Text-to-SQL empowered by large language models: A benchmark evaluation[J]. Proceedings of the VLDB Endowment, 2024, 17(5): 1132-1145.",
  "Talaei S, Pourreza M, Chang Y C, et al. CHESS: Contextual harnessing for efficient SQL synthesis[J]. arXiv preprint arXiv:2405.16755, 2024.",
  "Wang B, Ren C, Yang J, et al. MAC-SQL: A multi-agent collaborative framework for text-to-SQL[C]//Proceedings of the 31st International Conference on Computational Linguistics (COLING). 2025: 540-557.",
  "Li J, Hui B, Qu G, et al. Can LLM already serve as a database interface? A big bench for large-scale database grounded text-to-SQLs[C]//Advances in Neural Information Processing Systems 36 (NeurIPS). 2023.",
  "Liu X, Shen S, Li B, et al. A survey of NL2SQL with large language models: Where are we, and where are we going?[J]. arXiv preprint arXiv:2408.05109, 2024.",
  "Lewis P, Perez E, Piktus A, et al. Retrieval-augmented generation for knowledge-intensive NLP tasks[C]//Advances in Neural Information Processing Systems 33 (NeurIPS). 2020: 9459-9474.",
  "Gao Y, Xiong Y, Gao X, et al. Retrieval-augmented generation for large language models: A survey[J]. arXiv preprint arXiv:2312.10997, 2023.",
  "Edge D, Trinh H, Cheng N, et al. From local to global: A graph RAG approach to query-focused summarization[J]. arXiv preprint arXiv:2404.16130, 2024.",
  "Gutiérrez B J, Shu Y, Gu Y, et al. HippoRAG: Neurobiologically inspired long-term memory for large language models[C]//Advances in Neural Information Processing Systems 37 (NeurIPS). 2024.",
  "Guo Z, Xia L, Yu Y, et al. LightRAG: Simple and fast retrieval-augmented generation[J]. arXiv preprint arXiv:2410.05779, 2024.",
  "Cormack G V, Clarke C L A, Buettcher S. Reciprocal rank fusion outperforms Condorcet and individual rank learning methods[C]//Proceedings of the 32nd International ACM SIGIR Conference on Research and Development in Information Retrieval (SIGIR). 2009: 758-759.",
  "Allemang D, Sequeda J. Increasing the LLM accuracy for question answering: Ontologies to the rescue![J]. arXiv preprint arXiv:2405.11706, 2024.",
  "Neuhaus F. Ontologies in the era of large language models – a perspective[J]. Applied Ontology, 2023, 18(4): 399-407.",
  "Yao S, Zhao J, Yu D, et al. ReAct: Synergizing reasoning and acting in language models[C]//International Conference on Learning Representations (ICLR). 2023.",
  "Wang L, Ma C, Feng X, et al. A survey on large language model based autonomous agents[J]. Frontiers of Computer Science, 2024, 18(6): 186345.",
];

function getParagraphText(p) {
  const texts = p.getElementsByTagNameNS(W_NS, 't');
  let out = '';
  for (let i = 0; i < texts.length; i++) {
    out += texts[i].textContent || '';
  }
  return out;
}

function makeEl(doc, localName, attrs = {}) {
  const el = doc.createElementNS(W_NS, `w:${localName}`);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'xml:space') {
      el.setAttributeNS(XML_NS, 'xml:space', v);
    } else {
      el.setAttributeNS(W_NS, `w:${k}`, v);
    }
  }
  return el;
}

function makeBodyRun(doc, text, isSuperscript = false) {
  const r = makeEl(doc, 'r');
  const rPr = makeEl(doc, 'rPr');
  rPr.appendChild(makeEl(doc, 'rFonts', { ascii: 'Times New Roman', hAnsi: 'Times New Roman' }));
  if (isSuperscript) {
    rPr.appendChild(makeEl(doc, 'color', { val: '000000' }));
  }
  rPr.appendChild(makeEl(doc, 'sz', { val: '24' }));
  if (isSuperscript) {
    rPr.appendChild(makeEl(doc, 'u', { val: 'none' }));
    rPr.appendChild(makeEl(doc, 'vertAlign', { val: 'superscript' }));
  }
  r.appendChild(rPr);
  const t = makeEl(doc, 't', /^\s|\s$/.test(text) ? { 'xml:space': 'preserve' } : {});
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function makeCitationHyperlink(doc, num) {
  const link = makeEl(doc, 'hyperlink', {
    anchor: `ref_${num}`,
    tooltip: `跳转到参考文献 [${num}]`,
  });
  link.appendChild(makeBodyRun(doc, `[${num}]`, true));
  return link;
}

function replaceBodyParagraphWithCitations(doc, p, fullText) {
  const toRemove = [];
  for (let i = 0; i < p.childNodes.length; i++) {
    const node = p.childNodes[i];
    if (!(node.nodeType === 1 && node.localName === 'pPr')) {
      toRemove.push(node);
    }
  }
  for (const node of toRemove) {
    p.removeChild(node);
  }

  const regex = /\[(\d+)\]/g;
  let lastIndex = 0;
  let match;
  const cited = [];
  while ((match = regex.exec(fullText)) !== null) {
    if (match.index > lastIndex) {
      p.appendChild(makeBodyRun(doc, fullText.slice(lastIndex, match.index), false));
    }
    const num = Number(match[1]);
    cited.push(num);
    p.appendChild(makeCitationHyperlink(doc, num));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < fullText.length) {
    p.appendChild(makeBodyRun(doc, fullText.slice(lastIndex), false));
  }
  return cited;
}

function makeRefParagraph(doc, num, bodyText, bookmarkId) {
  const p = makeEl(doc, 'p');
  const pPr = makeEl(doc, 'pPr');
  pPr.appendChild(makeEl(doc, 'spacing', { line: '300', lineRule: 'auto' }));
  p.appendChild(pPr);

  p.appendChild(makeEl(doc, 'bookmarkStart', { id: String(bookmarkId), name: `ref_${num}` }));

  const rNum = makeEl(doc, 'r');
  const rPrNum = makeEl(doc, 'rPr');
  rPrNum.appendChild(makeEl(doc, 'rFonts', { ascii: 'Times New Roman', hAnsi: 'Times New Roman' }));
  rNum.appendChild(rPrNum);
  const tNum = makeEl(doc, 't');
  tNum.textContent = `[${num}]`;
  rNum.appendChild(tNum);
  p.appendChild(rNum);

  p.appendChild(makeEl(doc, 'bookmarkEnd', { id: String(bookmarkId) }));

  const rText = makeEl(doc, 'r');
  const rPrText = makeEl(doc, 'rPr');
  rPrText.appendChild(makeEl(doc, 'rFonts', { ascii: 'Times New Roman', hAnsi: 'Times New Roman' }));
  rText.appendChild(rPrText);
  const tText = makeEl(doc, 't', { 'xml:space': 'preserve' });
  tText.textContent = ` ${bodyText}`;
  rText.appendChild(tText);
  p.appendChild(rText);

  return p;
}

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);
const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

const sectionHeadingP = paragraphs.find((p) => getParagraphText(p).trim() === '2. 国内外研究现状和发展趋势');
const refHeadingP = paragraphs.find((p) => getParagraphText(p).trim() === '主要参考文献：');
if (!sectionHeadingP || !refHeadingP) {
  throw new Error('Could not locate literature review or references headings');
}

const parentCell = sectionHeadingP.parentNode;
const cellPs = Array.from(parentCell.childNodes).filter(
  (n) => n.nodeType === 1 && n.localName === 'p'
);
const secIdx = cellPs.indexOf(sectionHeadingP);
const refIdx = cellPs.indexOf(refHeadingP);
const reviewPs = cellPs.slice(secIdx + 1, refIdx);
if (reviewPs.length !== NEW_REVIEW_TEXTS.length) {
  throw new Error(`Expected ${NEW_REVIEW_TEXTS.length} review paragraphs, found ${reviewPs.length}`);
}

const allCited = [];
for (let i = 0; i < reviewPs.length; i++) {
  const cited = replaceBodyParagraphWithCitations(doc, reviewPs[i], NEW_REVIEW_TEXTS[i]);
  allCited.push(...cited);
}
if (allCited.length !== REFERENCES.length || allCited.some((n, idx) => n !== idx + 1)) {
  throw new Error(`Citation sequence mismatch: ${allCited.join(', ')}`);
}

const oldRefPs = [];
for (let i = refIdx + 1; i < cellPs.length; i++) {
  const txt = getParagraphText(cellPs[i]).trim();
  if (/^\[\d+\]/.test(txt)) {
    oldRefPs.push(cellPs[i]);
  } else {
    break;
  }
}

let maxOtherBookmarkId = 0;
for (const bm of Array.from(doc.getElementsByTagNameNS(W_NS, 'bookmarkStart'))) {
  const name = bm.getAttributeNS(W_NS, 'name') || bm.getAttribute('w:name') || '';
  if (name.startsWith('ref_')) continue;
  const val = Number(bm.getAttributeNS(W_NS, 'id') || bm.getAttribute('w:id') || 0);
  if (!Number.isNaN(val) && val > maxOtherBookmarkId) {
    maxOtherBookmarkId = val;
  }
}
const startBookmarkId = Math.max(maxOtherBookmarkId + 1, 100);

const insertAnchor = oldRefPs[0];
for (let i = 0; i < REFERENCES.length; i++) {
  parentCell.insertBefore(makeRefParagraph(doc, i + 1, REFERENCES[i], startBookmarkId + i), insertAnchor);
}
for (const oldP of oldRefPs) {
  parentCell.removeChild(oldP);
}

console.log(`Updated review paragraphs and ${REFERENCES.length} bookmarked references.`);
await save(DOC_PATH, file);
