import { openOfficeFile, save } from 'droid:document';

const PPTX_PATH = '/Users/wangtao/project/LightRAG/outputs/开题答辩PPT-初稿.pptx';
const NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

// Concise ~8.5-minute speaker notes aligned 100% with the current 16-slide deck
const NOTES = [
  {
    header: '【约 15 秒】开场',
    bullets: [
      '各位评委老师好，我是王涛，今天汇报的开题题目是《基于本体的运营商客服业务检索增强方法研究与实现》。',
      '课题面向运营商物联网连接管理平台客服查库场景，重点解决自然语言精准查库难题。',
    ],
  },
  {
    header: '【约 15 秒】目录与切入',
    bullets: [
      '本次汇报分为研究背景、研究内容、技术方案和工作计划四个部分。',
      '下面首先汇报第一部分，研究背景与国内外现状。',
    ],
  },
  {
    header: '【约 45 秒】现实痛点与引入本体的意义',
    bullets: [
      '一线客服处理停复机、套餐核对等工单时面临三大困难：人工转交研发手写 SQL 流转慢、成本高；业务库缩写晦涩、码值分散且缺显式外键；现有文档型检索增强直接查库易混入无关表或漏召回多跳关联表。',
      '为此课题引入领域本体，把表结构、编码语义与隐含关联统一建模，弥合业务语言与底层库表鸿沟；并据此开展检索增强，精准召回关联表、抑制冗余，支撑客服自然语言安全直查。',
    ],
  },
  {
    header: '【约 50 秒】三大方向现状与问题',
    bullets: [
      '从三个方向梳理现状与瓶颈。本体构建方面，文本学习方法难处理关系表结构，传统数据库映射又强依赖显式外键，面对默认值和条件引用难发现隐含关联。',
      '检索增强方面，数据库模式检索依赖显式外键和规范命名，文档型图检索缺乏结构约束，查表时冗余高且易漏多跳表。',
      '本体与智能体融合方面，已有研究表明本体语义层能显著提升复杂库表问答准确率，但面向无外键业务库的本体构建、检索增强与客服闭环智能体仍缺乏系统方案。',
    ],
  },
  {
    header: '【约 5 秒】章节过渡',
    bullets: [
      '接下来进入第二部分，介绍课题的总体研究框架。',
    ],
  },
  {
    header: '【约 45 秒】总体研究框架与目标',
    bullets: [
      '图 1 是课题的整体研究架构，围绕“本体构建—检索增强—客服智能体”形成闭环。',
      '研究内容一从无外键库表与分散注释中构建全覆盖、可追溯的两层领域本体；研究内容二实例化本体与表卡片，通过多层次检索、实体投票和外键路径补全精准供给上下文，预期选表召回率达到 90% 以上、上下文减少 80% 以上；研究内容三实现安全可控的客服智能体，并由客服反馈持续完善本体。',
    ],
  },
  {
    header: '【约 5 秒】章节过渡',
    bullets: [
      '下面进入第三部分，逐一展开三项核心技术方案。',
    ],
  },
  {
    header: '【约 40 秒】本体构建三步流程',
    bullets: [
      '研究内容一针对业务库无显式外键、无法确定表顺序的难题，设计三步构建流程。',
      '第一步做隐含外键发现，恢复表间依赖与生效条件；第二步按依赖排序逐表迭代生成初始本体，由规则映射保底零遗漏，确保物理表与类一一对应且可溯源；第三步补充中文业务说明、规范写入编码取值与关联条件，经覆盖率与一致性校验保证本体紧凑完整。',
    ],
  },
  {
    header: '【约 50 秒】隐含外键发现与条件包含度验证',
    bullets: [
      '图 3 是隐含外键发现的核心机制：先融合规则匹配与大模型局部语义推断识别候选关联，并归纳为左下表三类引用，即普通引用、带默认值的特殊业务值引用，以及按类型字段分流的多类型条件引用，统一转为条件谓词 φ。',
      '随后结合脱敏统计信息，用左上角的条件包含度公式验证满足 φ 的有效取值落入目标主键的比例是否达到容错阈值 τ，最终经业务审核确认，形成可追溯的表间依赖。',
    ],
  },
  {
    header: '【约 45 秒】离线实例化与在线检索增强',
    bullets: [
      '前期单表实测发现，文档型图检索会生成约 2.9 万 token、混入 14 张表但仅 1 张相关。据此我们提出“检索负责选表、生成只看卡片”的核心思路。',
      '离线按确定性模板把本体实例化到图库、向量库和独立表卡片库，并过滤通用审计字段降噪；在线完成选表与路径补全后，仅向大模型传入目标表卡片和连接条件，面向 MySQL 8.0 约束生成只读 SQL，信息不足则显式说明。',
    ],
  },
  {
    header: '【约 45 秒】多层次检索与实体投票选表',
    bullets: [
      '图 5 展示了在线选表的核心机制：从问题提取细粒度实体词和粗粒度关系词，分别在实体层与外键关系层做语义召回，再依托本体拓扑双向拓展并轮询归并去重。',
      '归并后每个命中实体为所属表投票，按右下角的倒数排名公式累加得分。该方法对跨通道分数尺度不敏感，能有效抑制长尾噪声，最后按上限与相对阈值截断输出候选表。',
    ],
  },
  {
    header: '【约 50 秒】语义反馈驱动的外键路径自适应检索',
    bullets: [
      '选表后还需补全桥接表，图 6 针对最短路径易出现等长歧义和遗漏非最短有效路径的问题，以最高分核心表为锚点按跳数分层搜索，单表或唯一单跳直连直接跳过迭代。',
      '每轮调取完整表卡片在独立会话中判别语义是否完整；若缺失，则依托本体构建轻量局部表目录定位关键中间表，动态提升对应路径优先级并按需递增深度；达轮次上限仍无解则显式标注不足，并与下游 SQL 生成保持上下文隔离。',
    ],
  },
  {
    header: '【约 40 秒】四层架构、安全执行与反馈闭环',
    bullets: [
      '研究内容三将上述方法落地为四层解耦的客服智能体：知识层、检索层、生成执行层和应用层职责清晰，核心能力封装为标准接口便于平台集成。',
      '执行侧采用只读账号，叠加语句校验、行数限制、敏感脱敏与全程审计，返回结果时同步呈现 SQL 与依据表供核验；客服反馈结合问答日志经审核回流本体，形成“使用—反馈—完善”闭环。',
    ],
  },
  {
    header: '【约 5 秒】章节过渡',
    bullets: [
      '最后汇报第四部分，学位论文的工作计划。',
    ],
  },
  {
    header: '【约 25 秒】七阶段进度安排',
    bullets: [
      '整个工作计划从 2026 年 9 月至 2028 年 5 月分为七个阶段。',
      '2027 年上半年完成测试集构建、基线复现与全量本体构建实例化；下半年推进检索优化、对比消融实验以及智能体开发与客服试用；2028 年上半年总结成果并完成论文撰写与答辩。',
    ],
  },
  {
    header: '【约 10 秒】结束致谢',
    bullets: [
      '以上就是我的开题汇报内容，恳请各位专家老师批评指正，谢谢大家！',
    ],
  },
];

const pptx = await openOfficeFile(PPTX_PATH);
const pres = pptx.readXml('ppt/presentation.xml');
const presRels = pptx.readXml('ppt/_rels/presentation.xml.rels');

const presRelMap = new Map();
for (const rel of Array.from(presRels.getElementsByTagName('Relationship'))) {
  presRelMap.set(rel.getAttribute('Id'), rel.getAttribute('Target'));
}

const sldIds = Array.from(pres.getElementsByTagNameNS(NS_P, 'sldId'));
if (sldIds.length !== NOTES.length) {
  throw new Error(`Expected ${NOTES.length} slides, found ${sldIds.length}`);
}

let totalChars = 0;

for (let i = 0; i < sldIds.length; i++) {
  const rid = sldIds[i].getAttributeNS(NS_R, 'id');
  const slideTarget = 'ppt/' + presRelMap.get(rid);
  const slideRelsPath = slideTarget.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels';
  const slideRels = pptx.readXml(slideRelsPath);

  let notesTarget = null;
  for (const rel of Array.from(slideRels.getElementsByTagName('Relationship'))) {
    if ((rel.getAttribute('Type') || '').includes('notesSlide')) {
      notesTarget = 'ppt/' + rel.getAttribute('Target').replace(/^\.\.\//, '');
      break;
    }
  }
  if (!notesTarget) throw new Error(`No notesSlide found for Slide ${i + 1}`);

  const ndoc = pptx.editXml(notesTarget);
  const shapes = Array.from(ndoc.getElementsByTagNameNS(NS_P, 'sp'));
  let bodySp = null;
  for (const sp of shapes) {
    const phs = Array.from(sp.getElementsByTagNameNS(NS_P, 'ph'));
    if (phs.some((ph) => ph.getAttribute('type') === 'body')) {
      bodySp = sp;
      break;
    }
  }
  if (!bodySp) throw new Error(`No body placeholder in ${notesTarget}`);

  let txBody = Array.from(bodySp.childNodes).find((n) => n.nodeType === 1 && n.localName === 'txBody');
  if (!txBody) {
    txBody = ndoc.createElementNS(NS_P, 'p:txBody');
    bodySp.appendChild(txBody);
  }
  // Keep bodyPr & lstStyle, replace all a:p children
  const existingPs = Array.from(txBody.childNodes).filter((n) => n.nodeType === 1 && n.localName === 'p');
  for (const p of existingPs) txBody.removeChild(p);

  const note = NOTES[i];

  // Header paragraph
  {
    const p = ndoc.createElementNS(NS_A, 'a:p');
    const r = ndoc.createElementNS(NS_A, 'a:r');
    const rPr = ndoc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    rPr.setAttribute('b', '1');
    r.appendChild(rPr);
    const t = ndoc.createElementNS(NS_A, 'a:t');
    t.textContent = note.header;
    r.appendChild(t);
    p.appendChild(r);
    txBody.appendChild(p);
  }

  // Bullet paragraphs
  let slideChars = 0;
  for (const line of note.bullets) {
    slideChars += line.length;
    const p = ndoc.createElementNS(NS_A, 'a:p');
    const pPr = ndoc.createElementNS(NS_A, 'a:pPr');
    pPr.setAttribute('marL', '228600');
    pPr.setAttribute('indent', '-114300');
    const bu = ndoc.createElementNS(NS_A, 'a:buChar');
    bu.setAttribute('char', '•');
    pPr.appendChild(bu);
    p.appendChild(pPr);

    const r = ndoc.createElementNS(NS_A, 'a:r');
    const rPr = ndoc.createElementNS(NS_A, 'a:rPr');
    rPr.setAttribute('lang', 'zh-CN');
    r.appendChild(rPr);
    const t = ndoc.createElementNS(NS_A, 'a:t');
    t.textContent = line;
    r.appendChild(t);
    p.appendChild(r);
    txBody.appendChild(p);
  }

  totalChars += slideChars;
  console.log(`Slide ${String(i + 1).padStart(2, ' ')} (${notesTarget}): ${slideChars} chars | ${note.header}`);
}

await save(PPTX_PATH, pptx);
console.log(`Total spoken chars: ${totalChars} (~${(totalChars / 210).toFixed(1)} min at 210 chars/min)`);
