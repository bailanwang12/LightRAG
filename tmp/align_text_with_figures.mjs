import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = 'outputs/开题报告-第三稿.docx';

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

function replacePlainParagraphText(doc, p, newText) {
  // Clone first w:rPr if present to preserve exact font/size/styling
  const existingRPr = p.getElementsByTagNameNS(W_NS, 'rPr')[0];
  let rPrClone;
  if (existingRPr) {
    rPrClone = existingRPr.cloneNode(true);
  } else {
    rPrClone = makeEl(doc, 'rPr');
    rPrClone.appendChild(makeEl(doc, 'rFonts', { ascii: 'Times New Roman', hAnsi: 'Times New Roman' }));
    rPrClone.appendChild(makeEl(doc, 'sz', { val: '24' }));
  }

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

  const r = makeEl(doc, 'r');
  r.appendChild(rPrClone);
  const t = makeEl(doc, 't', /^\s|\s$/.test(newText) ? { 'xml:space': 'preserve' } : {});
  t.textContent = newText;
  r.appendChild(t);
  p.appendChild(r);
}

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);
const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

const PLAIN_REPLACEMENTS = [
  {
    label: 'P87 (图1下方导读段)',
    match: (t) => t.startsWith('首先，针对业务库语义晦涩、外键缺失的问题'),
    transform: (t) =>
      t
        .replace(/“表[—\-]字段”/g, '表和字段')
        .replace('针对原生检索增强上下文冗余与关联表漏召回问题', '针对现有文档型检索增强上下文冗余与关联表漏召回问题'),
  },
  {
    label: 'P91 (研究内容1第一段)',
    match: (t) => t.startsWith('运营商客服业务场景的关系型数据库关系错综复杂'),
    transform: (t) => t.replace(/“表[—\-]字段”/g, '表和字段'),
  },
  {
    label: 'P92 (研究内容1第二段)',
    match: (t) => t.startsWith('在此基础上，围绕下游检索与SQL生成需求'),
    transform: (t) => t.replace(/“表[—\-]字段”/g, '表和字段'),
  },
  {
    label: 'P107 (研究目标)',
    match: (t) => t.startsWith('首先，使本体覆盖业务库的全部表和字段'),
    transform: (t) => t.replace('上下文规模比原生方法减少80%以上', '上下文规模比现有文档型图检索方法减少80%以上'),
  },
  {
    label: 'P111 (关键科学问题1)',
    match: (t) => t.startsWith('业务库的语义分散在注释和人员经验中'),
    transform: (t) => t.replace(/“表[—\-]字段”/g, '表和字段'),
  },
  {
    label: 'P122 (研究方案1本体构建)',
    match: (t) => t.startsWith('本体构建流程如图2所示'),
    transform: (t) =>
      t
        .replace('二是两层结构收敛与语义补充：', '二是语义补充与结构收敛：')
        .replace(/“表[—\-]字段”/g, '表和字段'),
  },
  {
    label: 'P146 (创新点1)',
    match: (t) => t.startsWith('本文针对运营商客服业务场景关系型库关系错综复杂'),
    transform: (t) =>
      t.replace(
        '设计表和字段的两层本体结构，为表和字段补充中文名称和业务说明',
        '通过两层结构收敛设计紧凑的表和字段两层本体结构，将冗余的枚举类与记录子集类归并至对应字段说明中，同时为表和字段补充中文名称、业务说明及编码取值含义'
      ),
  },
  {
    label: 'P154 (研究基础)',
    match: (t) => t.startsWith('本人参与了物联网连接管理平台智能体项目的建设'),
    transform: (t) =>
      t.replace(
        '开发了本体到知识图谱的转换工具，已将79张业务表的本体实例化为知识图谱',
        '开发了本体实例化工具，已将79张业务表的本体实例化为检索图谱'
      ),
  },
];

for (const item of PLAIN_REPLACEMENTS) {
  const hits = paragraphs.filter((p) => item.match(getParagraphText(p).trim()));
  if (hits.length !== 1) {
    throw new Error(`Expected 1 match for ${item.label}, found ${hits.length}`);
  }
  const orig = getParagraphText(hits[0]);
  const updated = item.transform(orig);
  if (updated === orig) {
    throw new Error(`No change applied for ${item.label}`);
  }
  replacePlainParagraphText(doc, hits[0], updated);
  console.log(`Updated ${item.label}`);
}

// Special handling for P126 (contains m:oMath): modify w:t in-place to preserve equation
const p126Hits = paragraphs.filter((p) => getParagraphText(p).trim().startsWith('知识检索增强流程如图3所示'));
if (p126Hits.length !== 1) {
  throw new Error(`Expected 1 match for P126, found ${p126Hits.length}`);
}
let p126Changed = false;
for (const tNode of Array.from(p126Hits[0].getElementsByTagNameNS(W_NS, 't'))) {
  if ((tNode.textContent || '').includes('低层和高层关键词')) {
    tNode.textContent = tNode.textContent.replace('低层和高层关键词', '细粒度实体关键词和粗粒度主题关键词');
    p126Changed = true;
  }
}
if (!p126Changed) {
  throw new Error('Could not find "低层和高层关键词" in P126');
}
console.log('Updated P126 (preserving m:oMath)');

await save(DOC_PATH, file);
