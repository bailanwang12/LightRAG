import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第七稿.docx';
const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function findUniqueParagraph(needle) {
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  return hits[0];
}

function replacePlainParagraph(p, newText) {
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) throw new Error('Has hyperlinks');
  if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) throw new Error('Has oMath');
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
  for (const r of runs) {
    if (r.parentNode === p) p.removeChild(r);
  }
  const newR = doc.createElementNS(W_NS, 'w:r');
  if (rPrClone) newR.appendChild(rPrClone);
  const newT = doc.createElementNS(W_NS, 'w:t');
  if (/^\s|\s$/.test(newText)) newT.setAttributeNS(XML_NS, 'xml:space', 'preserve');
  newT.textContent = newText;
  newR.appendChild(newT);
  p.appendChild(newR);
}

// 1. Replace embedded 图2 image with user-modified 图2 (3328 x 1728)
{
  const capP = findUniqueParagraph('图2 基于SQL表结构的本体构建方案');
  let prev = capP.previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
  const vmlNodes = Array.from(prev.getElementsByTagName('*')).filter((el) => el.localName === 'imagedata');
  if (vmlNodes.length !== 1) throw new Error(`Expected 1 imagedata before 图2 caption, found ${vmlNodes.length}`);
  const oldRelId = vmlNodes[0].getAttributeNS(R_NS, 'id');
  const rels = file.relationships(file.mainPart);
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve rel ${oldRelId}`);

  const pngBytes = readFileSync('tmp/v7_fig2_user.png');
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  vmlNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
  file.removeRelationship(file.mainPart, oldRel.id);
  file.removePart(oldRel.target);
  console.log(`[fig2] Replaced ${oldRel.target} -> ${newPath}`);
}

// 2. Sync P126 (三、1.（1）图2三步概述)
{
  const p126 = findUniqueParagraph('一是隐含外键发现与审核：解析业务库DDL、字段注释及数据库脱敏统计信息');
  replacePlainParagraph(
    p126,
    '一是隐含外键发现：解析业务库SQL表结构和字段注释，生成候选关联字段集合，并结合数据库脱敏统计信息开展语义引导的条件包含依赖检测，发掘表间隐含关联与生效条件并经审核确认，恢复缺失的表间依赖关系。二是迭代式初始本体生成：基于恢复的表间依赖关系构建表间依赖图，按表间依赖关系对表排序（若存在循环依赖则采用强连通分量合并消除环路），进而逐表迭代生成初始OWL本体片段，先以规则映射保底确保全部字段不遗漏，使表对应类、普通字段对应数据属性、外键对应对象属性，保证每个类与真实物理表一一对应并附加来源标注以支持溯源。三是语义增强与本体校验：结合运营商客服领域语境为表和字段补充中文名称与业务说明，与源DDL注释逐列比对提取编码取值含义，并将外键的过滤或分支条件约束规范化表达并写入本体对象属性，最后开展表和字段覆盖率与逻辑一致性校验，输出结构清晰、语义完整的运营商客服业务本体。',
  );
  console.log('[P126] Synced Section 3.1(1) three-step summary with user-modified 图2');
}

// 3. Sync stage ① naming & sorting phrasing in P90, P93, P161 for consistency
{
  const p90 = findUniqueParagraph('先通过语义引导的隐含外键发现与审核恢复缺失的表间依赖及关联条件');
  replacePlainParagraph(
    p90,
    getText(p90).replace('语义引导的隐含外键发现与审核', '语义引导的隐含外键发现'),
  );

  const p93 = findUniqueParagraph('一是语义引导的隐含外键发现与审核，针对业务库广泛存在的普通引用');
  replacePlainParagraph(
    p93,
    getText(p93)
      .replace('一是语义引导的隐含外键发现与审核，', '一是语义引导的隐含外键发现，')
      .replace(
        '利用恢复后的依赖关系构建表间依赖图，对可能存在的循环依赖采用强连通分量合并消除环路以确定拓扑处理顺序，',
        '利用恢复后的依赖关系构建表间依赖图并按表间依赖关系排序（对可能存在的循环依赖采用强连通分量合并消除环路），',
      ),
  );

  const p161 = findUniqueParagraph('提出语义引导的隐含外键发现与审核方法，融合命名与注释规则匹配');
  replacePlainParagraph(
    p161,
    getText(p161).replace('语义引导的隐含外键发现与审核方法', '语义引导的隐含外键发现方法'),
  );
  console.log('[P90/P93/P161] Synced stage ① naming and sorting phrasing');
}

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
