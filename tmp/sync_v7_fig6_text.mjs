import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const M_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
const XML_NS = 'http://www.w3.org/XML/1998/namespace';

const DOC_PATH = '/Users/wangtao/project/LightRAG/outputs/开题报告-第七稿.docx';

const file = await openOfficeFile(DOC_PATH);
const doc = file.editXml(file.mainPart);

function getText(node) {
  return Array.from(node.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('');
}

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));
const hits = paragraphs.filter((p) => getText(p).includes('本文在选表之后进一步设计语义反馈驱动的外键路径自适应检索机制，如图6所示'));
if (hits.length !== 1) {
  throw new Error(`Expected 1 paragraph for P144, found ${hits.length}`);
}

const p = hits[0];
if (p.getElementsByTagNameNS(W_NS, 'hyperlink').length > 0) throw new Error('Has hyperlinks');
if (p.getElementsByTagNameNS(M_NS, 'oMath').length > 0) throw new Error('Has oMath');

const newText = '针对多表关联中传统最短路径搜索易出现等长路径语义歧义及遗漏非最短有效路径的问题，本文在选表之后进一步设计语义反馈驱动的外键路径自适应检索机制，如图6所示。首先，以得分最高的核心表所在连通分量为锚点，依托本体中的表间外键关系计算其与其余未连通目标表的最短连接距离，开展分层路径搜索，按路径跳数分层管理并优先选取当前深度的候选路径，避免一次性枚举全部路径带来过高推理开销；单表查询或存在唯一单跳直连路径时则直接跳过迭代。其次，调取当前候选路径所涉数据表的完整表卡片，在独立的大语言模型推理会话中结合原始用户问题开展业务语义完整性判别，输出当前路径是否满足查询意图以及尚未覆盖的缺失业务语义。若判别满足语义要求，则立即终止搜索并返回有效连接路径与对应表卡片；若不满足，则依据本体拓扑约束筛选起止表之间限定跳数范围内的可达中间表，构建仅包含表名、中文名称与简要业务用途的轻量级局部表目录，开展局部表目录匹配以定位潜在关键中间表并据此调整搜索策略：动态提升经过该中间表的候选路径优先级，优先在当前深度内探索未验证的相关路径，当前深度不存在有效路径时再递增搜索深度；若缺失语义未能定位有效中间表，则回退至常规有界路径搜索；若达到最大判别轮次仍未找到有效路径，则显式标注关联信息不足而非臆造连接。';

const runs = Array.from(p.childNodes).filter(
  (n) => n.nodeType === 1 && n.namespaceURI === W_NS && n.localName === 'r',
);
const firstRPr = runs[0]?.getElementsByTagNameNS(W_NS, 'rPr')[0];
const rPrClone = firstRPr ? firstRPr.cloneNode(true) : null;
for (const r of runs) p.removeChild(r);

const newR = doc.createElementNS(W_NS, 'w:r');
if (rPrClone) newR.appendChild(rPrClone);
const newT = doc.createElementNS(W_NS, 'w:t');
if (/^\s|\s$/.test(newText)) newT.setAttributeNS(XML_NS, 'xml:space', 'preserve');
newT.textContent = newText;
newR.appendChild(newT);
p.appendChild(newR);

console.log('[P144] Updated Section 3.1(2) Fig 6 prose to match user-modified 图6');
await save(DOC_PATH, file);
console.log(`Saved ${DOC_PATH} successfully.`);
