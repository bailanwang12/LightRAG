import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const PIC_NS = 'http://schemas.openxmlformats.org/drawingml/2006/picture';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const file = await openOfficeFile('outputs/开题报告-第四稿.docx');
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

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function findUniqueParagraph(needle) {
  const hits = paragraphs.filter((p) => getText(p).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 paragraph containing "${needle}", found ${hits.length}`);
  }
  return hits[0];
}

// 1. Replace Figure 3 image (word/media/image3.png) with updated PNG (3368 x 2208)
const rels = file.relationships(file.mainPart);
const fig3Rel = rels.find((r) => r.target === 'word/media/image3.png');
if (!fig3Rel) {
  throw new Error('Could not find relationship for word/media/image3.png');
}
const fig3Bytes = readFileSync('tmp/new_fig3.png');
const fig3NewPath = file.nextFreePath('word/media/image1.png');
file.addPart(fig3NewPath, fig3Bytes, 'image/png');
const fig3NewRelId = file.addRelationship(file.mainPart, 'image', fig3NewPath);

const imagedataNodes = Array.from(doc.getElementsByTagName('*')).filter(
  (el) => el.localName === 'imagedata' && el.getAttributeNS(R_NS, 'id') === fig3Rel.id,
);
if (imagedataNodes.length !== 1) {
  throw new Error(`Expected 1 imagedata node for ${fig3Rel.id}, found ${imagedataNodes.length}`);
}
imagedataNodes[0].setAttributeNS(R_NS, 'r:id', fig3NewRelId);
// Update shape height to exact aspect ratio (447.95 * 2208 / 3368 = 293.67pt)
const fig3Shape = imagedataNodes[0].parentNode;
if (fig3Shape && fig3Shape.localName === 'shape') {
  const oldStyle = fig3Shape.getAttribute('style') || '';
  fig3Shape.setAttribute('style', oldStyle.replace(/height:[0-9.]+pt/, 'height:293.67pt'));
}
file.removeRelationship(file.mainPart, fig3Rel.id);
file.removePart('word/media/image3.png');
console.log(`[fig3] Replaced word/media/image3.png (${fig3Rel.id}) -> ${fig3NewPath} (${fig3NewRelId})`);

// 2. Add new Figure 4 image (tmp/new_fig4.png, 3368 x 2176)
const fig4Bytes = readFileSync('tmp/new_fig4.png');
const fig4Path = file.nextFreePath('word/media/image1.png');
file.addPart(fig4Path, fig4Bytes, 'image/png');
const fig4RelId = file.addRelationship(file.mainPart, 'image', fig4Path);
const fig4Cx = 5400000;
const fig4Cy = Math.round((fig4Cx * 2176) / 3368); // 3488836 EMU
console.log(`[fig4] Added ${fig4Path} (${fig4RelId}), cx=${fig4Cx}, cy=${fig4Cy}`);

// 3. Update 二、1. 总述 (P90)
{
  const p = findUniqueParagraph('结合实体投票选表与外键最短路径桥接');
  replacePlainParagraph(
    p,
    getText(p).replace(
      '结合实体投票选表与外键最短路径桥接',
      '结合实体投票选表与语义反馈驱动的外键路径自适应检索',
    ),
  );
  console.log('[P90] Updated overview paragraph');
}

// 4. Update 二、1.（2）正文 (P98)
{
  const oldSeg = '然后，在候选表之间不连通时，沿外键图做广度优先搜索，把最短路径上的中间表作为桥接表补入。';
  const newSeg =
    '然后，针对多表关联中可能存在的等长路径语义歧义与非最短有效路径遗漏问题，提出语义反馈驱动的外键路径自适应检索机制：在候选表之间不连通时，从最短连接距离出发按跳数分层搜索，依托完整表卡片在独立会话中判别候选路径的业务语义完整性，并利用缺失语义与外键图局部表目录匹配动态引导搜索方向与深度，补入符合查询意图的桥接表。';
  const p = findUniqueParagraph(oldSeg);
  replacePlainParagraph(p, getText(p).replace(oldSeg, newSeg));
  console.log('[P98] Updated Section 2.1(2) paragraph');
}

// 5. Update 三、1.（2）(P133, preserving all 5 m:oMath nodes!) + insert new paragraph, Figure 4, caption, SQL gen paragraph
{
  const p133 = findUniqueParagraph('为平滑常数。该方法仅依赖排序位置进行倒数排名融合');
  const maths = Array.from(p133.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === M_NS && n.localName === 'oMath',
  );
  if (maths.length !== 5) {
    throw new Error(`Expected 5 m:oMath elements in P133, found ${maths.length}`);
  }
  const lastMath = maths[maths.length - 1];
  const toRemove = [];
  let seenLast = false;
  for (const node of Array.from(p133.childNodes)) {
    if (seenLast) toRemove.push(node);
    if (node === lastMath) seenLast = true;
  }
  for (const n of toRemove) p133.removeChild(n);
  p133.appendChild(
    makeBodyRun(
      '为平滑常数。该方法仅依赖排序位置进行倒数排名融合，对不同检索通道的分数尺度不敏感，可有效抑制长尾弱相关实体的噪声累加。随后按得分选取不超过最大表数且不低于最高分一定比例的候选表。',
    ),
  );

  const pMechanism = makeBodyParagraph(
    '针对多表关联中传统最短路径搜索易出现等长路径语义歧义及遗漏非最短有效路径的问题，本文在选表之后进一步设计语义反馈驱动的外键路径自适应检索机制，如图4所示。首先，以得分最高的核心表所在连通分量为锚点，在外键图上计算其与其余未连通目标表的最短连接距离，按路径跳数分层管理候选路径，优先选取当前深度的候选路径，避免一次性枚举全部路径带来过高推理开销；单表查询或存在唯一单跳直连路径时则直接跳过迭代。其次，调取当前候选路径所涉数据表的完整表卡片，在独立的大语言模型推理会话中结合原始用户问题开展业务语义完整性判别，输出当前路径是否满足查询意图以及尚未覆盖的缺失业务语义。若判别满足语义要求，则立即终止搜索并返回有效连接路径；若不满足，则依据外键图拓扑约束筛选起止表之间限定跳数范围内的可达中间表，构建仅包含表名、中文名称与简要业务用途的轻量级局部数据表目录，将缺失业务语义与局部表目录进行匹配以定位潜在关键中间表，动态提升经过该节点的候选路径搜索优先级。随后优先在当前深度内探索未验证的相关路径，当前深度不存在有效路径时再递增搜索深度；若缺失语义未能定位有效中间表，则回退至常规有界路径搜索；若达到最大搜索跳数或判别轮数上限仍未找到有效路径，则显式标注关联信息不足而非臆造连接。',
  );
  const pFig4 = makeDrawingParagraph(fig4RelId, fig4Cx, fig4Cy, 4, 'fig4_fk_path.png');
  const pCap4 = makeCaptionParagraph('图4 语义反馈驱动的外键路径自适应检索方案');
  const pSqlGen = makeBodyParagraph(
    '最后，在路径语义判别与SQL生成之间实施上下文隔离：仅将最终确定的目标表卡片、必要桥接表卡片以及表间连接条件送入大模型，避免判别过程中的无关候选路径干扰，在面向MySQL 8.0的约束式提示下（限定仅使用卡片内字段、按编码取值过滤并仅生成只读查询语句）生成最终SQL。',
  );

  const parent = p133.parentNode;
  const nextSibling = p133.nextSibling;
  for (const node of [pMechanism, pFig4, pCap4, pSqlGen]) {
    parent.insertBefore(node, nextSibling);
  }
  console.log('[P133+] Preserved 5 m:oMath nodes and inserted adaptive FK path mechanism + Figure 4 + SQL gen paragraph');
}

// 6. Renumber old Figure 4 -> Figure 5 (P135 & P137)
{
  const pRef = findUniqueParagraph('智能体架构如图4所示，自下而上分为四层：');
  replacePlainParagraph(pRef, getText(pRef).replace('如图4所示', '如图5所示'));
  const pCap = findUniqueParagraph('图4 运营商客服智能体架构');
  replacePlainParagraph(pCap, getText(pCap).replace('图4 ', '图5 '));
  console.log('[Fig4->Fig5] Renumbered agent architecture figure reference and caption');
}

// 7. Update 三、2. 实验方法与可行性分析 (P144 & P145)
{
  const p144 = findUniqueParagraph('（实体投票选表、外键路径桥接与精简表卡片构建）');
  replacePlainParagraph(
    p144,
    getText(p144).replace(
      '（实体投票选表、外键路径桥接与精简表卡片构建）',
      '（实体投票选表、语义反馈驱动的外键路径自适应检索与精简表卡片构建）',
    ),
  );
  const p145 = findUniqueParagraph('以选表召回率与精确率、SQL执行准确率、上下文token消耗量及端到端响应时延为核心评测指标');
  const p145Updated = getText(p145)
    .replace(
      '以选表召回率与精确率、SQL执行准确率、上下文token消耗量及端到端响应时延为核心评测指标',
      '以选表召回率与精确率、关联路径准确率、SQL执行准确率、上下文token消耗量及端到端响应时延为核心评测指标',
    )
    .replace(
      '实体投票选表及桥接表补全等模块对智能体性能的提升作用',
      '实体投票选表及语义反馈驱动的外键路径自适应检索（并与无桥接、传统BFS最短路径桥接对比）等模块对智能体性能的提升作用',
    );
  replacePlainParagraph(p145, p145Updated);
  console.log('[P144-P145] Updated experimental steps and evaluation metrics');
}

// 8. Update 四、创新之处 2. (P154)
{
  const oldEnd =
    '再通过实体投票选表和外键路径补全桥接表，只把必要的表卡片和连接条件交给大模型，减少了大模型的上下文，同时提高模型的注意力和准确性。';
  const newEnd =
    '再通过实体投票选表与语义反馈驱动的外键路径自适应检索补全符合业务意图的桥接表，借助完整表卡片的独立语义判别与缺失语义反馈动态调整搜索方向和深度，解决等长路径歧义及非最短有效路径遗漏问题，并经上下文隔离只把必要的表卡片和连接条件交给大模型，在压缩上下文规模的同时提高模型的注意力与多表关联准确性。';
  const p154 = findUniqueParagraph(oldEnd);
  replacePlainParagraph(p154, getText(p154).replace(oldEnd, newEnd));
  console.log('[P154] Updated Innovation 2');
}

await save('outputs/开题报告-第五稿.docx', file);
console.log('Saved outputs/开题报告-第五稿.docx successfully.');
