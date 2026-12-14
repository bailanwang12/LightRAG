import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第三稿.docx';

const UPDATES = [
  {
    name: 'P52 (国内外研究现状 - 本体构建)',
    matchPrefix: '在本体构建方面，传统方法依赖领域专家人工完成',
    hasCitations: true,
    newText:
      '在本体构建方面，传统方法依赖领域专家人工完成[1]，成本高且难以复用。随着大语言模型的发展，LLMs4OL探索了利用大模型从文本中开展术语分类、层级构建与关系抽取等本体学习任务[2]，OLLM进一步提出端到端的大模型本体构建方法，能够直接从文本语料中生成概念层次结构[3]，但这类方法主要面向非结构化文本。针对关系数据库，W3C直接映射规定了把表和列映射为RDF的方法[4]，Ontop借助本体和映射把语义查询改写为SQL[5]，但这类方法只是对表结构的机械翻译，难以表达未声明的表间关联等业务语义。RIGOR在直接映射的基础上由大模型逐表进行语义增强，提高了本体质量，但其依赖显式外键且以生成通用规范本体为目标，未考虑无外键业务库场景以及本体如何服务于下游检索增强系统[6]。',
  },
  {
    name: '研究内容(1)第一段',
    matchPrefix: '运营商客服业务场景的关系型数据库关系错综复杂',
    hasCitations: false,
    newText:
      '运营商客服业务场景的关系型数据库关系错综复杂，但通常不声明外键约束，表与表之间的联系很弱，业务语义主要分散在字段注释和开发人员的经验中，直接映射得到的本体难以表达这些隐含的关联。针对上述问题，本文借鉴RIGOR的迭代式表结构映射思想，提出面向检索增强的“表—字段”两层本体构建方法。该方法以业务库的DDL和字段注释为输入，按表间依赖顺序逐表生成初始OWL本体：每张表对应一个类，普通字段对应数据属性，外键对应对象属性，并通过来源标注追溯到具体的表和字段。',
  },
  {
    name: '研究内容(1)第二段',
    matchPrefix: '在此基础上，本文设计“表—字段”两层本体结构',
    hasCitations: false,
    newText:
      '在此基础上，围绕下游检索与SQL生成需求，本文从三个方面进行结构规约与语义增强。一是结构规约，针对传统自动化映射易产生枚举类、记录子集类等冗余建模（如公告状态、系统帮助文档等）的问题，本文不将其单独建模为类，而是将其取值含义与筛选条件归并至对应字段说明和表卡片中，保持紧凑的“表—字段”两层结构。二是语义补充，为表和字段补充中文名称与业务说明；对于采用编码取值的字段，把注释中的取值含义一并写入字段说明，例如短信记录表的发送状态中1200表示发送失败，使“发送失败”等业务说法能够直接对应到具体的字段和过滤条件。三是外键补全与审核，针对业务库缺乏显式外键约束、模型推断易遗漏关联的问题，建立可追溯的外键人工审核与补充机制，使本体中的表间关联完整准确。',
  },
  {
    name: '研究方案(1)本体构建流程',
    matchPrefix: '本体构建流程如图2所示，分为三步。',
    hasCitations: false,
    newText:
      '本体构建流程如图2所示，分为三步。一是初始本体生成：解析DDL和字段注释，按表间依赖关系对表排序，借鉴迭代式语义增强机制逐表生成初始OWL片段，表对应类，字段对应数据属性，外键对应对象属性。二是结构规约与语义补充：为表和字段补充中文名称与业务说明，并将编码取值含义以及冗余的枚举类、记录子集类归并至字段说明和表卡片中，保持紧凑的“表—字段”两层结构。三是外键补全与校验：审核模型推断的外键，手动补充缺失的对象属性，并检查本体对全部表和字段的覆盖情况。',
  },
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

function replaceParagraph(doc, p, fullText, hasCitations) {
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

  if (!hasCitations) {
    p.appendChild(makeBodyRun(doc, fullText, false));
    return;
  }

  const regex = /\[(\d+)\]/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(fullText)) !== null) {
    if (match.index > lastIndex) {
      p.appendChild(makeBodyRun(doc, fullText.slice(lastIndex, match.index), false));
    }
    const num = Number(match[1]);
    p.appendChild(makeCitationHyperlink(doc, num));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < fullText.length) {
    p.appendChild(makeBodyRun(doc, fullText.slice(lastIndex), false));
  }
}

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);
const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

for (const u of UPDATES) {
  const matches = paragraphs.filter((p) => getParagraphText(p).trim().startsWith(u.matchPrefix));
  if (matches.length !== 1) {
    throw new Error(`Expected 1 match for "${u.name}", found ${matches.length}`);
  }
  replaceParagraph(doc, matches[0], u.newText, u.hasCitations);
  console.log(`Updated: ${u.name}`);
}

await save(DOC_PATH, file);
