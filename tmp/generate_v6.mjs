import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const PIC_NS = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const INPUT_DOC = 'outputs/开题报告-第五稿.docx';
const OUTPUT_DOC = 'outputs/开题报告-第六稿.docx';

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
    if (k === 'xml:space') {
      el.setAttributeNS(XML_NS, 'xml:space', v);
    } else if (k.startsWith('w:')) {
      el.setAttributeNS(W_NS, k, v);
    } else if (k.startsWith('r:')) {
      el.setAttributeNS(R_NS, k, v);
    } else {
      el.setAttribute(k, v);
    }
  }
  return el;
}

function makeBodyRun(text) {
  const r = makeEl(W_NS, 'w:r');
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Times New Roman', 'w:hAnsi': 'Times New Roman' }));
  rPr.appendChild(makeEl(W_NS, 'w:sz', { 'w:val': '24' }));
  r.appendChild(rPr);
  const t = makeEl(W_NS, 'w:t', /^\s|\s$/.test(text) ? { 'xml:space': 'preserve' } : {});
  t.textContent = text;
  r.appendChild(t);
  return r;
}

function makeBodyParagraph(text) {
  const p = makeEl(W_NS, 'w:p');
  const pPr = makeEl(W_NS, 'w:pPr');
  pPr.appendChild(makeEl(W_NS, 'w:spacing', { 'w:line': '360', 'w:lineRule': 'auto' }));
  pPr.appendChild(makeEl(W_NS, 'w:ind', { 'w:firstLine': '480' }));
  p.appendChild(pPr);
  p.appendChild(makeBodyRun(text));
  return p;
}

function makeCaptionParagraph(text) {
  const p = makeEl(W_NS, 'w:p');
  const pPr = makeEl(W_NS, 'w:pPr');
  pPr.appendChild(makeEl(W_NS, 'w:spacing', { 'w:line': '360', 'w:lineRule': 'auto' }));
  pPr.appendChild(makeEl(W_NS, 'w:jc', { 'w:val': 'center' }));
  const pRPr = makeEl(W_NS, 'w:rPr');
  pRPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Times New Roman', 'w:hAnsi': 'Times New Roman' }));
  pPr.appendChild(pRPr);
  p.appendChild(pPr);

  const r = makeEl(W_NS, 'w:r');
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Times New Roman', 'w:hAnsi': 'Times New Roman' }));
  r.appendChild(rPr);
  const t = makeEl(W_NS, 'w:t');
  t.textContent = text;
  r.appendChild(t);
  p.appendChild(r);
  return p;
}

function makeDrawingParagraph(relId, cx, cy, docPrId, fileName) {
  const p = makeEl(W_NS, 'w:p');
  const pPr = makeEl(W_NS, 'w:pPr');
  pPr.appendChild(makeEl(W_NS, 'w:spacing', { 'w:before': '120' }));
  pPr.appendChild(makeEl(W_NS, 'w:jc', { 'w:val': 'center' }));
  p.appendChild(pPr);

  const r = makeEl(W_NS, 'w:r');
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:noProof'));
  r.appendChild(rPr);

  const drawing = makeEl(W_NS, 'w:drawing');
  const inline = makeEl(WP_NS, 'wp:inline', { distT: '0', distB: '0', distL: '0', distR: '0' });
  inline.appendChild(makeEl(WP_NS, 'wp:extent', { cx: String(cx), cy: String(cy) }));
  inline.appendChild(makeEl(WP_NS, 'wp:effectExtent', { l: '0', t: '0', r: '0', b: '0' }));
  inline.appendChild(makeEl(WP_NS, 'wp:docPr', { id: String(docPrId), name: `Picture ${docPrId}` }));

  const cNvGF = makeEl(WP_NS, 'wp:cNvGraphicFramePr');
  cNvGF.appendChild(makeEl(A_NS, 'a:graphicFrameLocks', { noChangeAspect: '1' }));
  inline.appendChild(cNvGF);

  const graphic = makeEl(A_NS, 'a:graphic');
  const graphicData = makeEl(A_NS, 'a:graphicData', { uri: PIC_NS });
  const pic = makeEl(PIC_NS, 'pic:pic');

  const nvPicPr = makeEl(PIC_NS, 'pic:nvPicPr');
  nvPicPr.appendChild(makeEl(PIC_NS, 'pic:cNvPr', { id: '0', name: fileName }));
  nvPicPr.appendChild(makeEl(PIC_NS, 'pic:cNvPicPr'));
  pic.appendChild(nvPicPr);

  const blipFill = makeEl(PIC_NS, 'pic:blipFill');
  blipFill.appendChild(makeEl(A_NS, 'a:blip', { 'r:embed': relId }));
  const stretch = makeEl(A_NS, 'a:stretch');
  stretch.appendChild(makeEl(A_NS, 'a:fillRect'));
  blipFill.appendChild(stretch);
  pic.appendChild(blipFill);

  const spPr = makeEl(PIC_NS, 'pic:spPr');
  const xfrm = makeEl(A_NS, 'a:xfrm');
  xfrm.appendChild(makeEl(A_NS, 'a:off', { x: '0', y: '0' }));
  xfrm.appendChild(makeEl(A_NS, 'a:ext', { cx: String(cx), cy: String(cy) }));
  spPr.appendChild(xfrm);
  const prstGeom = makeEl(A_NS, 'a:prstGeom', { prst: 'rect' });
  prstGeom.appendChild(makeEl(A_NS, 'a:avLst'));
  spPr.appendChild(prstGeom);
  pic.appendChild(spPr);

  graphicData.appendChild(pic);
  graphic.appendChild(graphicData);
  inline.appendChild(graphic);
  drawing.appendChild(inline);
  r.appendChild(drawing);
  p.appendChild(r);
  return p;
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
  const firstRPr = runs[0].getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
  for (const r of runs) {
    if (r.parentNode === p) p.removeChild(r);
  }
  const newR = makeEl(W_NS, 'w:r');
  if (rPrClone) newR.appendChild(rPrClone);
  const newT = makeEl(W_NS, 'w:t', /^\s|\s$/.test(newText) ? { 'xml:space': 'preserve' } : {});
  newT.textContent = newText;
  newR.appendChild(newT);
  p.appendChild(newR);
}

function findUniqueParagraph(needle) {
  const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  return hits[0];
}

function replaceVmlImageByCaption(captionNeedle, pngFilePath, newHeightPt) {
  const capP = findUniqueParagraph(captionNeedle);
  let prev = capP.previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
  if (!prev) throw new Error(`No preceding figure paragraph for "${captionNeedle}"`);

  const imagedataNodes = Array.from(prev.getElementsByTagName('*')).filter(
    (el) => el.localName === 'imagedata',
  );
  if (imagedataNodes.length !== 1) {
    throw new Error(`Expected 1 imagedata node before "${captionNeedle}", found ${imagedataNodes.length}`);
  }
  const oldRelId = imagedataNodes[0].getAttributeNS(R_NS, 'id');
  const rels = file.relationships(file.mainPart);
  const oldRel = rels.find((r) => r.id === oldRelId);
  if (!oldRel) throw new Error(`Could not resolve relationship ${oldRelId}`);

  const pngBytes = readFileSync(pngFilePath);
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  imagedataNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
  const shape = imagedataNodes[0].parentNode;
  if (shape && shape.localName === 'shape') {
    const oldStyle = shape.getAttribute('style') || '';
    shape.setAttribute('style', oldStyle.replace(/height:[0-9.]+pt/, `height:${newHeightPt}pt`));
  }

  file.removeRelationship(file.mainPart, oldRel.id);
  file.removePart(oldRel.target);
  console.log(`[vml] Replaced ${oldRel.target} (${oldRel.id}) -> ${newPath} (${newRelId}) for "${captionNeedle}"`);
}

// 1. Replace Figure 1 (3768 x 2214, width=470pt -> height=276.16pt) and Figure 2 (3328 x 1728, width=456pt -> height=236.77pt)
replaceVmlImageByCaption('图1 研究内容整体架构', 'tmp/v6_fig1.png', '276.16');
replaceVmlImageByCaption('图2 基于SQL表结构的本体构建方案', 'tmp/v6_fig2.png', '236.77');

// 2. Add new Figure 3 image (tmp/v6_fig3.png, 3368 x 2184)
const fig3Bytes = readFileSync('tmp/v6_fig3.png');
const fig3Path = file.nextFreePath('word/media/image1.png');
file.addPart(fig3Path, fig3Bytes, 'image/png');
const fig3RelId = file.addRelationship(file.mainPart, 'image', fig3Path);
const fig3Cx = 5400000;
const fig3Cy = Math.round((fig3Cx * 2184) / 3368); // 3501663 EMU
console.log(`[fig3] Added ${fig3Path} (${fig3RelId}), cx=${fig3Cx}, cy=${fig3Cy}`);

// 3. Renumber existing figures in reverse order BEFORE inserting new 图3: 5->6, 4->5, 3->4
{
  const p5Ref = findUniqueParagraph('智能体架构如图5所示，自下而上分为四层：');
  replacePlainParagraph(p5Ref, getText(p5Ref).replace('如图5所示', '如图6所示'));
  const p5Cap = findUniqueParagraph('图5 运营商客服智能体架构');
  replacePlainParagraph(p5Cap, getText(p5Cap).replace('图5 ', '图6 '));

  const p4Ref = findUniqueParagraph('进一步设计语义反馈驱动的外键路径自适应检索机制，如图4所示。');
  replacePlainParagraph(p4Ref, getText(p4Ref).replace('如图4所示', '如图5所示'));
  const p4Cap = findUniqueParagraph('图4 语义反馈驱动的外键路径自适应检索方案');
  replacePlainParagraph(p4Cap, getText(p4Cap).replace('图4 ', '图5 '));

  const p3Ref = findUniqueParagraph('知识检索增强方案如图3所示。');
  replacePlainParagraph(p3Ref, getText(p3Ref).replace('如图3所示', '如图4所示'));
  const p3Cap = findUniqueParagraph('图3 基于本体的Text-to-SQL知识检索增强方案');
  replacePlainParagraph(p3Cap, getText(p3Cap).replace('图3 ', '图4 '));
  console.log('[renumber] Renumbered 图5->图6, 图4->图5, 图3->图4');
}

// 4. Update 一、2. 国内外研究现状 (P52) — in-place w:t edit preserving all 5 hyperlinks!
{
  const p52 = findUniqueParagraph('未考虑无外键业务库场景以及本体如何服务于下游检索增强智能体');
  const hyperlinks = Array.from(p52.getElementsByTagNameNS(W_NS, 'hyperlink'));
  if (hyperlinks.length !== 5) {
    throw new Error(`Expected 5 hyperlinks in P52, found ${hyperlinks.length}`);
  }
  const directRuns = Array.from(p52.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
  );
  const lastRun = directRuns[directRuns.length - 1];
  const lastT = lastRun.getElementsByTagNameNS(W_NS, 't')[0];
  if (!lastT || lastT.textContent !== '。') {
    throw new Error(`Unexpected trailing text in P52: ${JSON.stringify(lastT?.textContent)}`);
  }
  lastT.textContent =
    '。此外，面向无显式外键数据库，现有方法多局限于单一的语义推断或传统包含依赖检测，面对业务库中普遍存在的特殊默认值与多类型条件引用时，难以兼顾隐含关联发现的准确性与条件语义建模。';
  console.log('[P52] Added foreshadowing sentence in-place (all 5 hyperlinks preserved)');
}

// 5. Update 二、1. 研究内容总述 (P90)
{
  const p90 = findUniqueParagraph('并通过中文语义补充、编码取值解释及外键人工审核，形成结构清晰、可追溯的知识底座');
  replacePlainParagraph(
    p90,
    getText(p90).replace(
      '并通过中文语义补充、编码取值解释及外键人工审核，形成结构清晰、可追溯的知识底座',
      '并通过中文语义补充、编码取值解释及语义引导的隐含外键发现，形成结构清晰、关联完整且可追溯的知识底座',
    ),
  );
  console.log('[P90] Updated Section 2.1 overview');
}

// 6. Update 二、1.（1）本体构建方法 (P93)
{
  const oldSeg =
    '二是外键补全与审核，针对业务库缺乏显式外键约束、模型推断易遗漏关联的问题，建立可追溯的外键人工审核与补充机制，使本体中的表间关联完整准确，同时保证本体维持紧凑、与物理表一一对应的表和字段两层结构。';
  const newSeg =
    '二是语义引导的隐含外键发现，针对业务库普遍缺乏显式外键约束，且广泛存在普通引用、特殊业务值引用（如默认取值0表示通用而非有效外键）以及多类型条件引用（如对象标识按对象类型分别指向企业、套餐或物联网卡等不同目标表）的问题，融合大语言模型业务语义识别与数据库条件包含依赖检测，自动发现隐含表间关联并提取对应的生效条件，将关联关系及其条件约束规范写入OWL对象属性，使本体中的表间关联完整准确，同时保证本体维持紧凑、与物理表一一对应的表和字段两层结构。';
  const p93 = findUniqueParagraph(oldSeg);
  replacePlainParagraph(p93, getText(p93).replace(oldSeg, newSeg));
  console.log('[P93] Updated Section 2.1(1)');
}

// 7. Update 二、2. 研究目标和效果 (P108)
{
  const p108 = findUniqueParagraph('首先，使本体覆盖业务库的全部表和字段，外键经人工审核后完整准确；');
  replacePlainParagraph(
    p108,
    getText(p108).replace('外键经人工审核后完整准确', '隐含外键与关联条件完整准确'),
  );
  console.log('[P108] Updated Section 2.2 target phrasing');
}

// 8. Update 三、1.（1）基于SQL表结构的本体构建方案 (P126) + insert mechanism paragraph, 图3, caption
{
  const p126 = findUniqueParagraph('三是外键补全与校验：输出候选外键清单与表和字段覆盖报告');
  const updatedP126 = getText(p126)
    .replace('形成可人工审阅的语义增强清单。', '形成结构化语义增强清单。')
    .replace(
      '三是外键补全与校验：输出候选外键清单与表和字段覆盖报告，人工审核模型推断的外键并手动补充未显式声明的对象属性，最后开展覆盖率与一致性校验，确保表间关联完整准确。',
      '三是语义引导的隐含外键发现与校验：结合业务语义识别与数据库条件包含依赖检测，自动发掘无显式声明的表间隐含关联与关联生效条件，补全本体对象属性并开展覆盖与一致性校验。',
    );
  replacePlainParagraph(p126, updatedP126);

  const pMechanism = makeBodyParagraph(
    '针对运营商业务库缺乏显式外键约束，且单靠大模型语义猜测易产生误判、传统全量包含依赖检测又因特殊默认值与多类型条件引用而失效的问题，本文设计语义引导的隐含外键发现方案，如图3所示。首先，在语义与条件识别阶段，依据业务库DDL与字段注释中的命名特征、数据类型及表间上下文生成候选关联字段集合，由大语言模型开展业务语义与关联条件识别，将候选关联划分为普通引用关系、特殊业务值引用（如默认取值0表示通用配置而非指向具体记录）与多类型条件引用（如同一对象标识字段随类型字段取值不同而分别指向企业、套餐或物联网卡等不同目标表）三类，并提取相应的过滤规则或判别条件。其次，在分支包含依赖检测阶段，基于数据库脱敏统计信息按引用类型执行差异化验证：对普通引用关系直接开展全量包含依赖检测；对特殊业务值引用先过滤语义识别出的特殊业务取值，再检测剩余有效取值的条件包含依赖；对多类型条件引用则按判别条件将记录划分子集，分别检测各子集到对应目标表主键的条件包含依赖；若在部分场景下无法获取统计信息，则回退至基于业务语义的候选推荐模式。最后，在校验与审核阶段，综合语义匹配度与数据包含比例开展关联可信度评估，经覆盖与一致性校验后，将确认的隐含外键及其过滤或分支条件作为对象属性与关联条件约束写入本体，从而直接支撑下游多表连接与SQL过滤条件生成。',
  );
  const pFig3 = makeDrawingParagraph(fig3RelId, fig3Cx, fig3Cy, 5, 'fig3_implicit_fk.png');
  const pCap3 = makeCaptionParagraph('图3 语义引导的隐含外键发现方案');

  const parent = p126.parentNode;
  const nextSibling = p126.nextSibling;
  for (const node of [pMechanism, pFig3, pCap3]) {
    parent.insertBefore(node, nextSibling);
  }
  console.log('[P126+] Updated Section 3.1(1) and inserted implicit FK discovery mechanism + Figure 3');
}

// 9. Update 三、2. 实验方法与可行性分析 (P145, P148, P149, P151)
{
  const p145 = findUniqueParagraph('结合业务规则生成脱敏或模拟业务数据作为查询环境；同时梳理运营商客服日常高频工单');
  replacePlainParagraph(
    p145,
    getText(p145).replace(
      '结合业务规则生成脱敏或模拟业务数据作为查询环境；同时梳理运营商客服日常高频工单',
      '结合业务规则生成脱敏或模拟业务数据作为问答查询环境；针对隐含外键发现模块，为避免在自建模拟数据上产生循环验证，拟结合业务库脱敏抽样统计信息与去除显式外键约束的公开关系数据库基准，配合人工核验的隐含关联真值开展独立评测；同时梳理运营商客服日常高频工单',
    ),
  );

  const p148 = findUniqueParagraph('围绕本文提出的表和字段两层本体构建、基于本体的多层次检索增强优化');
  replacePlainParagraph(
    p148,
    getText(p148).replace(
      '围绕本文提出的表和字段两层本体构建、',
      '围绕本文提出的表和字段两层本体构建（含语义引导的隐含外键发现）、',
    ),
  );

  const p149 = findUniqueParagraph('采用控制变量法，以选表召回率与精确率、关联路径准确率');
  replacePlainParagraph(
    p149,
    '3）采用控制变量法，开展组件对比实验、消融实验与系统综合对比实验：在隐含外键发现环节，以隐含关联发现精确率、召回率与F1值为评测指标，在业务库脱敏抽样统计信息与去除显式外键约束的公开关系数据库基准上，将语义引导的隐含外键发现方法与仅依赖大模型的外键推断方法、传统全量/条件包含依赖发现算法进行对比；在检索增强与问答环节，以选表召回率与精确率、关联路径准确率、SQL执行准确率、上下文token消耗量及端到端响应时延为核心评测指标，一方面逐项消融验证语义与码值补充、语义引导的隐含外键发现、实体投票选表及语义反馈驱动的外键路径自适应检索（并与无桥接、传统BFS最短路径桥接对比）等模块对智能体性能的提升作用，另一方面将完整智能体与全量表结构提示、常规向量检索及通用文档型图检索等基线方案在统一测试集上进行综合对比，验证本文方法的优化效果并得出结论。',
  );

  const p151 = findUniqueParagraph('实验环节采用本地仿真测试库与标注测试集相结合的方式');
  replacePlainParagraph(
    p151,
    getText(p151).replace(
      '实验环节采用本地仿真测试库与标注测试集相结合的方式',
      '实验环节采用脱敏统计信息、公开关系数据库基准、本地仿真测试库与标注测试集相结合的方式',
    ),
  );
  console.log('[Sec 3.2] Updated experimental design, metrics, baselines, and feasibility');
}

// 10. Update 四、创新之处 1. (P156)
{
  const p156 = findUniqueParagraph('并建立外键人工补全与审核校验流程，把分散在注释和人员经验中的隐含语义完整、准确地表达为本体');
  replacePlainParagraph(
    p156,
    '本文针对运营商客服业务场景关系型数据库关系错综复杂、表间缺乏显式外键约束等特点，提出了一套基于SQL表结构的本体构建方法。首先，以业务库DDL和字段注释为输入，按表间依赖顺序逐表迭代生成初始本体，将表、普通字段和外键分别映射为类、数据属性和对象属性，确保每个类与真实物理表一一对应并保留来源标注；在此基础上，面向SQL检索需求为表和字段补充中文名称、业务说明及编码取值含义，并提出语义引导的隐含外键发现方法，融合大语言模型业务语义识别与分支条件包含依赖检测，有效处理普通引用、特殊业务值引用与多类型条件引用三类隐含关联，将发现的关联关系及其生效条件约束规范写入本体对象属性，把分散在注释、业务规则和数据分布中的隐含语义完整、准确地表达为可追溯的领域本体，为后续检索增强提供可靠的知识基础。',
  );
  console.log('[Sec 4.1] Updated Innovation 1');
}

// 11. Update 五、3. 尚缺少的实验条件和拟解决途径 (P168) — keep 五、1. and 二、3. UNTOUCHED!
{
  const p168 = findUniqueParagraph('三是整理候选外键清单，与平台研发及业务人员定期沟通核对，持续完善表间关联；');
  const updatedP168 = getText(p168)
    .replace(
      '本文涉及的图路径搜索、向量语义相似度匹配与多路排序融合算法',
      '本文涉及的包含依赖发现、图路径搜索、向量语义相似度匹配与多路排序融合算法',
    )
    .replace(
      '目前尚缺少完整标注的运营商客服问答测试集、可执行查询的仿真测试数据库，部分隐含外键仍需业务人员确认，',
      '目前尚缺少业务库字段脱敏统计信息、完整标注的运营商客服问答测试集以及可执行查询的仿真测试数据库，部分隐含外键仍需业务人员核验，',
    )
    .replace(
      '三是整理候选外键清单，与平台研发及业务人员定期沟通核对，持续完善表间关联；',
      '三是协调获取业务库字段脱敏抽样统计信息并结合去除显式外键约束的公开关系数据库基准开展隐含外键发现验证，同时整理候选关联清单与平台研发及业务人员定期沟通核对，持续完善表间关联；',
    );
  replacePlainParagraph(p168, updatedP168);
  console.log('[Sec 5.3] Updated missing experimental conditions and mitigation');
}

// 12. Update 学位论文工作计划 (P182)
{
  const p182 = findUniqueParagraph('表结构本体完善、外键审核与全量实例化');
  replacePlainParagraph(p182, '表结构本体完善、隐含外键发现与全量实例化');
  console.log('[Schedule] Updated schedule row');
}

await save(OUTPUT_DOC, file);
console.log(`Saved ${OUTPUT_DOC} successfully.`);
