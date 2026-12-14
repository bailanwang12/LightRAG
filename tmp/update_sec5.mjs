import { openOfficeFile, save } from 'droid:document';

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

const file = await openOfficeFile('outputs/开题报告-第三稿.docx');
const doc = file.editXml(file.mainPart);

const paragraphs = Array.from(doc.getElementsByTagNameNS(W_NS, 'p'));

function getText(p) {
  return Array.from(p.getElementsByTagNameNS(W_NS, 't'))
    .map((t) => t.textContent || '')
    .join('')
    .trim();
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

const sec5Idx = paragraphs.findIndex((p) => getText(p).startsWith('五、研究基础与工作条件'));
if (sec5Idx === -1) {
  throw new Error('Could not find Section 5 heading');
}

// Find the three body paragraphs right after "1. 研究基础", "2. 已具备的实验条件", "3. 尚缺少的实验条件和拟解决途径"
function findBodyAfterHeading(headingText) {
  for (let i = sec5Idx + 1; i < paragraphs.length; i++) {
    if (getText(paragraphs[i]) === headingText) {
      return paragraphs[i + 1];
    }
  }
  throw new Error(`Could not find subheading "${headingText}" in Section 5`);
}

const p1Body = findBodyAfterHeading('1. 研究基础');
const p2Body = findBodyAfterHeading('2. 已具备的实验条件');
const p3Body = findBodyAfterHeading('3. 尚缺少的实验条件和拟解决途径');

replaceParagraphText(
  p1Body,
  '本人长期参与运营商物联网连接管理平台智能体相关项目的研发与建设，熟悉物联网连接管理业务体系与一线客服工单处理流程，具备扎实的Python后端开发、关系型数据库设计与SQL查询优化经验。在前期研究积累中，系统学习了语义网与本体建模语言（OWL）、检索增强生成、向量语义检索及图结构存储与遍历等核心理论与工程知识，积极查阅领域文献并与业务及研发人员持续沟通，对运营商复杂业务库表结构及隐含业务语义形成了深入理解。在此基础上，已围绕本项目开展前期原型探索：针对包含79张核心业务表的数据库结构开发了本体实例化工具，构建起覆盖79个表实体、849个字段实体及表间关联的检索图谱，并初步验证了实体投票选表与外键路径桥接流程。初步实验表明，同一典型问题的检索上下文由约2.9万token压缩至约3.7千token，典型查询均能生成准确SQL；同时也暴露出隐含外键缺失导致部分多表查询无法连通的问题，且原型能够如实提示关联缺口而非臆造连接，这为后续完善外键审核与持续迭代机制提供了直接依据。',
);

replaceParagraphText(
  p2Body,
  '硬件与软件环境方面，已具备配备10核处理器、16GB内存的开发计算机，搭建了完整的Python开发环境，并完成Neo4j图数据库、向量数据库及MySQL 8.0关系型数据库等本地运行环境的部署；大语言模型与文本嵌入模型均通过标准推理接口调用，无需本地大规模模型训练算力。数据与业务支撑方面，已从参与项目中获取运营商物联网连接管理平台的真实业务库DDL、字段注释及初始本体模型文件，并能够与平台研发及业务人员保持沟通，获得业务语义解释与数据建模指导。',
);

replaceParagraphText(
  p3Body,
  '在理论与算法能力方面，本文涉及的图路径搜索、向量语义相似度匹配与多路排序融合算法需要较强的数学分析与算法推导功底，目前在图论算法优化、自然语言语义匹配、本体描述语言（OWL）规范化建模及一致性推理等方面的理论积累仍需进一步夯实，同时对Text-to-SQL任务的系统化评测指标与多方案对比方法也尚不够熟练。针对上述不足，拟通过系统研读图论、信息检索与语义网相关专著及前沿期刊论文，结合代码实践反复推导与验证，逐步补齐算法与建模能力。在实验数据与验证条件方面，目前尚缺少完整标注的运营商客服问答测试集、可执行查询的仿真测试数据库，部分隐含外键仍需业务人员确认，且尚待收集真实客服人员的使用反馈。拟通过以下途径解决：一是梳理客服高频工单并结合业务人员意见，人工构建并标注不少于200题的多场景问答测试集；二是依据真实业务库DDL在本地建立MySQL 8.0仿真测试库，协调获取脱敏样本或按业务规则构造模拟数据以支撑可重复验证；三是整理候选外键清单，与平台研发及业务人员定期沟通核对，持续完善表间关联；四是在客服智能体完成后组织小范围工单试用，收集一线客服反馈以指导系统优化。',
);

console.log('Updated all 3 body paragraphs of Section 5');
await save('outputs/开题报告-第三稿.docx', file);
