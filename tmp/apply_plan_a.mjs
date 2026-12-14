import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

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

const replacements = [
  {
    match: '本文从三个方面进行两层结构收敛与语义增强',
    text: '在此基础上，围绕下游检索与SQL生成需求，本文从两个方面对初始本体进行语义增强与结构完善。一是中文语义与编码取值补充，为表和字段补充中文名称与业务说明；对于采用编码取值的字段，将源DDL注释中的取值含义结构化写入字段说明，例如短信记录表的发送状态中1200表示发送失败，使“发送失败”等业务说法能够直接对应到具体的字段和过滤条件。二是外键补全与审核，针对业务库缺乏显式外键约束、模型推断易遗漏关联的问题，建立可追溯的外键人工审核与补充机制，使本体中的表间关联完整准确，同时保证本体维持紧凑、与物理表一一对应的表和字段两层结构。',
  },
  {
    match: '本体构建流程如图2所示，分为三步。',
    text: '本体构建流程如图2所示，分为三步。一是初始本体生成：解析业务库DDL中的表结构、主键及字段注释，先按规则映射建立保底结构以确保全部字段不遗漏，再按表间依赖关系对表排序，逐表生成初始OWL片段，使表对应类、普通字段对应数据属性、外键对应对象属性，保证每个类与真实物理表一一对应，并为每个元素附加来源标注以支持溯源。二是中文语义与编码取值补充：结合运营商客服领域语境为缺失中文名的表和字段补充中文名称与业务说明，同时与源DDL注释逐列比对以完整提取编码取值含义，形成可人工审阅的语义增强清单。三是外键补全与校验：输出候选外键清单与表和字段覆盖报告，人工审核模型推断的外键并手动补充未显式声明的对象属性，最后开展覆盖率与一致性校验，确保表间关联完整准确。',
  },
  {
    match: '通过两层结构收敛设计紧凑的表和字段两层本体结构',
    text: '本文针对运营商客服业务场景关系型库关系错综复杂，表与表之间联系弱等特点，提出了一套基于数据表结构的本体构建方法。该方法面向SQL检索需求构建紧凑的表和字段两层本体结构，使每个类与真实物理表一一对应，同时为表和字段补充中文名称、业务说明及编码取值含义，并建立外键人工补全与审核流程，把分散在注释和人员经验中的隐含语义完整、准确地表达为本体，使本体质量可控、修改可追溯，为后续的检索增强提供可靠的知识基础。',
  },
];

for (const item of replacements) {
  const hits = paragraphs.filter((p) => getText(p).includes(item.match));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph matching "${item.match}", found ${hits.length}`);
  }
  replaceParagraphText(hits[0], item.text);
  console.log(`Updated paragraph matching: ${item.match}`);
}

// Replace embedded Figure 2 image (currently rId8 -> word/media/image2.png)
const rels = file.relationships(file.mainPart);
const fig2Rel = rels.find((r) => r.target === 'word/media/image2.png');
if (!fig2Rel) {
  throw new Error('Could not find relationship for word/media/image2.png');
}

const pngBytes = readFileSync('tmp/new_fig2.png');
const newImgPath = file.nextFreePath('word/media/image1.png');
file.addPart(newImgPath, pngBytes, 'image/png');
const newRelId = file.addRelationship(file.mainPart, 'image', newImgPath);

const imagedataNodes = Array.from(doc.getElementsByTagName('*')).filter(
  (el) => el.localName === 'imagedata' && el.getAttributeNS(R_NS, 'id') === fig2Rel.id,
);
if (imagedataNodes.length !== 1) {
  throw new Error(`Expected 1 imagedata node for ${fig2Rel.id}, found ${imagedataNodes.length}`);
}
imagedataNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
file.removeRelationship(file.mainPart, fig2Rel.id);
file.removePart('word/media/image2.png');
console.log(`Replaced word/media/image2.png (${fig2Rel.id}) -> ${newImgPath} (${newRelId})`);

await save('outputs/开题报告-第三稿.docx', file);
