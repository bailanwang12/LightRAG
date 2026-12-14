import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第三稿.docx';

const NEW_P122 =
  '本体构建流程如图2所示，分为三步。一是初始本体生成：解析业务库DDL中的表结构、主键及字段注释，先按规则映射建立保底结构以确保全部字段不遗漏，再按表间依赖关系对表排序，借鉴迭代式语义增强机制逐表生成初始OWL片段，使表对应类、普通字段对应数据属性、外键对应对象属性，并为每个元素附加来源标注以支持溯源。二是语义补充与结构收敛：结合物联网客服领域语境为缺失中文名的表和字段补充中文名称与业务说明，同时与源DDL注释逐列比对以补录可能丢失的编码取值含义，形成可人工审阅的语义增强清单；并将自动化映射中零星产生的冗余枚举类、记录子集类统一归并至对应字段说明和表卡片中，保证每个类与真实物理表一一对应，维持紧凑的表和字段两层结构。三是外键补全与校验：输出候选外键清单与表和字段覆盖报告，人工审核模型推断的外键并手动补充未显式声明的对象属性，最后开展覆盖率与一致性校验，确保表间关联完整准确。';

const NEW_P126_BEFORE_T =
  '知识检索增强流程如图3所示。离线部分按确定性模板将本体实例化：类和数据属性分别转化为表实体和字段实体，对象属性转化为表间外键关系，同时为每张表生成包含用途、主键、字段编码说明与关联关系的独立表卡片，分别存入Neo4j图数据库、向量库和表卡片库；构建索引时仅保留高区分度的外键语义关系向量，剔除审计类冗余字段的实体化干扰。在线部分先从客服自然语言问题中提取细粒度实体关键词和粗粒度主题关键词，在向量空间中分别触发实体层与关系层检索，再依托本体从属与外键关系对召回结果进行归并与去噪。选表时，每个命中实体为所属的表投票，表';

const NEW_P128_AFTER_K =
  '为平滑常数。该方法仅依赖排序位置进行倒数排名融合，对不同检索通道的分数尺度不敏感，可有效抑制长尾弱相关实体的噪声累加。随后按得分选取不超过最大表数且不低于最高分一定比例的候选表；若候选表之间不连通，则沿外键图在限定跳数内做广度优先搜索补入最短路径上的桥接表，对仍无法连通的表显式标注缺口而非臆造关联。最后仅将选中表的表卡片与连接条件送入大模型，在面向MySQL 8.0的约束式提示下（限定仅使用卡片内字段、按编码取值过滤并仅生成只读查询语句）生成最终SQL。';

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

function makeRun(doc, text) {
  const r = makeEl(doc, 'r');
  const rPr = makeEl(doc, 'rPr');
  rPr.appendChild(makeEl(doc, 'rFonts', { ascii: 'Times New Roman', hAnsi: 'Times New Roman' }));
  rPr.appendChild(makeEl(doc, 'sz', { val: '24' }));
  r.appendChild(rPr);
  const t = makeEl(doc, 't', /^\s|\s$/.test(text) ? { 'xml:space': 'preserve' } : {});
  t.textContent = text;
  r.appendChild(t);
  return r;
}

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);
const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

// 1. Update P122
const p122 = paragraphs.find((p) => getParagraphText(p).trim().startsWith('本体构建流程如图2所示'));
if (!p122) throw new Error('Could not find P122');
const p122OldLen = getParagraphText(p122).trim().length;
for (const node of Array.from(p122.childNodes)) {
  if (!(node.nodeType === 1 && node.localName === 'pPr')) {
    p122.removeChild(node);
  }
}
p122.appendChild(makeRun(doc, NEW_P122));
console.log(`P122 length: ${p122OldLen} -> ${NEW_P122.length} (+${NEW_P122.length - p122OldLen})`);

// 2. Update P126 (preserving its m:oMath for 't' and trailing '的得分为：')
const p126 = paragraphs.find((p) => getParagraphText(p).trim().startsWith('知识检索增强流程如图3所示'));
if (!p126) throw new Error('Could not find P126');
const p126OldLen = getParagraphText(p126).trim().length;
const p126Math = Array.from(p126.childNodes).find((n) => n.nodeType === 1 && n.namespaceURI === M_NS && n.localName === 'oMath');
if (!p126Math) throw new Error('Could not find m:oMath in P126');
// Remove all runs before p126Math, insert one clean run before p126Math
const beforeMath = [];
for (const node of Array.from(p126.childNodes)) {
  if (node === p126Math) break;
  if (!(node.nodeType === 1 && node.localName === 'pPr')) {
    beforeMath.push(node);
  }
}
for (const n of beforeMath) p126.removeChild(n);
p126.insertBefore(makeRun(doc, NEW_P126_BEFORE_T), p126Math);
const p126NewLen = getParagraphText(p126).trim().length + 1; // +1 for 't' inside oMath
console.log(`P126 length: ~${p126OldLen + 1} -> ~${p126NewLen} (+${p126NewLen - p126OldLen - 1})`);

// 3. Update P128 (preserving all 5 m:oMath elements up to 'k', replacing only runs after the last m:oMath)
const p128 = paragraphs.find((p) => getParagraphText(p).trim().includes('为平滑常数。该方法'));
if (!p128) throw new Error('Could not find P128');
const p128OldLen = getParagraphText(p128).trim().length;
const p128Maths = Array.from(p128.childNodes).filter((n) => n.nodeType === 1 && n.namespaceURI === M_NS && n.localName === 'oMath');
if (p128Maths.length !== 5) throw new Error(`Expected 5 m:oMath in P128, found ${p128Maths.length}`);
const lastMath = p128Maths[p128Maths.length - 1];
const afterLastMath = [];
let seenLast = false;
for (const node of Array.from(p128.childNodes)) {
  if (seenLast) afterLastMath.push(node);
  if (node === lastMath) seenLast = true;
}
for (const n of afterLastMath) p128.removeChild(n);
p128.appendChild(makeRun(doc, NEW_P128_AFTER_K));
const p128NewLen = getParagraphText(p128).trim().length;
console.log(`P128 w:t length: ${p128OldLen} -> ${p128NewLen} (+${p128NewLen - p128OldLen})`);

await save(DOC_PATH, file);
