import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const file = await openOfficeFile('outputs/开题报告-第三稿.docx');
const doc = file.editXml(file.mainPart);

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('')
    .trim();
}

// Locate "2. 实验方法与可行性分析" and the section's body paragraphs before the trailing blank spacer
const headingIdx = paragraphs.findIndex((p) => getText(p) === '2. 实验方法与可行性分析');
if (headingIdx === -1) {
  throw new Error('Could not find heading "2. 实验方法与可行性分析"');
}

const headingP = paragraphs[headingIdx];
const parent = headingP.parentNode;

// Collect existing content paragraphs between heading and first empty paragraph after P144
const toRemove = [];
let cursor = headingP.nextSibling;
while (cursor) {
  if (cursor.nodeType === 1 && cursor.localName === 'p') {
    const txt = getText(cursor);
    if (txt === '') {
      break;
    }
    toRemove.push(cursor);
  }
  cursor = cursor.nextSibling;
}

if (toRemove.length === 0) {
  throw new Error('No body paragraphs found under "2. 实验方法与可行性分析"');
}

// Clone formatting template (pPr and rPr) from the first body paragraph
const templateP = toRemove[0];
const templatePPr = templateP.getElementsByTagNameNS(W_NS, 'pPr')[0];
const templateRun = templateP.getElementsByTagNameNS(W_NS, 'r')[0];
const templateRPr = templateRun ? templateRun.getElementsByTagNameNS(W_NS, 'rPr')[0] : null;

const newParagraphTexts = [
  '运营商客服业务系统涉及大量客户信息、物联网卡状态及计费记录，且实验在后续性能对比中需要进行高频、可重复的查询验证。若直接在生产数据库上开展测试，不仅存在数据安全与合规风险，也不便于统一控制变量和复现结果。因此，本文计划基于运营商物联网连接管理平台的真实业务库DDL，在本地搭建独立的MySQL 8.0仿真测试库，结合业务规则生成脱敏或模拟业务数据作为查询环境；同时梳理运营商客服日常高频工单与典型业务问法，构建覆盖单表查询、多表关联、多跳查询、口语化表达、条件歧义及无法回答六类场景的客服问答测试集（不少于200题），并人工标注对应的目标数据表与标准SQL，作为统一的评测数据基准。',
  '本文的主要实验步骤如下：',
  '1）基于常规数据库表结构提示与通用向量检索技术，搭建基础的客服数据库问答原型系统，实现自然语言解析、SQL生成与只读查询执行等基本功能，作为对照基线。',
  '2）围绕本文提出的表和字段两层本体构建、基于本体的多层次检索增强优化（实体投票选表、外键路径桥接与精简表卡片构建）以及安全可控的客服智能体架构三个核心研究内容，对基础系统进行优化与工程实现，完成面向运营商客服场景的新型智能体系统。',
  '3）采用控制变量法，以选表召回率与精确率、SQL执行准确率、上下文token消耗量及端到端响应时延为核心评测指标，开展消融实验与对比实验：一方面逐项验证语义与码值补充、外键人工补全、实体投票选表及桥接表补全等模块对系统性能的提升作用；另一方面将完整系统与全量表结构提示、常规向量检索及通用文档型图检索等基线方案在统一测试集上进行综合对比，验证本文方法的优化效果并得出结论。',
  '4）在仿真测试环境中组织运营商客服人员分别使用本智能体与传统人工查表方式处理同一批典型工单，对比工单处理耗时、查询正确率与结果可核验性，评估系统的实际业务效用。',
  '本文面向运营商客服业务库语义晦涩、外键缺失及多表查询难等问题，通过构建与物理表一一对应的两层领域本体补齐中文业务语义、编码取值含义与隐含外键，并将图结构路径检索与向量语义相似度检索相结合，配合实体投票选表与精简表卡片输出，可在有效压缩上下文冗余的同时保证多表关联的完整召回，提升SQL生成的准确率与响应效率。在工程与实验条件方面，图数据库、向量数据库及大语言模型推理接口均为成熟稳定的技术组件，真实业务库DDL与初始本体基础已具备，且核心检索与SQL生成链路已在原型环境中初步跑通，前期验证中单次查询上下文长度由约2.9万token降至约3.7千token，典型查询均可生成正确SQL；同时，实验环节采用本地仿真测试库与标注测试集相结合的方式，安全可控且便于重复对比测试，能够有效验证理论与方法的有效性。因此，本文方案的实现具有一定的可行性。',
];

const anchor = cursor; // First empty paragraph after the section (or null)
for (const p of toRemove) {
  parent.removeChild(p);
}

for (const text of newParagraphTexts) {
  const newP = doc.createElementNS(W_NS, 'w:p');
  if (templatePPr) {
    newP.appendChild(templatePPr.cloneNode(true));
  }
  const newR = doc.createElementNS(W_NS, 'w:r');
  if (templateRPr) {
    newR.appendChild(templateRPr.cloneNode(true));
  }
  const newT = doc.createElementNS(W_NS, 'w:t');
  newT.textContent = text;
  newR.appendChild(newT);
  newP.appendChild(newR);
  parent.insertBefore(newP, anchor);
}

console.log(`Replaced ${toRemove.length} paragraphs with ${newParagraphTexts.length} paragraphs under "2. 实验方法与可行性分析"`);

await save('outputs/开题报告-第三稿.docx', file);
