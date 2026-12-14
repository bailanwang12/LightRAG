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

function replaceParagraphText(p, newText) {
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  if (runs.length === 0) {
    throw new Error('Target paragraph has no runs');
  }
  const firstRPr = runs[0].getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;

  for (const r of runs) {
    if (r.parentNode === p) {
      p.removeChild(r);
    }
  }

  const newRun = doc.createElementNS(W_NS, 'w:r');
  if (rPrClone) {
    newRun.appendChild(rPrClone);
  }
  const newT = doc.createElementNS(W_NS, 'w:t');
  newT.textContent = newText;
  newRun.appendChild(newT);
  p.appendChild(newRun);
}

const fullReplacements = [
  {
    match: '随着物联网业务的快速发展，运营商的物联网连接管理平台承载着海量物联网卡',
    text: '随着5G与物联网业务的规模化发展，运营商的物联网连接管理平台承载着海量物联网卡、企业客户账号、套餐、流量池和短信等核心业务数据。运营商客服在处理停复机排查、套餐核对、短信异常等咨询和故障工单时，经常需要跨多张业务表联合查询数据。目前这类需求通常要转交开发或运维人员人工编写SQL查库，不仅流转环节多、处理周期长，而且高度依赖个人对库表结构的经验积累，既占用大量研发运维人力，也成为制约运营商客服效率与服务质量提升的关键瓶颈。',
  },
  {
    match: '大语言模型使“用自然语言查询数据库”成为可能',
    text: '大语言模型使“用自然语言查询数据库”成为可能，但在真实企业业务库上仍面临诸多困难：表名和字段名多为英文缩写，与客服日常口语表达之间存在明显语义鸿沟；大量状态与类型字段采用编码取值，其业务含义仅分散在字段注释中；业务库表间关系错综复杂，却通常不声明显式外键约束，模型无法直接得知多表查询如何连接。检索增强生成虽可为大模型补充外部知识，但现有方法主要面向非结构化文档设计，直接用于业务库时往往混入大量无关表信息或遗漏关键关联表，导致检索到的上下文既冗余又不完整，极易引发字段幻觉与SQL执行错误。',
  },
  {
    match: '本体能够对领域中的概念、属性和关系进行显式、规范的描述。',
    text: '本体能够对领域中的概念、属性和关系进行显式、规范的语义描述。基于业务库的表结构构建领域本体，并以本体为结构化底座组织检索增强所需的表结构与关联知识，可以为大模型提供准确、精简且可追溯的业务上下文，使运营商客服能够用自然语言安全、直接地获取业务数据并核验查询依据，显著缩短工单处理时间、降低跨部门运维成本，在运营商客服及同类企业数据问答场景中具有良好的应用前景。同时，该研究顺应大语言模型与结构化领域知识深度融合的前沿趋势，对推动检索增强生成从文档问答走向结构化数据问答具有重要的科学意义。',
  },
];

let totalDelta = 0;
for (const item of fullReplacements) {
  const hits = paragraphs.filter((p) => getText(p).includes(item.match));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 match for "${item.match}", found ${hits.length}`);
  }
  const beforeLen = getText(hits[0]).length;
  replaceParagraphText(hits[0], item.text);
  const delta = item.text.length - beforeLen;
  totalDelta += delta;
  console.log(`Updated "${item.match.slice(0, 16)}...": ${beforeLen} -> ${item.text.length} (+${delta})`);
}

// Append concluding sentence to P54 (Text-to-SQL) while keeping all w:hyperlink citation nodes untouched
const p54Hits = paragraphs.filter((p) => getText(p).startsWith('在Text-to-SQL方面，'));
if (p54Hits.length !== 1) {
  throw new Error(`Expected 1 P54 match, found ${p54Hits.length}`);
}
const p54 = p54Hits[0];
const appendText = '然而，这类方法大多依赖完备的显式外键与规范命名，面对缩写晦涩、编码密集且缺乏外键约束的运营商业务库时，仅靠提示词筛选模式仍易引入无关表噪声并遗漏多跳连接路径。';
const directRuns = Array.from(p54.childNodes).filter(
  (n) => n.nodeType === 1 && n.localName === 'r',
);
const rPrTemplate = directRuns[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
const appendRun = doc.createElementNS(W_NS, 'w:r');
if (rPrTemplate) {
  appendRun.appendChild(rPrTemplate.cloneNode(true));
}
const appendT = doc.createElementNS(W_NS, 'w:t');
appendT.textContent = appendText;
appendRun.appendChild(appendT);
p54.appendChild(appendRun);

totalDelta += appendText.length;
console.log(`Appended to Text-to-SQL paragraph: +${appendText.length} chars`);
console.log(`Total Section 1 expansion: +${totalDelta} chars`);

await save('outputs/开题报告-第三稿.docx', file);
