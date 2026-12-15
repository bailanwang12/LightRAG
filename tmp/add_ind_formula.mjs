import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第六稿.docx';
const file = await openOfficeFile(DOC_PATH);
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
    else if (k.startsWith('m:')) el.setAttributeNS(M_NS, k, v);
    else el.setAttribute(k, v);
  }
  return el;
}

function wRun(text) {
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

function wTabRun() {
  const r = makeEl(W_NS, 'w:r');
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Times New Roman', 'w:hAnsi': 'Times New Roman' }));
  rPr.appendChild(makeEl(W_NS, 'w:sz', { 'w:val': '24' }));
  r.appendChild(rPr);
  r.appendChild(makeEl(W_NS, 'w:tab'));
  return r;
}

function mCtrlPr() {
  const ctrl = makeEl(M_NS, 'm:ctrlPr');
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Cambria Math', 'w:hAnsi': 'Cambria Math' }));
  ctrl.appendChild(rPr);
  return ctrl;
}

function mRun(text, plain = false) {
  const mr = makeEl(M_NS, 'm:r');
  if (plain) {
    const mrPr = makeEl(M_NS, 'm:rPr');
    mrPr.appendChild(makeEl(M_NS, 'm:sty', { 'm:val': 'p' }));
    mr.appendChild(mrPr);
  }
  const rPr = makeEl(W_NS, 'w:rPr');
  rPr.appendChild(makeEl(W_NS, 'w:rFonts', { 'w:ascii': 'Cambria Math', 'w:hAnsi': 'Cambria Math' }));
  rPr.appendChild(makeEl(W_NS, 'w:sz', { 'w:val': '24' }));
  mr.appendChild(rPr);
  const mt = makeEl(M_NS, 'm:t', /^\s|\s$/.test(text) ? { 'xml:space': 'preserve' } : {});
  mt.textContent = text;
  mr.appendChild(mt);
  return mr;
}

function mSub(baseNodes, subNodes) {
  const s = makeEl(M_NS, 'm:sSub');
  const pr = makeEl(M_NS, 'm:sSubPr');
  pr.appendChild(mCtrlPr());
  s.appendChild(pr);
  const e = makeEl(M_NS, 'm:e');
  for (const n of baseNodes) e.appendChild(n);
  const sub = makeEl(M_NS, 'm:sub');
  for (const n of subNodes) sub.appendChild(n);
  s.appendChild(e);
  s.appendChild(sub);
  return s;
}

function mDelim(children, beg = null, end = null) {
  const d = makeEl(M_NS, 'm:d');
  const pr = makeEl(M_NS, 'm:dPr');
  if (beg !== null) pr.appendChild(makeEl(M_NS, 'm:begChr', { 'm:val': beg }));
  if (end !== null) pr.appendChild(makeEl(M_NS, 'm:endChr', { 'm:val': end }));
  pr.appendChild(mCtrlPr());
  d.appendChild(pr);
  const e = makeEl(M_NS, 'm:e');
  for (const c of children) e.appendChild(c);
  d.appendChild(e);
  return d;
}

function mFrac(numNodes, denNodes) {
  const f = makeEl(M_NS, 'm:f');
  const pr = makeEl(M_NS, 'm:fPr');
  pr.appendChild(mCtrlPr());
  f.appendChild(pr);
  const num = makeEl(M_NS, 'm:num');
  for (const n of numNodes) num.appendChild(n);
  const den = makeEl(M_NS, 'm:den');
  for (const n of denNodes) den.appendChild(n);
  f.appendChild(num);
  f.appendChild(den);
  return f;
}

function oMath(nodes) {
  const om = makeEl(M_NS, 'm:oMath');
  for (const n of nodes) om.appendChild(n);
  return om;
}

function buildPiSigma(tableChar, colChar) {
  return [
    mSub([mRun('π')], [mRun(colChar)]),
    mDelim([
      mSub([mRun('σ')], [mRun('φ')]),
      mDelim([mRun(tableChar)]),
    ]),
  ];
}

function buildPiSimple(tableChar, colChar) {
  return [
    mSub([mRun('π')], [mRun(colChar)]),
    mDelim([mRun(tableChar)]),
  ];
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

// 1. Find P127 (图3 mechanism paragraph)
const targetHits = paragraphs.filter((p) =>
  getText(p).includes('本文设计语义引导的隐含外键发现方案，如图3所示。'),
);
if (targetHits.length !== 1) {
  throw new Error(`Expected 1 paragraph for 图3 mechanism, found ${targetHits.length}`);
}
const p127 = targetHits[0];

// Replace p127 contents with Paragraph A (lead-in + stage ① + definition of 包含依赖)
for (const child of Array.from(p127.childNodes)) {
  if (child.nodeType === 1 && child.localName !== 'pPr') {
    p127.removeChild(child);
  }
}

const pAChildren = [
  wRun(
    '针对运营商业务库缺乏显式外键约束，且单靠大模型语义猜测易产生误判、传统全量包含依赖检测又因特殊默认值与多类型条件引用而失效的问题，本文设计语义引导的隐含外键发现方案，如图3所示。首先，在语义与条件识别阶段，依据业务库DDL与字段注释中的命名特征、数据类型及表间上下文生成候选关联字段集合，由大语言模型开展业务语义与关联条件识别，将候选关联划分为普通引用关系、特殊业务值引用（如默认取值0表示通用配置而非指向具体记录）与多类型条件引用（如同一对象标识字段随类型字段取值不同而分别指向企业、套餐或物联网卡等不同目标表）三类，并提取相应的过滤规则或判别条件。其次，在分支包含依赖检测阶段，引入包含依赖检测对候选关联开展数据层验证。包含依赖用于刻画关系数据库中两张表字段取值集合之间的包含关系，是外键约束在数据层面最直接的必要特征：若源表',
  ),
  oMath([mRun('R')]),
  wRun('的字段'),
  oMath([mRun('A')]),
  wRun('逻辑引用目标表'),
  oMath([mRun('S')]),
  wRun('的主键字段'),
  oMath([mRun('B')]),
  wRun(
    '，则源字段的有效非空取值集合应当被目标主键取值集合所包含。为统一刻画普通引用与带过滤或分支条件的隐含引用，本文基于数据库脱敏统计信息定义条件包含度并按式（1）进行检测：',
  ),
];
for (const n of pAChildren) p127.appendChild(n);

// 2. Build Paragraph B: Display Formula (1) with center + right tab stops inside tbl3 (width 9614 dxa -> inner ~9398 dxa)
const pEq1 = makeEl(W_NS, 'w:p');
const eq1PPr = makeEl(W_NS, 'w:pPr');
const tabs = makeEl(W_NS, 'w:tabs');
tabs.appendChild(makeEl(W_NS, 'w:tab', { 'w:val': 'center', 'w:pos': '4700' }));
tabs.appendChild(makeEl(W_NS, 'w:tab', { 'w:val': 'right', 'w:pos': '9390' }));
eq1PPr.appendChild(tabs);
eq1PPr.appendChild(makeEl(W_NS, 'w:spacing', { 'w:line': '360', 'w:lineRule': 'auto' }));
pEq1.appendChild(eq1PPr);

const eq1Math = oMath([
  mRun('Inc', true),
  mDelim([
    mRun('R'),
    mRun('.', true),
    mRun('A'),
    mRun('→', true),
    mRun('S'),
    mRun('.', true),
    mRun('B'),
    mRun('|', true),
    mRun('φ'),
  ]),
  mRun('=', true),
  mFrac(
    [
      mDelim(
        [
          ...buildPiSigma('R', 'A'),
          mRun('∩', true),
          ...buildPiSimple('S', 'B'),
        ],
        '|',
        '|',
      ),
    ],
    [mDelim(buildPiSigma('R', 'A'), '|', '|')],
  ),
  mRun('≥', true),
  mRun('τ'),
]);

pEq1.appendChild(wTabRun());
pEq1.appendChild(eq1Math);
pEq1.appendChild(wTabRun());
pEq1.appendChild(wRun('（1）'));

// 3. Build Paragraph C: Formula symbol definitions + 3-branch specialization + fallback + closing sentence
const pC = makeEl(W_NS, 'w:p');
const pCPPr = makeEl(W_NS, 'w:pPr');
pCPPr.appendChild(makeEl(W_NS, 'w:spacing', { 'w:line': '360', 'w:lineRule': 'auto' }));
pC.appendChild(pCPPr);

const pCChildren = [
  wRun('其中，'),
  oMath([mSub([mRun('σ')], [mRun('φ')]), mDelim([mRun('R')])]),
  wRun('表示源表'),
  oMath([mRun('R')]),
  wRun('中满足条件谓词'),
  oMath([mRun('φ')]),
  wRun('的记录子集，'),
  oMath([mSub([mRun('π')], [mRun('A')]), mDelim([mRun('·', true)])]),
  wRun('与'),
  oMath([mSub([mRun('π')], [mRun('B')]), mDelim([mRun('·', true)])]),
  wRun('分别表示字段'),
  oMath([mRun('A')]),
  wRun('与主键字段'),
  oMath([mRun('B')]),
  wRun('的非空去重取值集合，'),
  oMath([mDelim([mRun('·', true)], '|', '|')]),
  wRun('表示集合基数，'),
  oMath([mRun('τ')]),
  wRun('为包含度阈值（接近1，以容忍少量历史脏数据或抽样误差）。依据第一阶段识别的引用类型，分支检测通过设定不同条件谓词'),
  oMath([mRun('φ')]),
  wRun('实现差异化验证：对普通引用关系，取'),
  oMath([mRun('φ'), mRun('=', true), mRun('True', true)]),
  wRun('，直接开展全量包含依赖检测；对特殊业务值引用，令'),
  oMath([mRun('φ')]),
  wRun('过滤语义识别出的特殊业务取值（如'),
  oMath([mRun('A'), mRun('≠', true), mRun('0', true)]),
  wRun('），仅检测剩余有效取值的条件包含依赖；对多类型条件引用，令'),
  oMath([mRun('φ')]),
  wRun(
    '按判别条件将记录划分子集，分别检测各子集到对应目标表主键的条件包含依赖；若在部分场景下无法获取统计信息，则回退至基于业务语义的候选推荐模式。最后，依据包含依赖检测结果直接输出隐含外键及其关联条件约束，并补全为本体中的对象属性与约束条件，从而直接支撑下游多表连接与SQL过滤条件生成。',
  ),
];
for (const n of pCChildren) pC.appendChild(n);

// Insert pEq1 and pC right after p127 (before 图3 drawing paragraph)
const parent = p127.parentNode;
const nextSibling = p127.nextSibling;
parent.insertBefore(pEq1, nextSibling);
parent.insertBefore(pC, nextSibling);
console.log('[P127+] Added 包含依赖 explanation, Formula (1), and symbol/branch explanation');

// 4. Renumber existing RRF equation (1) -> (2)
const rrfEqHits = paragraphs.filter(
  (p) =>
    p.getElementsByTagNameNS(M_NS, 'oMath').length === 1 &&
    getText(p).includes('（1）') &&
    p !== pEq1,
);
if (rrfEqHits.length !== 1) {
  throw new Error(`Expected 1 existing formula (1) to renumber, found ${rrfEqHits.length}`);
}
const rrfEq = rrfEqHits[0];
const tNodes = Array.from(rrfEq.getElementsByTagNameNS(W_NS, 't'));
let updatedNum = false;
for (const t of tNodes) {
  if (t.textContent === '1') {
    t.textContent = '2';
    updatedNum = true;
    break;
  }
}
if (!updatedNum) {
  throw new Error('Could not find "1" w:t node inside RRF equation paragraph');
}
console.log('[RRF Eq] Renumbered existing formula （1） -> （2）');

await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
