import { readFileSync } from 'node:fs';
import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const WP_NS = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const A_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';
const IMG_PATH = '/Users/wangtao/project/LightRAG/tmp/v7_fig3_user.png';

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(node) {
  return Array.from(node.getElementsByTagNameNS(W_NS, 't'))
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

function setRunText(run, newText) {
  const ts = Array.from(run.getElementsByTagNameNS(W_NS, 't'));
  if (ts.length === 0) throw new Error('Run has no w:t node');
  ts[0].textContent = newText;
  if (/^\s|\s$/.test(newText)) {
    ts[0].setAttributeNS(XML_NS, 'xml:space', 'preserve');
  } else if (ts[0].hasAttributeNS(XML_NS, 'space')) {
    ts[0].removeAttributeNS(XML_NS, 'space');
  }
  for (let i = 1; i < ts.length; i++) {
    ts[i].parentNode.removeChild(ts[i]);
  }
}

function replaceRunContaining(p, needle, newText) {
  const runs = Array.from(p.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
  );
  const hits = runs.filter((r) => getText(r).includes(needle));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 direct w:r containing "${needle}", found ${hits.length}`);
  }
  setRunText(hits[0], newText);
}

function replacePlainParagraphSubstring(needle, oldSub, newSub) {
  const p = findUniqueParagraph(needle);
  if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) throw new Error('Has hyperlinks');
  if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) throw new Error('Has oMath');
  const full = getText(p);
  if (!full.includes(oldSub)) {
    throw new Error(`Substring "${oldSub}" not found in paragraph "${needle}"`);
  }
  const updated = full.replace(oldSub, newSub);
  const runs = Array.from(p.childNodes).filter(
    (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
  );
  const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
  const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
  for (const r of runs) p.removeChild(r);
  const newR = doc.createElementNS(W_NS, 'w:r');
  if (rPrClone) newR.appendChild(rPrClone);
  const newT = doc.createElementNS(W_NS, 'w:t');
  if (/^\s|\s$/.test(updated)) newT.setAttributeNS(XML_NS, 'xml:space', 'preserve');
  newT.textContent = updated;
  newR.appendChild(newT);
  p.appendChild(newR);
}

// 1. Replace embedded 图3 image right before caption
{
  const capP = findUniqueParagraph('图3 语义引导的隐含外键发现方案');
  let prev = capP.previousSibling;
  while (prev && prev.nodeType !== 1) prev = prev.previousSibling;
  if (!prev) throw new Error('No previous element before 图3 caption');

  const vmlNodes = Array.from(prev.getElementsByTagName('*')).filter((el) => el.localName === 'imagedata');
  const blipNodes = Array.from(prev.getElementsByTagNameNS(A_NS, 'blip'));
  const rels = file.relationships(file.mainPart);

  const pngBytes = readFileSync(IMG_PATH);
  const newPath = file.nextFreePath('word/media/image1.png');
  file.addPart(newPath, pngBytes, 'image/png');
  const newRelId = file.addRelationship(file.mainPart, 'image', newPath);

  const wPx = 3944;
  const hPx = 1968;

  if (vmlNodes.length === 1) {
    const oldRelId = vmlNodes[0].getAttributeNS(R_NS, 'id');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve rel ${oldRelId}`);
    vmlNodes[0].setAttributeNS(R_NS, 'r:id', newRelId);
    const shape = vmlNodes[0].parentNode;
    if (shape && shape.localName === 'shape') {
      const style = shape.getAttribute('style') || '';
      const wMatch = style.match(/width:([0-9.]+)pt/);
      const wPt = wMatch ? parseFloat(wMatch[1]) : 438.5;
      const hPt = ((wPt * hPx) / wPx).toFixed(2);
      const updated = style.replace(/height:[0-9.]+pt/, `height:${hPt}pt`);
      shape.setAttribute('style', updated);
      console.log(`[fig3-vml] Kept width:${wPt}pt, set height:${hPt}pt`);
    }
    file.removeRelationship(file.mainPart, oldRel.id);
    file.removePart(oldRel.target);
    console.log(`[fig3] Replaced ${oldRel.target} -> ${newPath}`);
  } else if (blipNodes.length === 1) {
    const oldRelId = blipNodes[0].getAttributeNS(R_NS, 'embed');
    const oldRel = rels.find((r) => r.id === oldRelId);
    if (!oldRel) throw new Error(`Could not resolve rel ${oldRelId}`);
    blipNodes[0].setAttributeNS(R_NS, 'r:embed', newRelId);
    const extents = Array.from(prev.getElementsByTagNameNS(WP_NS, 'extent'));
    const cx = extents[0] ? parseInt(extents[0].getAttribute('cx'), 10) : 5600000;
    const cy = Math.round((cx * hPx) / wPx);
    for (const ext of extents) {
      ext.setAttribute('cx', String(cx));
      ext.setAttribute('cy', String(cy));
    }
    for (const ext of Array.from(prev.getElementsByTagNameNS(A_NS, 'ext'))) {
      ext.setAttribute('cx', String(cx));
      ext.setAttribute('cy', String(cy));
    }
    file.removeRelationship(file.mainPart, oldRel.id);
    file.removePart(oldRel.target);
    console.log(`[fig3] Replaced ${oldRel.target} -> ${newPath}`);
  } else {
    throw new Error('Could not locate 图3 image node');
  }
}

// 2. Update P130 (preserving all 4 inline m:oMath elements R, A, S, B untouched)
{
  const p130 = findUniqueParagraph('首先，在业务语义与条件识别阶段');
  replaceRunContaining(
    p130,
    '首先，在业务语义与条件识别阶段',
    '首先，在结构与语义信息获取阶段，解析业务库SQL表结构与字段注释，提取字段命名、数据类型、主键信息、索引信息与注释信息，为后续关联识别提供结构与语义基础。其次，在隐含关联的识别分类阶段，先基于命名模式、数据类型兼容、主键与索引特征以及注释中的枚举编码与条件描述开展规则匹配，生成初始候选关联并筛选潜在判别字段；随后结合表业务描述、同表相关字段及注释构建局部语义上下文，由大语言模型开展语义推断，补全规则难以覆盖的隐含关联并消除字段命名歧义；在此基础上划分引用类型，将候选关联归为普通引用关系、特殊业务值引用（如默认取值',
  );
  replaceRunContaining(
    p130,
    '其次，在分支包含依赖检测阶段',
    '表示通用配置而非指向具体记录）与多类型条件引用（如同一对象标识字段随类型字段取值不同而分别指向企业、套餐或物联网卡等不同目标表）三类，并将自然语言描述的业务规则转化为结构化条件谓词。再次，在包含依赖公式验证阶段，结合数据库脱敏统计信息对候选关联开展数据层验证。包含依赖用于刻画关系数据库中两张表字段取值集合之间的包含关系，是外键约束在数据层面最直接的必要特征：若源表',
  );
  replaceRunContaining(p130, '）进行检测：', '）进行验证：');
  console.log('[P130] Synced with user-modified 图3 (3 stages + math preserved)');
}

// 3. Update P132 (preserving all 15 inline m:oMath elements untouched)
{
  const p132 = findUniqueParagraph('依据第一阶段识别的引用类型，分支检测通过设定不同条件谓词');
  replaceRunContaining(
    p132,
    '依据第一阶段识别的引用类型',
    '，以容忍少量历史脏数据或抽样误差）。依据第二阶段划分的引用类型，针对三类引用分别设定条件谓词',
  );
  replaceRunContaining(
    p132,
    '，直接开展全量包含依赖检测；对特殊业务值引用，令',
    '，直接开展全量包含依赖验证；对特殊业务值引用，令',
  );
  replaceRunContaining(
    p132,
    '），仅检测剩余有效取值的条件包含依赖；对多类型条件引用，令',
    '），仅验证剩余有效取值的条件包含依赖；对多类型条件引用，令',
  );
  replaceRunContaining(
    p132,
    '最后，在关联审核与确认阶段，依据包含依赖检测结果生成候选外键清单',
    '按判别条件将记录划分子集，分别验证各子集到对应目标表主键的条件包含依赖；若在部分场景下无法获取统计信息，则回退至基于业务语义的候选推荐模式。通过条件包含度公式验证的关联将输出为候选隐含外键与关联条件，完整记录关联字段、引用类型、生效条件、语义依据及包含度等信息；随后交由业务人员审核确认，核验关联关系的真实性及适用条件，形成经审核的表间依赖关系与关联条件约束，为后续迭代式本体生成与对象属性构建提供可靠依据。',
  );
  console.log('[P132] Synced branch validation and output/review handoff (all math preserved)');
}

// 4. Sync cross-references in P93, P126, P163 for consistent terminology
replacePlainParagraphSubstring(
  '一是语义引导的隐含外键发现，针对业务库广泛存在的普通引用',
  '融合规则匹配、大语言模型业务语义识别与数据库条件包含依赖检测',
  '融合规则匹配、大语言模型语义推断与条件包含依赖公式验证',
);
replacePlainParagraphSubstring(
  '一是隐含外键发现：解析业务库SQL表结构和字段注释',
  '开展语义引导的条件包含依赖检测',
  '开展语义引导的条件包含依赖验证',
);
replacePlainParagraphSubstring(
  '首先，提出语义引导的隐含外键发现方法，融合命名与注释规则匹配',
  '融合命名与注释规则匹配、局部语义上下文构建、大语言模型业务语义识别与分支条件包含依赖检测，有效处理普通引用、',
  '融合结构与语义信息获取、规则匹配与大语言模型语义推断以及条件包含依赖公式验证，有效处理普通引用关系、',
);
console.log('[P93/P126/P163] Synced terminology with user-modified 图3');

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
