import type { ChapterMeta, PhaseMeta } from '../types';

export const PHASES: PhaseMeta[] = [
  {
    id: 1,
    title: 'Phase 1 · 手写核心循环与工具治理',
    subtitle: '打破框架黑盒，用纯 JS/TS 建立 Agent 工程直觉',
    chaptersLabel: '第 1 ~ 4 章 · L01 ~ L20',
    langLabel: 'JS / TS',
    description:
      '不依赖任何 Agent 框架，仅用原生 OpenAI 兼容接口 + Zod，从零手写 ReAct 循环、参数校验自愈、故障重试与上下文窗口压缩。',
    accentColor: '#3B5BDB'
  },
  {
    id: 2,
    title: 'Phase 2 · 工具协议、核心范式与框架边界',
    subtitle: '掌握 MCP、规划/反思范式，看透 LangGraph 与低代码边界',
    chaptersLabel: '第 5 ~ 8 章 · L21 ~ L40',
    langLabel: 'JS / TS',
    description:
      '亲手构建 MCP Server/Client，吃透 Plan-and-Execute / Reflexion / ToT 选型，用 LangGraph.js 重构并对比 Dify/Coze。',
    accentColor: '#0F766E'
  },
  {
    id: 3,
    title: 'Phase 3 · 评测体系与前端流式交互王牌',
    subtitle: '用数据驱动优化，用前端工程力打造丝滑人机协同体验',
    chaptersLabel: '第 9 ~ 12 章 · L41 ~ L60',
    langLabel: 'JS / TS',
    description:
      '建立覆盖准确率、完成率、P95 延迟与 Token 成本的评测闭环，同时发挥前端优势攻克 SSE 事件状态机、生成式 UI 与人工审批断点。',
    accentColor: '#B45309'
  },
  {
    id: 4,
    title: 'Phase 4 · Python 工程映射、多 Agent 与部署',
    subtitle: '按 JS 概念平滑切换 Python 生态，补齐生产级服务能力',
    chaptersLabel: '第 13 ~ 16 章 · L61 ~ L80',
    langLabel: 'Python / 工程部署',
    description:
      '用概念对照速通 uv / asyncio / Pydantic / FastAPI，实现 Supervisor + 风控审查多 Agent 协作，完成状态持久化与 Docker 容器化交付。',
    accentColor: '#7C3AED'
  }
];

export const CHAPTERS: ChapterMeta[] = [
  { chapter: 1, phase: 1, title: '第 1 章 · 模型接口与工具调用入门', goal: '跑通 API、理解消息协议与单次 Function Calling，建立迷你电商沙箱数据。', langTag: 'JS/TS' },
  { chapter: 2, phase: 1, title: '第 2 章 · 纯手写 ReAct 自主循环', goal: '从零写出可控的思考-调用-观察闭环，掌握步数熔断与执行轨迹观测。', langTag: 'JS/TS' },
  { chapter: 3, phase: 1, title: '第 3 章 · Tool Use 强校验与错误自愈', goal: '设计抗幻觉工具集，用 Zod 拦截坏参数并引导模型自我纠错。', langTag: 'JS/TS' },
  { chapter: 4, phase: 1, title: '第 4 章 · 故障治理与上下文窗口工程', goal: '处理接口超时/500/超大返回，实现动态 Prompt 拼装与对话摘要压缩。', langTag: 'JS/TS' },
  { chapter: 5, phase: 2, title: '第 5 章 · MCP 标准化工具生态', goal: '手写 MCP Server & Client，理解标准化协议如何解耦复杂业务系统。', langTag: 'JS/TS' },
  { chapter: 6, phase: 2, title: '第 6 章 · 规划、反思与意图路由范式', goal: '掌握 Plan-and-Execute、Reflexion、ToT 与大小模型路由的真实适用场景。', langTag: 'JS/TS' },
  { chapter: 7, phase: 2, title: '第 7 章 · LangGraph.js 状态机编排', goal: '用显式图状态机重构业务 Agent，落地 Checkpoint 持久化与人工审批断点。', langTag: 'JS/TS' },
  { chapter: 8, phase: 2, title: '第 8 章 · 记忆分层与低代码框架横评', goal: '设计长短期记忆读写策略，实测对比手写、LangGraph 与 Dify/Coze 边界。', langTag: 'JS/TS' },
  { chapter: 9, phase: 3, title: '第 9 章 · 可观测性与评测数据集建设', goal: '建立全链路 Trace 意识，构建覆盖正常/异常/边界的电商 Golden Dataset。', langTag: 'JS/TS' },
  { chapter: 10, phase: 3, title: '第 10 章 · LLM 裁判与数据驱动 A/B 优化', goal: '实现自动化评测脚本，用指标量化 Prompt 改写、路由与缓存的真实收益。', langTag: 'JS/TS' },
  { chapter: 11, phase: 3, title: '第 11 章 · 前端 SSE 流式协议与生成式 UI', goal: '设计结构化流式事件协议，在前端优雅拆分思考过程、工具卡片与正文渲染。', langTag: 'JS/TS' },
  { chapter: 12, phase: 3, title: '第 12 章 · 人机协同审批与 JS 阶段总装', goal: '实现参数可编辑的 HITL 审批流与成本仪表盘，完成 JS/TS 全链路验收。', langTag: 'JS/TS' },
  { chapter: 13, phase: 4, title: '第 13 章 · JS 到 Python / FastAPI 速通映射', goal: '用前端已懂概念 1 对 1 掌握 uv、asyncio、Pydantic 与 FastAPI SSE 接口。', langTag: 'Python' },
  { chapter: 14, phase: 4, title: '第 14 章 · 多 Agent 架构与风控仲裁', goal: '落地 Supervisor 调度、上下文隔离、强类型通信协议与 Actor-Critic 审查。', langTag: 'Python' },
  { chapter: 15, phase: 4, title: '第 15 章 · 生产级状态、限流与安全护栏', goal: '实现 Redis/Postgres 持久化、并发限流、SDK 封装与防 Prompt 注入护栏。', langTag: 'Python' },
  { chapter: 16, phase: 4, title: '第 16 章 · 容器化部署与线上排障复盘', goal: '完成 Docker Compose 一键编排，理解 K8s 基础部署与线上监控告警清单。', langTag: '架构通用' }
];
