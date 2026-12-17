import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const INPUT_DOC = 'outputs/开题报告-第六稿.docx';
const OUTPUT_DOC = 'outputs/开题报告-第七稿.docx';

const file = await openOfficeFile(INPUT_DOC);
const doc = file.editXml(file.mainPart);

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

function makeEl(ns, qname, attrs = {}) {
  const el = doc.createElementNS(ns, qname);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'xml:space') el.setAttributeNS(XML_NS, 'xml:space', v);
    else if (k.startsWith('w:')) el.setAttributeNS(W_NS, k, v);
    else if (k.startsWith('r:')) el.setAttributeNS(R_NS, k, v);
    else el.setAttribute(k, v);
  }
  return el;
}

function makeRunFromTemplate(templateRun, text) {
  const firstRPr = templateRun?.getElementsByTagNameNS(W_NS, 'rPr')[0];
  const newR = makeEl(W_NS, 'w:r');
  if (firstRPr) newR.appendChild(firstRPr.cloneNode(true));
  const newT = makeEl(W_NS, 'w:t', /^\s|\s$/.test(text) ? { 'xml:space': 'preserve' } : {});
  newT.textContent = text;
  newR.appendChild(newT);
  return newR;
}

function replacePlainParagraph(p, newText) {
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) {
    throw new Error('Refusing to flatten paragraph with hyperlinks');
  }
  if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) {
    throw new Error('Refusing to flatten paragraph with math');
  }
  const runs = Array.from(p.getElementsByTagNameNS(W_NS, 'r'));
  if (runs.length === 0) throw new Error('Paragraph has no runs');
  const templateRun = runs[0];
  for (const r of runs) {
    if (r.parentNode === p) p.removeChild(r);
  }
  p.appendChild(makeRunFromTemplate(templateRun, newText));
}

function findUniqueParagraph(needle) {
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  return hits[0];
}

function replaceImageByCaption(captionText, pngPath, widthPx, heightPx) {
  const capP = findUniqueParagraph(captionText);
  let prev = capP.previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;

  const vmlNodes = Array.from(prev.getElementsByTagName('*')).filter((el) => el.localName === 'imagedata');
  const blipNodes = Array.from(prev.getElementsByTagNameNS(A_NS, 'blip'));
  const rels = file.relationships(file.mainPart);
  const pngBytes = readFileSync(pngPath);
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  if (vmlNodes.length === 1) {
    const oldRelId = vmlNodes[0].getAttributeNS(R_NS, 'id');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve VML rel ${oldRelId}`);
    vmlNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
    const shape = vmlNodes[0].parentNode;
    if (shape && shape.localName === 'shape') {
      const style = shape.getAttribute('style') || '';
      const m = style.match(/width:([0-9.]+)pt/);
      if (m) {
        const wPt = parseFloat(m[1]);
        const hPt = ((wPt * heightPx) / widthPx).toFixed(2);
        shape.setAttribute('style', style.replace(/height:[0-9.]+pt/, `height:${hPt}pt`));
      }
    }
    file.removeRelationship(file.mainPart, oldRel.id);
    file.removePart(oldRel.target);
    console.log(`[vml] Replaced ${oldRel.target} -> ${newPath} for "${captionText}"`);
  } else if (blipNodes.length === 1) {
    const oldRelId = blipNodes[0].getAttributeNS(R_NS, 'embed');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve blip rel ${oldRelId}`);
    blipNodes[0].setAttributeNS(R_NS, 'r:embed', newRelId);
    const cx = 5400000;
    const cy = Math.round((cx * heightPx) / widthPx);
    for (const ext of Array.from(prev.getElementsByTagNameNS(WP_NS, 'extent'))) {
      ext.setAttribute('cx', String(cx));
      ext.setAttribute('cy', String(cy));
    }
    for (const ext of Array.from(prev.getElementsByTagNameNS(A_NS, 'ext'))) {
      ext.setAttribute('cx', String(cx));
      ext.setAttribute('cy', String(cy));
    }
    file.removeRelationship(file.mainPart, oldRel.id);
    file.removePart(oldRel.target);
    console.log(`[drawing] Replaced ${oldRel.target} -> ${newPath} for "${captionText}"`);
  } else {
    throw new Error(`No unique image node found before "${captionText}" (vml=${vmlNodes.length}, blip=${blipNodes.length})`);
  }
}

// 1. Replace 图1 (3768x2214), 图2 (3328x1728), 图3 (3368x2184)
replaceImageByCaption('图1 研究内容整体架构', 'tmp/v7_fig1.png', 3768, 2214);
replaceImageByCaption('图2 基于SQL表结构的本体构建方案', 'tmp/v7_fig2.png', 3328, 1728);
replaceImageByCaption('图3 语义引导的隐含外键发现方案', 'tmp/v7_fig3.png', 3368, 2184);

// 2. Update 二、1. 研究内容总述 (P90)
{
  const oldSeg =
    '首先，针对业务库语义晦涩、外键缺失的问题，基于 DDL 与字段注释构建表和字段两层领域本体，并通过中文语义补充、编码取值解释及语义引导的隐含外键发现，形成结构清晰、关联完整且可追溯的知识底座；';
  const newSeg =
    '首先，针对业务库语义晦涩、外键缺失的问题，以 DDL、字段注释与脱敏统计信息为输入，先通过语义引导的隐含外键发现与审核恢复缺失的表间依赖及关联条件，再依托依赖顺序迭代构建表和字段两层领域本体，并完成中文语义、编码取值及关联条件规范化增强，形成结构清晰、关联完整且可追溯的知识底座；';
  const p = findUniqueParagraph(oldSeg);
  replacePlainParagraph(p, getText(p).replace(oldSeg, newSeg));
  console.log('[P90] Updated Section 2.1 overview');
}

// 3. Update 二、1.（1）研究内容一 (P92 & P93)
{
  const p92 = findUniqueParagraph('本文借鉴迭代式表结构映射思想，提出面向检索增强的表和字段两层本体构建方法。');
  replacePlainParagraph(
    p92,
    '运营商客服业务场景的关系型数据库关系错综复杂，但通常不声明显式外键约束，表与表之间的联系很弱，业务语义主要分散在字段注释和开发人员的经验中，直接映射得到的本体难以表达这些隐含关联，而现有迭代式表结构本体构建方法又依赖显式外键确定表处理顺序。针对上述问题，本文提出面向检索增强的表和字段两层本体构建方法，以业务库DDL、字段注释及脱敏统计信息为输入，按“先恢复隐含依赖、再依赖驱动迭代生成、后业务语义增强”的路线构建领域本体。',
  );

  const p93 = findUniqueParagraph('二是语义引导的隐含外键发现，针对业务库普遍缺乏显式外键约束');
  replacePlainParagraph(
    p93,
    '具体包含三个核心环节。一是语义引导的隐含外键发现与审核，针对业务库广泛存在的普通引用、特殊业务值引用（如默认取值0表示通用而非有效外键）以及多类型条件引用（如对象标识按对象类型分别指向企业、套餐或物联网卡等不同目标表），融合规则匹配、大语言模型业务语义识别与数据库条件包含依赖检测，自动发现隐含表间关联并提取对应的生效条件，经业务人员审核确认后形成可追溯的表间依赖关系。二是基于表间依赖关系的迭代式初始本体生成，利用恢复后的依赖关系构建表间依赖图，对可能存在的循环依赖采用强连通分量合并消除环路以确定拓扑处理顺序，进而逐表迭代生成初始OWL本体：每张表对应一个类，普通字段对应数据属性，外键对应对象属性，保证每个类与真实物理表一一对应并保留来源标注。三是业务语义增强与本体校验，为表和字段补充中文名称与业务说明，将源DDL注释中的编码取值含义（如短信记录表的发送状态中1200表示发送失败）及隐含外键的关联生效条件规范写入本体，最后开展覆盖率与一致性校验，使本体在维持紧凑两层结构的同时完整表达业务语义。',
  );
  console.log('[P92-P93] Updated Section 2.1(1)');
}

// 4. Update 二、1.（2）本体实例化 (P95)
{
  const oldSeg = '对每个外键，按模板生成包含连接条件、多对一关系和连接方式建议的描述；';
  const newSeg = '对每个外键，按模板生成包含连接条件、关联生效条件（过滤或分支条件）、多对一关系和连接方式建议的描述；';
  const p95 = findUniqueParagraph(oldSeg);
  replacePlainParagraph(p95, getText(p95).replace(oldSeg, newSeg));
  console.log('[P95] Added relation validity condition note in Section 2.1(2)');
}

// 5. Update 三、1.（1）三步概述 (P126)
{
  const p126 = findUniqueParagraph('三是语义引导的隐含外键发现与校验：结合业务语义识别与数据库条件包含依赖检测');
  replacePlainParagraph(
    p126,
    '一是隐含外键发现与审核：解析业务库DDL、字段注释及数据库脱敏统计信息，结合规则匹配、大语言模型语义推断与分支条件包含依赖检测自动发现表间隐含关联与生效条件，输出候选外键及关联条件清单并由业务人员审核确认，恢复缺失的表间依赖关系。二是迭代式初始本体生成：基于经审核的表间依赖关系构建依赖图，若依赖图中存在循环依赖则采用强连通分量合并消除环路，进而按拓扑依赖顺序逐表迭代生成初始OWL本体片段，先以规则映射保底确保全部字段不遗漏，使表对应类、普通字段对应数据属性、外键对应对象属性，保证每个类与真实物理表一一对应并附加来源标注以支持溯源。三是语义增强与本体校验：结合运营商客服领域语境为表和字段补充中文名称与业务说明，与源DDL注释逐列比对提取编码取值含义，并将外键的过滤或分支条件约束规范化写入本体对象属性，最后开展表和字段覆盖率与逻辑一致性校验，输出结构清晰、语义完整的运营商客服业务本体。',
  );
  console.log('[P126] Reordered Section 3.1(1) three-step summary');
}

// 6. Update 三、1.（1）公式（1）前段 (P127) — replace all w:r BEFORE first m:oMath
{
  const p127 = findUniqueParagraph('本文设计语义引导的隐含外键发现方案，如图3所示。');
  const maths = Array.from(p127.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === M_NS && n.localName === 'oMath',
  );
  if (maths.length !== 4) throw new Error(`Expected 4 direct oMath in P127, found ${maths.length}`);
  const firstMath = maths[0];
  const preRuns = [];
  for (const child of Array.from(p127.childNodes)) {
    if (child === firstMath) break;
    if (child.nodeType === 1 && child.namespaceURI === W_NS && child.localName === 'r') {
      preRuns.push(child);
    }
  }
  const templateRun = preRuns[0];
  for (const r of preRuns) p127.removeChild(r);
  const newLead =
    '针对运营商业务库缺乏显式外键约束，且单靠大模型语义猜测易产生误判、传统全量包含依赖检测又因特殊默认值与多类型条件引用而失效的问题，本文设计语义引导的隐含外键发现方案，如图3所示。首先，在业务语义与条件识别阶段，根据字段命名模式、数据类型、主键及索引信息生成候选关联字段集合，利用规则匹配识别字段注释中的特殊取值、枚举编码及条件描述，并结合字段名称前缀、类型标识等特征筛选潜在的判别字段；随后，结合候选字段所在表的业务描述、同表相关字段及其注释构建局部语义上下文，由大语言模型推断字段间的语义依赖关系，将候选关联划分为普通引用关系、特殊业务值引用（如默认取值0表示通用配置而非指向具体记录）与多类型条件引用（如同一对象标识字段随类型字段取值不同而分别指向企业、套餐或物联网卡等不同目标表）三类，将自然语言描述的业务规则转化为结构化条件谓词，为后续分支包含依赖检测提供依据。其次，在分支包含依赖检测阶段，引入包含依赖检测对候选关联开展数据层验证。包含依赖用于刻画关系数据库中两张表字段取值集合之间的包含关系，是外键约束在数据层面最直接的必要特征：若源表';
  p127.insertBefore(makeRunFromTemplate(templateRun, newLead), firstMath);
  console.log('[P127] Refined Stage 1 semantic & rule-matching identification (4 inline oMath preserved)');
}

// 7. Update 三、1.（1）公式（1）后段 (P129) — replace all w:r AFTER last m:oMath
{
  const oldEnd =
    '最后，依据包含依赖检测结果直接输出隐含外键及其关联条件约束，并补全为本体中的对象属性与约束条件，从而直接支撑下游多表连接与SQL过滤条件生成。';
  const newEnd =
    '最后，在关联审核与确认阶段，依据包含依赖检测结果生成候选外键清单，完整记录关联字段、引用类型、生效条件、语义依据及包含度等信息，由业务人员对候选关联进行审核，确认关联关系的真实性及适用条件，形成经审核的表间依赖关系与关联条件约束，为后续迭代式本体生成与对象属性构建提供可靠依据。';
  const p129 = findUniqueParagraph(oldEnd);
  const maths = Array.from(p129.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === M_NS && n.localName === 'oMath',
  );
  if (maths.length !== 14) throw new Error(`Expected 14 direct oMath in P129, found ${maths.length}`);
  const lastMath = maths[maths.length - 1];
  const postRuns = [];
  let seenLast = false;
  for (const child of Array.from(p129.childNodes)) {
    if (seenLast && child.nodeType === 1 && child.namespaceURI === W_NS && child.localName === 'r') {
      postRuns.push(child);
    }
    if (child === lastMath) seenLast = true;
  }
  const postText = postRuns.map((r) => getText(r)).join('');
  if (!postText.includes(oldEnd)) {
    throw new Error(`Expected oldEnd in post-math runs of P129, got: ${postText}`);
  }
  const templateRun = postRuns[0];
  for (const r of postRuns) p129.removeChild(r);
  p129.appendChild(makeRunFromTemplate(templateRun, postText.replace(oldEnd, newEnd)));
  console.log('[P129] Updated Stage 3 human review & confirmation (14 inline oMath preserved)');
}

// 8. Update 三、1.（2）离线本体实例化 (P136) — edit matching w:t in-place preserving inline m:oMath
{
  const oldSeg = '对象属性转化为表间外键关系，';
  const newSeg = '对象属性及其关联生效条件转化为表间外键关系描述，';
  const p136 = findUniqueParagraph(oldSeg);
  const tNodes = Array.from(p136.getElementsByTagNameNS(W_NS, 't'));
  const hit = tNodes.find((t) => (t.textContent || '').includes(oldSeg));
  if (!hit) throw new Error('Could not find target w:t node in P136');
  hit.textContent = hit.textContent.replace(oldSeg, newSeg);
  console.log('[P136] Added relation validity condition note in Section 3.1(2) (oMath preserved)');
}

// 9. Update 三、2. 实验方法与可行性分析 (P154)
{
  const oldSeg =
    '在隐含外键发现环节，以隐含关联发现精确率、召回率与F1值为评测指标，在业务库脱敏抽样统计信息与去除显式外键约束的公开关系数据库基准上，将语义引导的隐含外键发现方法与仅依赖大模型的外键推断方法、传统全量/条件包含依赖发现算法进行对比；';
  const newSeg =
    '在隐含外键发现环节，严格针对人工审核前的算法原始输出开展独立评测，以隐含关联发现精确率、召回率与F1值为评测指标，在业务库脱敏抽样统计信息与去除显式外键约束的公开关系数据库基准上，将语义引导的隐含外键发现方法与仅依赖大语言模型的外键推断方法、传统全量/条件包含依赖发现算法进行对比，以客观反映算法自身性能而非人工审核收益；';
  const p154 = findUniqueParagraph(oldSeg);
  replacePlainParagraph(p154, getText(p154).replace(oldSeg, newSeg));
  console.log('[P154] Clarified pre-review algorithm-only evaluation in Section 3.2');
}

// 10. Update 四、创新之处 1. (P161)
{
  const p161 = findUniqueParagraph('把分散在注释、业务规则和数据分布中的隐含语义完整、准确地表达为可追溯的领域本体');
  replacePlainParagraph(
    p161,
    '本文针对运营商客服业务场景关系型数据库关系错综复杂、表间缺乏显式外键约束导致现有迭代式本体构建方法难以确定表间依赖顺序等特点，提出了一套基于SQL表结构的本体构建方法。首先，提出语义引导的隐含外键发现与审核方法，融合命名与注释规则匹配、局部语义上下文构建、大语言模型业务语义识别与分支条件包含依赖检测，有效处理普通引用、特殊业务值引用与多类型条件引用三类隐含关联，经业务人员审核确认后恢复缺失的表间依赖与关联生效条件；其次，基于恢复的表间依赖图并结合强连通分量合并消解循环依赖，按拓扑顺序逐表迭代生成与物理表一一对应的表和字段两层初始OWL本体并保留来源标注；最后，面向SQL检索需求完成中文名称、业务说明、编码取值含义及关联条件约束的规范化增强与一致性校验，把分散在注释、业务规则和数据分布中的隐含语义完整、准确地表达为可追溯的领域本体，为后续检索增强提供可靠的知识基础。',
  );
  console.log('[P161] Updated Innovation 1');
}

// 11. Update 学位论文工作计划 (P187)
{
  const p187 = findUniqueParagraph('表结构本体完善、隐含外键发现与全量实例化');
  replacePlainParagraph(p187, '隐含外键发现、表结构本体构建与全量实例化');
  console.log('[P187] Updated schedule row order');
}

await save(OUTPUT_DOC, file);
console.log(`Saved ${OUTPUT_DOC} successfully.`);
