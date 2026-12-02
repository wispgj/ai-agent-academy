import type { Lesson } from '../types';

export const PHASE2_LESSONS: Lesson[] = [
  {
    id: 21,
    code: 'L21',
    chapter: 5,
    phase: 2,
    langTag: 'JS/TS',
    title: '理解 MCP（Model Context Protocol）：AI 世界的 USB-C',
    tinyProblem: '彻底搞懂 MCP 解决什么问题，理清 Host、Client、Server 与 Tools/Resources/Prompts 三大原语。',
    estimatedMinutes: 65,
    jdMapping: ['工具生态建设', 'MCP 标准化接入'],
    concept: {
      summary:
        '以前每接一个新业务系统（Jira、订单库、Slack），每个 Agent 项目都要重写一遍胶水代码（M 个 Agent × N 个系统 = M×N 维护地狱）。**MCP 把工具接入标准化成了“USB-C 接口”**：业务方写一次 MCP Server，任何支持 MCP 的 Agent（Claude Code、Cursor、你自己的售后 Agent）即插即用。',
      keyPoints: [
        '三大角色：**Host**（宿主应用，如你的 Agent 服务或 IDE）、**MCP Client**（嵌入在 Host 里的协议客户端）、**MCP Server**（暴露能力的服务端）。',
        '三大原语：**Tools**（模型自主触发的函数动作）、**Resources**（只读数据源，类似 GET 文件/文档）、**Prompts**（服务端预置的标准提示词模板）。',
        '两种主流传输层：**stdio**（本地子进程通信，零端口零配置，极适合桌面/本地工具）与 **Streamable HTTP**（远程跨服务部署，适合企业中台）。'
      ],
      diagramSteps: [
        { label: 'Agent Host', detail: '业务 Agent 应用与大语言模型', type: 'llm' },
        { label: 'MCP Client', detail: '通过 JSON-RPC 2.0 发现并调用能力', type: 'tool' },
        { label: 'Transport 传输层', detail: '本地 stdio 或远程 Streamable HTTP', type: 'guard' },
        { label: 'MCP Server', detail: '统一封装电商订单/库存/工单系统', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/mcp-jsonrpc-wire.json',
        language: 'json',
        caption: 'MCP 底层就是极简的 JSON-RPC 2.0 协议：先发现工具，再调用工具',
        code: `// 1. Client 发现 Server 暴露的工具清单
{ "jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {} }

// 2. Client 执行某个工具
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_order",
    "arguments": { "orderId": "ORD-1001" }
  }
}`
      },
      pitfallWarning: 'MCP 不是用来“替代 Function Calling”的——模型层面依然是用 Function Calling 决策，MCP 标准化的是“Agent 如何发现并远程执行业务工具”这一段工程协议。'
    },
    tasks: [
      { id: 't1', text: '对照你第 3 章写的 `ToolRegistry`，列出“硬编码本地工具”和“独立 MCP Server”各自的优缺点' },
      { id: 't2', text: '把迷你电商的能力按 MCP 三原语重新归类：哪些该做 Tool？哪些只读政策文档适合做 Resource？' },
      { id: 't3', text: '阅读 `@modelcontextprotocol/sdk` 的核心 API 概览，为明天亲手写 Server 热身' }
    ],
    acceptanceCriteria: [
      '能清晰区分 Function Calling 和 MCP 在分层架构中的各自位置',
      '能讲清 stdio 与 Streamable HTTP 分别适合什么部署场景'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '关于 MCP 与大模型原生 Function Calling 的关系，以下哪项表述最准确？',
        options: [
          '用了 MCP 就不再需要大模型的 Function Calling 能力了',
          'Function Calling 是“模型表达想调工具的接口”，MCP 是“工具生态如何标准化暴露、发现和执行的通信协议”，两者是上下游互补关系',
          'MCP 只能在 Python 里使用',
          'MCP 专门用来训练模型权重'
        ],
        answerIndex: 1,
        explanation: 'Host 先通过 MCP `tools/list` 拿到工具列表转换成模型 Function Calling 的 Schema，模型决策后再由 MCP Client 通过 `tools/call` 真正执行。'
      },
      {
        id: 'q2',
        question: '在腾讯这类大厂中台场景，多个线上业务 Agent 需要共享访问同一个“公司内部订单/工单 MCP 服务”，应首选哪种传输方式？',
        options: [
          '本地 stdio 子进程',
          'Streamable HTTP（支持独立服务部署、鉴权、负载均衡与跨机房调用）',
          '手动复制 JSON 文件',
          'localStorage 共享'
        ],
        answerIndex: 1,
        explanation: 'stdio 适合本机 CLI/桌面端插件；企业远程共享服务必须走基于 HTTP 的 Streamable HTTP 传输层以便统一鉴权和扩缩容。'
      }
    ],
    coachPrompt: `我正在学习 L21《理解 MCP 协议》。请你用前端开发者最熟悉的类比（比如 GraphQL / REST / LSP 语言服务器协议）给我深入对比一下 MCP 的设计哲学，并帮我判断：在只有 1 个小业务、3 个内部函数的小项目里，有必要硬上 MCP 吗？`
  },
  {
    id: 22,
    code: 'L22',
    chapter: 5,
    phase: 2,
    langTag: 'JS/TS',
    title: '亲手写一个电商业务 MCP Server（TypeScript）',
    tinyProblem: '用 `@modelcontextprotocol/sdk` + `Zod` 写出独立运行的电商 MCP Server，暴露订单工具与政策资源。',
    estimatedMinutes: 85,
    jdMapping: ['MCP 标准化接入', '工具生态建设'],
    concept: {
      summary:
        'MCP 的 TypeScript SDK 非常优雅，写一个标准的 MCP Server 只需几十行代码。今天你把迷你电商的 `get_order`、`check_inventory` 封装成标准 MCP Tools，再把退换货政策封装成 MCP Resource。',
      keyPoints: [
        '使用 `McpServer` 实例注册 `server.tool(name, desc, zodShape, handler)`，SDK 会自动把 Zod 转成 JSON Schema。',
        '使用 `server.resource(...)` 暴露只读业务规则文档（如 `policy://refund/electronics`）。',
        '注意 **stdio 模式的铁律**：在 stdio MCP Server 代码里**严禁使用 `console.log()`**！因为标准输出 `stdout` 被 JSON-RPC 协议占用，调试日志一律用 `console.error()` 打到 `stderr`。'
      ],
      diagramSteps: [
        { label: '实例化 McpServer', detail: '声明 name 与 version 元数据', type: 'user' },
        { label: '注册 Tools + Resources', detail: 'Zod 定义入参，返回标准 content 数组', type: 'tool' },
        { label: '绑定 stdio 传输', detail: 'StdioServerTransport 监听 JSON-RPC', type: 'guard' },
        { label: '跨宿主即插即用', detail: '可同时被你的 Agent 或 Claude Code 接入', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/mcp/ecommerceServer.ts',
        language: 'ts',
        caption: '标准 TypeScript MCP Server（注意调试日志只能走 stderr）',
        code: `import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { findOrder } from '../db/sandbox.js';

const server = new McpServer({ name: 'mini-ecommerce-mcp', version: '1.0.0' });

server.tool(
  'get_order',
  '根据订单号查询订单详情、金额与签收天数',
  { orderId: z.string().regex(/^ORD-\\d+$/) },
  async ({ orderId }) => {
    const order = findOrder(orderId);
    return {
      content: [{ type: 'text', text: JSON.stringify(order ?? { error: '订单不存在' }) }]
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[MCP] mini-ecommerce-mcp started on stdio');`
      },
      pitfallWarning: '在 stdio 传输的 MCP Server 中哪怕多打了一行 `console.log("server started")`，都会破坏 JSON-RPC 帧格式导致客户端直接断连报错！'
    },
    tasks: [
      { id: 't1', text: '把迷你电商的 4 个核心工具用 `McpServer` 封装成独立入口 `src/mcp/ecommerceServer.ts`' },
      { id: 't2', text: '额外注册 1 个 `server.resource("refund-policies", "policy://refund/all", ...)` 暴露退换规则' },
      { id: 't3', text: '用 MCP Inspector 或一行 JSON-RPC 管道命令验证 `tools/list` 能正确返回所有工具 Schema' }
    ],
    acceptanceCriteria: [
      'MCP Server 可独立启动且 `stdout` 中无任何杂乱日志污染',
      '成功响应 `tools/list`、`tools/call` 与 `resources/read` 三个标准请求'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在基于 `stdio` 传输层的 Node.js MCP Server 中，为什么不能使用 `console.log()` 打印调试信息？',
        options: [
          'Node.js 禁止在 SDK 里用 console.log',
          'stdio 模式用 stdout 通道传输 JSON-RPC 协议报文，任何普通日志都会破坏 JSON 解析导致连接崩溃',
          'console.log 会拖慢大模型速度',
          'stdout 只支持二进制数据'
        ],
        answerIndex: 1,
        explanation: '调试信息必须写到 `stderr`（`console.error`）或独立日志文件，保持 `stdout` 纯净仅输出协议帧。'
      },
      {
        id: 'q2',
        question: '业务中的“退换货政策文档（静态只读参考资料）”与“发起退款（改变订单状态）”，分别更适合用 MCP 的哪种原语建模？',
        options: [
          '两个都用 Prompt',
          '政策文档适合 Resource（只读上下文源），发起退款适合 Tool（可执行动作）',
          '政策文档适合 Tool，退款适合 Resource',
          '都不适合用 MCP'
        ],
        answerIndex: 1,
        explanation: 'Resource 面向只读数据加载，Tool 面向带副作用或计算动作的模型调用，语义清晰分工。'
      }
    ],
    coachPrompt: `我刚写完 L22 的 TypeScript MCP Server。请你帮我 Review 下面这段 \`ecommerceServer.ts\`，检查：\n1. 工具返回异常时是否规范设置了 \`isError: true\`；\n2. 如果我以后想把这个 stdio Server 改成 HTTP 远程服务，改动面有多大？\n代码：[粘贴代码]`
  },
  {
    id: 23,
    code: 'L23',
    chapter: 5,
    phase: 2,
    langTag: 'JS/TS',
    title: '手写 MCP Client：把动态工具无缝接入你的 ReAct 循环',
    tinyProblem: '在你的 Agent Host 中接入 MCP Client，启动时自动拉取 `tools/list` 并转为 OpenAI Tools 格式调用。',
    estimatedMinutes: 85,
    jdMapping: ['MCP 标准化接入', 'Agent 核心系统开发'],
    concept: {
      summary:
        '昨天写了服务端，今天把闭环彻底打通！你的 ReAct Agent 以后**不再写死 import 业务函数**，而是启动时连上 1 个或多个 MCP Server，动态拉取工具清单转成模型需要的 `tools` 数组，模型要调工具时再透传给对应的 MCP Client。',
      keyPoints: [
        '适配转换器只需 10 行：把 MCP `listTools()` 返回的 `{ name, description, inputSchema }` 映射为 OpenAI `{ type: "function", function: { name, description, parameters: inputSchema } }`。',
        '支持多 Server 聚合时，给工具加命名空间前缀（如 `ecommerce__get_order`、`jira__create_issue`）防止重名冲突。',
        '进程退出时记得调用 `client.close()` 回收子进程，避免留下僵尸进程。'
      ],
      diagramSteps: [
        { label: '连接 MCP Server', detail: 'Client 握手初始化并拉取 tools/list', type: 'tool' },
        { label: 'Schema 适配转换', detail: 'inputSchema → OpenAI function.parameters', type: 'guard' },
        { label: 'LLM 决策 tool_call', detail: 'ReAct 循环完全无感知底层是本地还是 MCP', type: 'llm' },
        { label: '透传 tools/call', detail: '结果转文本写回 role: tool 继续推理', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/mcp/mcpBridge.ts',
        language: 'ts',
        caption: '把 MCP 工具动态桥接到 OpenAI Function Calling 的最小适配器',
        code: `import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export async function connectMcpTools(command: string, args: string[]) {
  const client = new Client({ name: 'agent-host', version: '1.0.0' });
  await client.connect(new StdioClientTransport({ command, args }));

  const { tools } = await client.listTools();
  const openAITools = tools.map((t) => ({
    type: 'function' as const,
    function: { name: t.name, description: t.description ?? '', parameters: t.inputSchema }
  }));

  const callTool = async (name: string, params: Record<string, unknown>) => {
    const res = await client.callTool({ name, arguments: params });
    return JSON.stringify(res.content);
  };
  return { openAITools, callTool, close: () => client.close() };
}`
      },
      pitfallWarning: '同时接入 5 个第三方 MCP Server 可能会瞬间涌入 80+ 个工具，直接把上下文撑爆并让准确率崩盘——务必在 Client 聚合层做工具白名单筛选或按需懒加载！'
    },
    tasks: [
      { id: 't1', text: '编写 `mcpBridge.ts`，连接昨天写的 `ecommerceServer.ts` 并打印自动转换后的 `openAITools`' },
      { id: 't2', text: '把 `mcpBridge` 接入你第 2 章的 `runReAct`，做到不 import 任何业务函数也能完成查单与售后' },
      { id: 't3', text: '测试在 MCP Server 里新增一个工具后，Agent Host 不改一行代码即可自动发现并调用' }
    ],
    acceptanceCriteria: [
      'ReAct 内核与具体电商业务实现彻底解耦',
      '新增 MCP 工具后无需修改 Agent 侧代码即可生效'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当一个 Agent Host 同时接入了 GitHub、Slack、Jira、订单系统共 4 个 MCP Server（总计 90 个工具），最容易引发什么工程问题？',
        options: [
          'Node.js 无法打开 4 个连接',
          '90 个工具 Schema 吃掉大量输入 Token 且工具间语义重叠，导致延迟升高、费用暴涨和选错工具',
          'MCP 协议规定最多只能连 1 个 Server',
          'JSON-RPC 不支持多工具'
        ],
        answerIndex: 1,
        explanation: '“MCP 工具爆炸”是当前生产环境最真实的痛点之一，必须靠工具白名单、按意图动态路由或分给专项子 Agent 解决。'
      },
      {
        id: 'q2',
        question: '如果两个不同的 MCP Server 恰好都暴露了一个叫 `search` 的工具，MCP Client 聚合层应如何处理？',
        options: [
          '让后面的直接覆盖前面的',
          '在聚合层加 Server 命名空间前缀（如 `orders__search`、`docs__search`），调用时再剥离前缀路由到对应 Client',
          '随机调用其中一个',
          '报错禁止启动'
        ],
        answerIndex: 1,
        explanation: '命名空间路由是聚合多 MCP Server 的标准做法，既消除冲突又让模型一眼看清工具归属域。'
      }
    ],
    coachPrompt: `我刚打通了 L23 的 MCP Client → ReAct 闭环！请你帮我思考：如果其中一个远程 MCP Server 挂了（连接超时），怎么保证我的 Agent Host 启动不崩溃、还能优雅降级只加载其余健康的 MCP Server？请先给我设计要点。`
  },
  {
    id: 24,
    code: 'L24',
    chapter: 5,
    phase: 2,
    langTag: 'JS/TS',
    title: '远程 Streamable HTTP MCP 与鉴权上下文透传',
    tinyProblem: '搞懂生产环境下企业 MCP 服务怎么通过 HTTP 部署，以及如何把“当前登录用户身份”安全透传给工具。',
    estimatedMinutes: 75,
    jdMapping: ['对接内外部系统 API', 'MCP 标准化接入'],
    concept: {
      summary:
        '本地 stdio 跑在自己电脑上没权限问题，但上线到 Web 服务后，1000 个顾客同时访问你的 Agent——**绝对不能让大模型自己填 `userId` 参数**（否则顾客一句“查 U-02 的订单”就越权了）！用户身份必须从 HTTP Header / Token 在协议层安全透传。',
      keyPoints: [
        '永远区分**模型可填参数（业务参数如 orderId）**与**系统注入参数（鉴权上下文如 currentUserId、tenantId、JWT）**。',
        '远程 MCP 通过 Streamable HTTP 部署在独立微服务上，请求头携带 `Authorization: Bearer <token>` 或内部签名，MCP Server 解析出真实 `userId` 后做数据归属校验。',
        '这就是为什么腾讯 JD 把“工具生态建设与复杂业务系统操作”单独列为一大核心职责。'
      ],
      diagramSteps: [
        { label: '用户带 Token 访问', detail: 'Web 网关验签拿到真实 currentUserId', type: 'user' },
        { label: 'Agent 调 MCP 工具', detail: '模型只填 orderId，Header 透传身份凭证', type: 'llm' },
        { label: 'MCP Server 越权校验', detail: '核对 order.userId === currentUserId', type: 'guard' },
        { label: '安全返回结果', detail: '越权请求直接拒答，杜绝水平越权', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/mcp/authGuard.ts',
        language: 'ts',
        caption: '核心安全原则：userId 来自服务端鉴权上下文，绝不信任模型入参',
        code: `// 错误写法：把 userId 放进 tool parameters 让模型自己填！
// 正确写法：工具 Schema 里根本不暴露 userId，由请求上下文注入：
export function handleGetOrder(orderId: string, authCtx: { currentUserId: string; role: 'customer' | 'admin' }) {
  const order = findOrder(orderId);
  if (!order) return { ok: false, error: '未找到该订单' };
  if (authCtx.role !== 'admin' && order.userId !== authCtx.currentUserId) {
    return { ok: false, error: '无权查询非本人订单，请核对订单号。' };
  }
  return { ok: true, data: order };
}`
      },
      pitfallWarning: '把 `userId` 暴露在工具 Schema 里让 LLM 填参，是 AI 应用里最常见的严重安全漏洞（Prompt 注入一句话就能套出别人的全部订单隐私）。'
    },
    tasks: [
      { id: 't1', text: '检查你所有业务工具的 Schema，彻底移除 `userId / operatorId` 等应由鉴权上下文注入的字段' },
      { id: 't2', text: '给 `get_order` 和 `create_refund` 加上 `order.userId === authCtx.currentUserId` 归属校验' },
      { id: 't3', text: '模拟登录用户 `U-01` 尝试诱导 Agent 查询 `U-02` 的订单 `ORD-1002`，验证被稳稳拦截' }
    ],
    acceptanceCriteria: [
      '所有敏感身份字段均走服务端上下文注入，不暴露给模型自由填写',
      '水平越权诱导测试 100% 被工具层拦截'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在多租户/多用户 Web Agent 中，为什么不能把 `userId` 作为工具参数让大模型填写？',
        options: [
          '大模型不认识字符串 ID',
          '用户可以通过 Prompt 注入轻松诱导模型传入他人的 userId，造成严重的水平越权与隐私泄露',
          'JSON Schema 不支持 userId 字段',
          '会增加 2 个 Token 费用'
        ],
        answerIndex: 1,
        explanation: '身份与权限边界属于确定性安全红线，必须由服务端鉴权上下文强绑定注入，对模型完全不可篡改。'
      },
      {
        id: 'q2',
        question: '如果企业内部客服坐席（admin）和普通顾客（customer）共用同一个售后 Agent，权限控制应该放在哪一层？',
        options: [
          '只在前端隐藏按钮',
          '只在 System Prompt 里写“如果是普通顾客就别查别人订单”',
          '在后端工具注册裁剪（按角色下发不同工具集）+ 工具执行层 RBAC 校验双重兜底',
          '全靠用户自觉'
        ],
        answerIndex: 2,
        explanation: '双重纵深防御：工具裁剪防止模型看到高危工具，执行层鉴权防止任何绕过调用。'
      }
    ],
    coachPrompt: `我在学习 L24《远程 MCP 与鉴权上下文透传》。请你扮演一名安全红队渗透测试员，给我设计 3 条针对电商售后 Agent 的 Prompt 注入攻击话术（尝试套取其他用户订单或绕过审批），让我拿去压测我的服务端护栏。`
  },
  {
    id: 25,
    code: 'L25',
    chapter: 5,
    phase: 2,
    langTag: '架构通用',
    title: '第 5 章复盘：何时用 MCP？何时直接写本地 Tool？',
    tinyProblem: '建立清醒的架构选型判断力，避免“为了赶时髦把所有内部函数全包成 MCP”。',
    estimatedMinutes: 60,
    jdMapping: ['工具生态建设', '架构选型能力'],
    concept: {
      summary:
        '大厂面试与真实工程最看重的是**“不跟风、懂权衡”**。MCP 非常强大，但它也带来了额外的进程/网络序列化开销、调试链路拉长与版本治理成本。今天我们把“原生 Function Calling 本地工具”与“MCP”的适用边界彻底划清。',
      keyPoints: [
        '优先用 **本地代码 Tool**：单一应用独享的私有业务逻辑、强依赖当前进程内存状态、追求极低延迟的简单工具。',
        '优先用 **MCP Server**：需要被多个 Agent/IDE 复用（如公司统一的订单、日志、知识库）、第三方 SaaS 生态接入、或跨语言团队协作（比如核心业务是 Java/Go 写成 MCP，Agent 是 TS/Python）。',
        '实用折中方案：**业务代码先写成干净的 `ToolRegistry` 函数，需要对外复用时套一层薄薄的 MCP 壳暴露出去**——进退自如。'
      ],
      diagramSteps: [
        { label: '评估复用范围', detail: '单应用独享 vs 多 Agent/跨团队共享', type: 'user' },
        { label: '评估延迟与状态', detail: '强内存状态走本地，独立服务走 MCP', type: 'guard' },
        { label: '内核函数与协议解耦', detail: '核心逻辑写纯函数，外层按需套 MCP 壳', type: 'tool' },
        { label: '清晰选型决策', detail: '不为炫技增加无谓运维复杂度', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/shared/orderService.ts',
        language: 'ts',
        caption: '最佳实践：核心业务写纯函数，本地注册与 MCP 暴露共用同一份实现',
        code: `// 1. 纯业务函数（零协议耦合）
export async function queryOrderDomain(orderId: string, currentUserId: string) {
  return handleGetOrder(orderId, { currentUserId, role: 'customer' });
}

// 2A. 单体项目直接注册到本地 ToolRegistry
// 2B. 需要跨 Agent 复用时，10 行代码套一层 McpServer.tool(...) 即可！`
      },
      pitfallWarning: '把本该 1 毫秒内存读完的简单工具强行拆成 5 个独立的网络 MCP 微服务，只会让端到端延迟暴涨且增加 5 倍故障面。'
    },
    tasks: [
      { id: 't1', text: '把你的电商工具抽成“纯业务 Service 层 + 协议适配层（本地 Registry / MCP Server）”' },
      { id: 't2', text: '在踩坑笔记里写一张 3 行对比表：本地 Tool vs stdio MCP vs HTTP MCP 的适用场景' },
      { id: 't3', text: '回顾第 5 章，确认你能用 2 分钟向同事讲清为什么 MCP 被称为 AI 时代的 USB-C' }
    ],
    acceptanceCriteria: [
      '业务实现与 MCP 协议完全解耦',
      '能结合具体场景给出“用或不用 MCP”的理性工程理由'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '公司内部有 4 个不同团队（客服 Agent、运营 Agent、研发助手、IDE 插件）都需要查“统一工单系统”，以下哪种方案长期维护成本最低？',
        options: [
          '4 个团队各自在自己仓库里手写一遍工单 HTTP 封装和 Schema',
          '由工单团队维护 1 个标准的远程 HTTP MCP Server，4 个客户端统一协议接入',
          '把数据库密码发给 4 个团队直连',
          '每天人工导 Excel 传给模型'
        ],
        answerIndex: 1,
        explanation: '多客户端复用 + 跨团队边界正是 MCP 威力最大化的典型场景，把 M×N 维护复杂度降为 M+N。'
      },
      {
        id: 'q2',
        question: '以下哪种情况**最没必要**硬上远程 MCP Server？',
        options: [
          '跨语言（Java 后端暴露给 TS/Python Agent）复用工具',
          '只有一个单体应用内部使用的 3 个简单计算函数，且强依赖当前请求的本地内存上下文',
          '希望让 Claude Code 和自家 Agent 共享查询内部文档库',
          '构建企业级统一工具中台'
        ],
        answerIndex: 1,
        explanation: '单体内部强耦合本地状态的小函数直接走本地注册即可，避免过度工程化。'
      }
    ],
    coachPrompt: `我完成了第 5 章 MCP 专题。请给我出一个真实的企业架构设计题：某公司已有 15 个老 Java 微服务，现在要上线一个 AI 运营 Agent，问我应该“直接写一个统一 MCP 网关”还是“给每个 Java 服务各写一个 MCP Server”？听完我的回答后请犀利点评利弊。`
  },
  {
    id: 26,
    code: 'L26',
    chapter: 6,
    phase: 2,
    langTag: 'JS/TS',
    title: 'Plan-and-Execute 范式：先画作战图，再逐一攻坚',
    tinyProblem: '对比 ReAct“走一步看一步”的短视问题，实现“Planner 先拆解步骤 → Executor 执行 → Replanner 动态调整”流程。',
    estimatedMinutes: 85,
    jdMapping: ['Plan-and-Execute 范式', '任务分解 (Planning)'],
    concept: {
      summary:
        'ReAct 面对 2~3 步任务很灵活，但遇到 8 步以上的复杂任务（如“核查该 VIP 顾客近 3 笔订单、逐一比对政策、汇总补偿方案并生成致歉信”）时，很容易做到一半**忘掉最初目标或漏掉其中一单**。**Plan-and-Execute** 先用强模型写出明确步骤清单，再按步执行、按需重规划。',
      keyPoints: [
        '三大角色：**Planner**（强模型一次性产出结构化 `steps: string[]`）、**Executor**（可用便宜快模型逐项调工具执行）、**Replanner**（某步失败或发现新情况时更新剩余清单）。',
        '天然省钱又提速：规划只需调 1 次旗舰模型，执行阶段可以用小模型甚至并行跑无依赖的子步骤！',
        '缺点也很明显：对简单单步问题多了一次规划调用，反而增加延迟——千万别所有问题都无脑套 Plan-and-Execute。'
      ],
      diagramSteps: [
        { label: 'Planner 拆解计划', detail: '输出结构化步骤清单 [Step1, Step2, Step3]', type: 'llm' },
        { label: 'Executor 逐步执行', detail: '按步骤调用工具并记录产出物', type: 'tool' },
        { label: 'Replanner 动态修订', detail: '发现缺货/异常时改写后续计划', type: 'guard' },
        { label: '全部完成汇总', detail: '整合所有步骤产出生成完整报告', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/planAndExecute.ts',
        language: 'ts',
        caption: '结构化 Planner + 逐步 Executor + 失败触发 Replan',
        code: `interface PlanState {
  goal: string;
  remainingSteps: string[];
  completedLog: { step: string; result: string }[];
}

export async function runPlanAndExecute(goal: string) {
  const state: PlanState = { goal, remainingSteps: await makePlan(goal), completedLog: [] };

  while (state.remainingSteps.length > 0) {
    const currentStep = state.remainingSteps.shift()!;
    const result = await executeSingleStep(currentStep, state.completedLog);
    state.completedLog.push({ step: currentStep, result });

    // 若结果出现异常/新分支，调用 replan 动态修订 remainingSteps
    if (result.includes('缺货') || result.includes('超期')) {
      state.remainingSteps = await replan(state);
    }
  }
  return synthesizeFinalReport(state);
}`
      },
      pitfallWarning: '静态计划（只 Plan 一次绝不 Replan）在现实业务中很脆弱——比如原计划第 2 步“发起换货”，但第 1 步查完发现没库存了，就必须触发 Replan 改成“退款 + 发补偿券”。'
    },
    tasks: [
      { id: 't1', text: '实现 `makePlan(goal)`，用结构化输出生成 3~6 步清晰计划数组' },
      { id: 't2', text: '写通 `runPlanAndExecute` 主流程，测试多订单综合售后排查任务' },
      { id: 't3', text: '对比同一个复杂任务在 ReAct 和 Plan-and-Execute 下的漏步率、总耗时和 Token 成本' }
    ],
    acceptanceCriteria: [
      '面对 4 步以上复合诉求时不再漏项',
      '遇到“原计划走不通”时能触发 Replan 动态调整后续步骤'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '相比纯 ReAct，Plan-and-Execute 架构在成本和稳定性上的主要优势是？',
        options: [
          '完全不需要调用工具',
          '规划阶段全局把控不漏步，且执行阶段可将简单步骤下放给便宜快速的模型或并行执行',
          '对任何简单“你好”都能 10ms 返回',
          '永远不需要处理工具报错'
        ],
        answerIndex: 1,
        explanation: '显式计划清单防止长链路跑偏，且“强模型规划 + 轻模型执行”是工业界经典的降本提效范式。'
      },
      {
        id: 'q2',
        question: '如果用户只是问一句“查一下 ORD-1001 发货了吗”，套用 Plan-and-Execute 会带来什么负面效果？',
        options: [
          '查不到订单',
          '无谓增加至少 1~2 轮规划/汇总 LLM 调用，导致简单问题端到端延迟和 Token 成本翻倍',
          '会导致数据库死锁',
          '完全没有任何副作用'
        ],
        answerIndex: 1,
        explanation: '这就是腾讯 JD 强调的“根据场景选择合适架构模式，而不是无脑套框架”：简单查询直走单步/ReAct，复杂多目标任务才升维到 Plan-and-Execute。'
      }
    ],
    coachPrompt: `我在学习 L26《Plan-and-Execute 范式》。如果我把计划列表升级成带依赖关系的 DAG（比如步骤 1 查订单 A、步骤 2 查订单 B 互不依赖可以并行，步骤 3 依赖 1 和 2 才能汇总），JSON 结构应该怎么设计？请给我出个结构设计挑战让我自己写。`
  },
  {
    id: 27,
    code: 'L27',
    chapter: 6,
    phase: 2,
    langTag: 'JS/TS',
    title: 'Reflexion（自我反思）范式：让 Agent 自己挑错再交卷',
    tinyProblem: '为高要求回复/决策引入“生成 → 反思批评（Evaluator）→ 按批评修订”闭环，并防止陷入无效空转。',
    estimatedMinutes: 75,
    jdMapping: ['自我反思 (Reflection)', 'Reflexion 范式'],
    concept: {
      summary:
        '大模型有个神奇特性：**它“挑错”的能力往往比“一次写对”的能力更强**。Reflexion（反思）模式就是在输出交付前，让一个独立的 Critic/Evaluator 视角对照业务红线打分找茬，把具体批评意见喂回重写，往往能把合规率和回复质量拔高一大截。',
      keyPoints: [
        '真正有效的反思需要**外部客观信号**（工具报错、规则校验失败、单元测试不通过）或**清单式检查标准**（Checklist），否则模型只会自己夸自己“写得很好”。',
        '反思循环必须设硬上限（通常最多 **1~2 轮**）：改两轮还不过就果断转人工或降级，避免无尽内耗拉爆延迟。',
        '把“反思模式”留给高价值环节（如大额投诉赔付方案、合同审查、代码修复），日常简单查询别开反思。'
      ],
      diagramSteps: [
        { label: '初稿生成 (Actor)', detail: '产出售后赔付方案或回复草稿', type: 'llm' },
        { label: '规则+模型质检 (Critic)', detail: '按 4 条业务红线逐项核查打分', type: 'guard' },
        { label: '不通过→定向返工', detail: '携带明确缺陷清单重写（≤2轮）', type: 'tool' },
        { label: '质检通过交付', detail: '输出高合规、无遗漏的最终回复', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/reflexion.ts',
        language: 'ts',
        caption: '带结构化质检清单与最大 2 轮上限的 Reflexion 循环',
        code: `export async function generateWithReflexion(context: string, maxRounds = 2) {
  let draft = await generateDraft(context);

  for (let round = 1; round <= maxRounds; round++) {
    const critique = await evaluateDraft(context, draft); // 返回 { pass: boolean, issues: string[] }
    if (critique.pass) return { final: draft, rounds: round };

    draft = await reviseDraft(context, draft, critique.issues);
  }
  return { final: draft, rounds: maxRounds, needsHumanReview: true };
}`
      },
      pitfallWarning: '只给模型一句“请检查你刚才的回答有没有问题”，属于低效空洞反思（容易产生过度自我怀疑把对的改成错的）；必须给出明确的客观校验项（Checklist）或代码断言！'
    },
    tasks: [
      { id: 't1', text: '编写一份包含 4 条客观红线的 `evaluateDraft` 质检器（是否核对订单号、是否超额赔付、是否泄露内部字段、语气是否得体）' },
      { id: 't2', text: '故意给一个有 2 处瑕疵的草稿，观察 Reflexion 1 轮修订后的变化' },
      { id: 't3', text: '加上 `maxRounds = 2` 上限与延迟记录，体会“质量提升”与“耗时/费用翻倍”的权衡' }
    ],
    acceptanceCriteria: [
      '质检器输出结构化 `{ pass, issues[] }` 而非含糊点评',
      '最多返工 2 轮即收敛退出，绝不无限循环'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么在 Reflexion 模式中，仅让模型“自由反思一下刚才答得好不好”经常效果不佳甚至把对的改错？',
        options: [
          '模型不会中文批评',
          '缺乏客观外部反馈或明确 Checklist 约束时，模型容易出现阿谀奉承（迎合自己）或无端自我怀疑（过度改写）',
          '反思不能超过 10 个字',
          'API 不支持连续调用两次'
        ],
        answerIndex: 1,
        explanation: '论文与工程实践均证明：有外部接地信号（Grounded Feedback，如代码测试结果、规则清单校验）的反思才真正可靠。'
      },
      {
        id: 'q2',
        question: '以下哪个业务场景**最值得**引入 Reflexion 反思环路？',
        options: [
          '查快递单号当前到哪个城市',
          '自动生成高危客诉补偿方案、代码自动修复（配合单测反馈）或法务合同条款审核',
          '打招呼回复“您好，请问有什么可以帮您”',
          '判断用户输入是不是纯数字'
        ],
        answerIndex: 1,
        explanation: 'Reflexion 会增加 1~2 倍延迟与成本，只应用于容错率低、高价值且有明确校验标准的任务。'
      }
    ],
    coachPrompt: `我在学习 L27《Reflexion 自我反思范式》。请帮我把“代码级确定性校验（如正则检查是否泄露了 \`ORD-\` 以外的内部函数名、金额是否超标）”和“LLM 软性语气审查”结合成一个混合 Evaluator，给我出个架构思路。`
  },
  {
    id: 28,
    code: 'L28',
    chapter: 6,
    phase: 2,
    langTag: '架构通用',
    title: 'Tree of Thoughts（思维树）与发散探索的真实适用边界',
    tinyProblem: '看懂 ToT 的“多分支生成 → 剪枝打分 → 择优深入”机制，并清醒判断它何时只是昂贵的炫技。',
    estimatedMinutes: 65,
    jdMapping: ['Tree of Thoughts 范式', '根据场景选择架构模式'],
    concept: {
      summary:
        '腾讯 JD 点名了 **Tree of Thoughts (ToT)**。它的核心是：面对一步错全盘错的复杂决策/推理题，不只走一条思维链，而是**同时生成多个候选方案（分支）→ 评估打分剪枝 → 挑最优路径深入或回溯**。但你必须清楚：它是**最烧 Token 的范式之一**，95% 的普通业务用不上，只在少数高难度决策场景发光。',
      keyPoints: [
        '工作机制：像下棋一样往前看 2~3 步（BFS 广度优先或 DFS 深度优先），每一步用评分器淘汰差方案。',
        '真实适用场景：复杂排班/路线规划、多方案营销策略推演、高难算法/架构权衡、高客单价复杂纠纷的多套和解方案比选。',
        '轻量工程替代品：**Best-of-N（一次性并行生成 3 个候选方案，再由裁判挑最优）**——只做 1 层分叉，就能以 1/5 的成本拿到 ToT 的大部分收益。'
      ],
      diagramSteps: [
        { label: '发散生成 K 个分支', detail: '同时提出 3 套不同售后/运营方案', type: 'llm' },
        { label: '多维度打分剪枝', detail: '按成本、满意度、合规性淘汰劣质分支', type: 'guard' },
        { label: '择优深化或回溯', detail: '对高分方案补齐执行细节', type: 'tool' },
        { label: '输出全局最优解', detail: '适合高价值难题，严控分支宽度防烧钱', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/bestOfN.ts',
        language: 'ts',
        caption: '工业界最常用的轻量 ToT 变体：并行 Best-of-N + 裁判择优',
        code: `export async function runBestOfN(problem: string, n = 3) {
  // 1. 并发生成 N 个不同策略视角的候选方案（延迟仅等于单次调用！）
  const angles = ['优先控制资损成本', '优先挽留高价值 VIP 复购', '平衡规则与快速结案'];
  const candidates = await Promise.all(
    angles.slice(0, n).map((angle) => generateProposal(problem, angle))
  );

  // 2. 由裁判模型按统一评分标准挑出最优方案（或融合优点）
  const winner = await judgeCandidates(problem, candidates);
  return { winner, candidates };
}`
      },
      pitfallWarning: '深度为 3、宽度为 3 的完整 ToT 至少要发起 20~40 次 LLM 调用！面试或方案评审时，能一针见血指出 ToT 的成本瓶颈并提出 `Best-of-N` 折中方案，会显得极有生产实战经验。'
    },
    tasks: [
      { id: 't1', text: '用 `Promise.all` 实现一个 3 分支的 `runBestOfN`，给一个棘手 VIP 投诉同时生成 3 套和解方案并由裁判择优' },
      { id: 't2', text: '算一笔账：对比单次 CoT、3 选 1 Best-of-N 与 3×3 完整 ToT 的 Token 费用与端到端延迟' },
      { id: 't3', text: '总结一张思维表：遇到什么特征的问题才值得开多分支探索？' }
    ],
    acceptanceCriteria: [
      '能准确讲出 ToT 的核心步骤（分解、生成、评估、搜索/剪枝）',
      '能结合成本与延迟，讲清为何生产环境常以并行 Best-of-N 替代深层 ToT'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在真实业务系统中，为什么很少直接上深度 >= 3 的完整 Tree of Thoughts（ToT）？',
        options: [
          '大模型不支持生成多个方案',
          '分支数呈指数级膨胀，会导致 Token 成本和端到端延迟飙升，通常只在极高价值离线规划或用浅层并行 Best-of-N 替代',
          'ToT 只能用于数学加减法',
          'TypeScript 无法写树结构'
        ],
        answerIndex: 1,
        explanation: '计算复杂度随宽度和深度指数增长是 ToT 在实时在线业务落地的最大掣肘。'
      },
      {
        id: 'q2',
        question: '用 `Promise.all` 并行跑 3 个候选方案的 Best-of-N，相比串行生成 3 个方案，最大的工程收益是？',
        options: [
          'Token 总消耗降为 1/3',
          '端到端延迟几乎不增加（等于最慢那 1 个分支 + 1 次裁判），用户等待体验远好于串行',
          '不需要写裁判逻辑',
          '完全没有区别'
        ],
        answerIndex: 1,
        explanation: 'Token 费用虽然是 3 倍，但并发把墙上时钟延迟（Wall-clock Latency）压平到了单次调用量级。'
      }
    ],
    coachPrompt: `我在学习 L28《Tree of Thoughts 与适用边界》。请你给我举 2 个真实互联网业务场景（1 个适合用 ToT/Best-of-N，1 个千万别用），先不揭晓答案让我判断，我答完你再点评我的选型逻辑。`
  },
  {
    id: 29,
    code: 'L29',
    chapter: 6,
    phase: 2,
    langTag: 'JS/TS',
    title: '意图路由（Model & Pattern Routing）：架构降本增效的秘密武器',
    tinyProblem: '在 Agent 入口加一层轻量路由器，把“闲聊/简单查询/复杂多步/高危纠纷”分流到不同模型与架构范式。',
    estimatedMinutes: 75,
    jdMapping: ['端到端延迟优化', 'Token 成本优化', '架构模式选型'],
    concept: {
      summary:
        '为什么大厂线上 Agent 既能保持 90%+ 准确率，又能把成本压低 60%？核心秘密就是**入口路由（Router）**：70% 的简单查询用便宜快模型 + 单步工具直接 1 秒搞定；20% 的标准售后走 ReAct；只有 10% 的复杂疑难才动用旗舰模型 + Plan/Reflexion。',
      keyPoints: [
        '两级分流：**模型路由**（便宜快模型 vs 旗舰推理模型）+ **范式路由**（直接 FAQ / 单步 ReAct / Plan-and-Execute / 转人工）。',
        '路由分类器本身必须**极快极便宜**（用轻量小模型 + 结构化输出，甚至先过一层零延迟关键词/正则规则）。',
        '路由出错要有**向上升级通道（Escalation）**：小模型处理不了或信心不足时，无缝升级给强模型接管。'
      ],
      diagramSteps: [
        { label: '轻量意图路由', detail: '规则 + 小模型 200ms 判断复杂度', type: 'guard' },
        { label: '简单查询分支', detail: '快模型 + 2 个只读工具 → 1 秒返回', type: 'tool' },
        { label: '复杂售后分支', detail: '中强模型 + ReAct + 风控护栏', type: 'llm' },
        { label: '疑难/高危分支', detail: '旗舰模型 + 规划/反思 + HITL 审批', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/router.ts',
        language: 'ts',
        caption: '按复杂度把流量分流到不同模型和架构范式',
        code: `export async function dispatchRequest(userInput: string) {
  const route = await classifyComplexity(userInput); // 用便宜快模型输出 { tier, intent }

  if (route.tier === 'simple_faq') {
    return runFastModel(userInput, { model: 'fast-mini', tools: ['get_refund_policy'] });
  }
  if (route.tier === 'standard_ops') {
    return runReAct(userInput, { model: 'standard-chat', maxSteps: 6 });
  }
  // 复杂多单排查或高危纠纷：启用强模型 + 规划与反思
  return runPlanAndExecute(userInput, { model: 'flagship-reasoner', enableReflexion: true });
}`
      },
      pitfallWarning: '路由器如果本身用了很慢的大模型，或者分类准确率只有 70%，反而会平白多花延迟并把难问题错派给弱模型——路由器本身也必须纳入评测集监控！'
    },
    tasks: [
      { id: 't1', text: '给你的迷你电商助手加上 3 档复杂度路由器（简单咨询 / 标准售后 / 复杂多单）' },
      { id: 't2', text: '为 3 条分支分别配置不同的模型档位和裁剪后的工具子集' },
      { id: 't3', text: '准备 10 条混合难度请求，估算加了路由前后总成本和平均延迟的变化' }
    ],
    acceptanceCriteria: [
      '简单咨询不再触发重型规划循环，工具集也被裁剪到最小',
      '路由器支持“无法判定时默认安全兜底到标准 ReAct 分支”'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在生产环境接入“意图与模型路由”后，最重要的兜底设计原则是什么？',
        options: [
          '路由器置信度低时直接拒答用户',
          '不确定时默认升级到更稳妥的标准/强模型分支（宁可多花几分钱也不误判漏单），并把路由准确率纳入评测',
          '永远把所有流量路由给最便宜的模型',
          '不需要监控路由本身耗时'
        ],
        answerIndex: 1,
        explanation: '安全兜底升级（Fail-safe Escalation）避免弱模型胡乱处理复杂客诉，同时监控路由自身延迟与召回率。'
      },
      {
        id: 'q2',
        question: '如果线上 60% 的请求都是“查物流/问退货政策”这类简单单步请求，引入大小模型路由最显著的效果是？',
        options: [
          '代码变少了',
          '整体平均延迟与 Token 账单同时大幅下降，同时复杂疑难单依然保持旗舰模型的高准确率',
          '所有问题都变成 0 毫秒返回',
          '不再需要任何工具护栏'
        ],
        answerIndex: 1,
        explanation: '二八定律在客服/企业 Agent 中非常明显：用便宜快模型吃掉高频简单流量，把好钢（旗舰模型）用在刀刃上。'
      }
    ],
    coachPrompt: `我在学习 L29《意图路由与大小模型分流》。请你帮我设计一套针对路由器本身的 10 条边界测试用例（比如用户一句话既问政策又顺带要求退一笔 500 元的订单），检验路由器会不会误判成“简单咨询”。`
  },
  {
    id: 30,
    code: 'L30',
    chapter: 6,
    phase: 2,
    langTag: '架构通用',
    title: '第 6 章复盘：画出你的 Agent 核心范式选型决策树',
    tinyProblem: '把确定性工作流、ReAct、Plan-and-Execute、Reflexion、ToT 浓缩成一张拿得出手的架构决策树。',
    estimatedMinutes: 60,
    jdMapping: ['深入理解 Agent 核心范式', '根据场景选择合适架构'],
    concept: {
      summary:
        '读完这章，你已经完整过了一遍腾讯 JD 点名的全部核心范式。今天做一次高价值沉淀：**把“什么场景选什么架构”变成肌肉记忆**。记住 Anthropic 工程博客最经典的一句话：**能用简单确定性工作流解决的，绝不强上复杂自主 Agent。**',
      keyPoints: [
        'Level 0（确定性管道 / Workflow）：步骤 100% 固定（如提取字段 → 查库 → 填模板），直接写代码串联 LLM，最快最稳最省。',
        'Level 1（ReAct）：路径动态变化、需根据工具返回值决定下一步（2~6 步），最通用主力范式。',
        'Level 2（Plan-and-Execute）：长链路多目标（>5 步）、怕漏项、需分工并行。',
        'Level 3（Reflexion / Best-of-N）：高价值高风险输出、有客观校验标准、能接受更高耗时与成本。'
      ],
      diagramSteps: [
        { label: '步骤是否完全固定？', detail: '是 → 确定性 Workflow；否 → 进入 Agent', type: 'guard' },
        { label: '是否超过 5 步多目标？', detail: '否 → ReAct；是 → Plan-and-Execute', type: 'llm' },
        { label: '是否高危且有客观红线？', detail: '是 → 叠加 Reflexion / HITL 审批', type: 'tool' },
        { label: '是否需要多方案权衡？', detail: '是 → 局部叠加并行 Best-of-N', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/paradigm-decision-matrix.ts',
        language: 'ts',
        caption: '一图胜千言：四大范式工程权衡速查表',
        code: `export const PARADIGM_MATRIX = [
  { pattern: 'Deterministic Workflow', latency: '低', cost: '低', control: '极高', bestFor: '步骤固定、强合规流水线' },
  { pattern: 'ReAct',                  latency: '中', cost: '中', control: '中高', bestFor: '动态探索、2~6步工具协作' },
  { pattern: 'Plan-and-Execute',       latency: '中高', cost: '中(可路由降本)', control: '高', bestFor: '长链路复杂多目标任务' },
  { pattern: 'Reflexion / Best-of-N',  latency: '高', cost: '高', control: '极高', bestFor: '高价值交付、代码修复、风控审核' }
] as const;`
      },
      pitfallWarning: '很多工程师的通病是“拿着锤子看什么都是钉子”——把一个固定 3 步的表单审核写成 5 个多 Agent + ToT，结果又慢又贵还天天跑偏。'
    },
    tasks: [
      { id: 't1', text: '针对 4 个真实业务需求（日报摘要、客服售后、竞品调研报告、SQL 自动修复），各自写出你的范式选型和理由' },
      { id: 't2', text: '把你的选型决策树整理进本网站的个人笔记，形成随时可查的架构备忘录' },
      { id: 't3', text: '复习一遍第 6 章错题，确保 4 种范式的短板都能张口说出来' }
    ],
    acceptanceCriteria: [
      '面对任意新业务需求，能在 1 分钟内说出选什么范式、为什么不选更重/更轻的范式',
      '明确理解“Workflow 与自主 Agent 的边界”'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '业务需求是“每天早上 9 点固定拉取昨日 3 张报表数据 → 计算环比波动 → 翻译成中文简报发到企微群”，最合适的架构是？',
        options: [
          '多 Agent 自由辩论 + Tree of Thoughts',
          '确定性代码流水线（定时任务拉数算指标 + 单次 LLM 生成可读简报）',
          '让 ReAct Agent 自己猜要查哪张表',
          '无限循环 Reflexion'
        ],
        answerIndex: 1,
        explanation: '取数和算环比是 100% 确定性逻辑，用代码算最准最快，只在“自然语言总结”这一步调一次 LLM 即可。'
      },
      {
        id: 'q2',
        question: '当一个 Agent 任务既需要多步规划又对最终合规性要求极高时，工程上应该？',
        options: [
          '各种范式互斥，只能选一种',
          '自由组合：用 Plan-and-Execute 做全局拆解，单个步骤内用 ReAct 查证，最终交付前叠加一次 Reflexion 或 HITL 护栏',
          '全部放弃改用规则引擎',
          '只提高 max_tokens 即可'
        ],
        answerIndex: 1,
        explanation: '核心范式是乐高积木而非互斥阵营，真实生产系统经常在不同层级按需组合。'
      }
    ],
    coachPrompt: `我刚完成第 6 章《Agent 核心范式》学习。请你给我 3 个真实且带迷惑性的产品需求，让我给出架构选型（Workflow / ReAct / Plan-and-Execute / Reflexion / Best-of-N），并对我的选型从延迟、成本、可控性三个维度打分。`
  },
  {
    id: 31,
    code: 'L31',
    chapter: 7,
    phase: 2,
    langTag: 'JS/TS',
    title: 'LangGraph.js 核心思想：把 Agent 写成前端熟悉的“状态机”',
    tinyProblem: '吃透 LangGraph 的 `StateGraph`、`Annotation`、`Node`、`Edge`，把第 2 章手写循环翻译成清晰状态图。',
    estimatedMinutes: 85,
    jdMapping: ['LangGraph 框架实战', '主流 Agent 开发框架'],
    concept: {
      summary:
        '为什么 LangGraph 在生产环境远比老式 Chain 框架受欢迎？因为它把黑盒“链条”拆成了**显式有向状态图（StateGraph）**。对于写过 Redux / Zustand / XState 的前端来说，理解 LangGraph 简直降维打击：**`State` 就是 Store，`Reducer` 定义字段怎么合并，`Node` 是纯处理函数，`Conditional Edge` 是状态跳转路由器！**',
      keyPoints: [
        '三个核心抽象：**State（共享状态 Schema + Reducer）**、**Nodes（干活的函数，返回局部状态补丁）**、**Edges（固定边与条件路由边）**。',
        '消息列表通常配一个追加型 Reducer（`messagesStateReducer`），Node 只需 `return { messages: [newMsg] }`，框架自动合并。',
        '相比手写 `for` 循环，LangGraph 的真正杀手锏不在“画图”，而在图执行引擎自带的 **Checkpoint 持久化、时间旅行调试、中断恢复（HITL）与流式事件**。'
      ],
      diagramSteps: [
        { label: 'START → agentNode', detail: '读取 state.messages 调用 LLM', type: 'llm' },
        { label: '条件边 shouldContinue', detail: '有 tool_calls → toolsNode；否则 → END', type: 'guard' },
        { label: 'toolsNode 执行工具', detail: '返回 { messages: toolResults } 合并进 State', type: 'tool' },
        { label: '回环至 agentNode', detail: '显式闭环，每步 State 自动快照', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/graph/basicReActGraph.ts',
        language: 'ts',
        caption: '用前端 Redux 视角一眼看懂 LangGraph.js 状态图',
        code: `import { StateGraph, Annotation, START, END } from '@langchain/langgraph';

const AgentState = Annotation.Root({
  messages: Annotation<ChatMessage[]>({ reducer: (prev, next) => [...prev, ...next], default: () => [] }),
  stepCount: Annotation<number>({ reducer: (_, next) => next, default: () => 0 })
});

const graph = new StateGraph(AgentState)
  .addNode('agent', agentNode)
  .addNode('tools', toolsNode)
  .addEdge(START, 'agent')
  .addConditionalEdges('agent', (state) =>
    hasToolCalls(state) && state.stepCount < 8 ? 'tools' : END
  )
  .addEdge('tools', 'agent')
  .compile();`
      },
      pitfallWarning: '不要因为用了 LangGraph 就把每个 3 行 `if/else` 都拆成 15 个 Node——节点划分按“状态边界 / 需要断点恢复 / 需要独立观测的阶段”来分，图越干净越好调试。'
    },
    tasks: [
      { id: 't1', text: '对照前端 Redux/Pinia 理解 `Annotation.Root` 中的状态字段与 Reducer 合并函数' },
      { id: 't2', text: '把你第 2 章的纯手写 `runReAct` 用 `StateGraph` 重写，加上 `agent` 和 `tools` 两个节点与条件边' },
      { id: 't3', text: '对比两版代码：说说在“简单 2 节点 ReAct”下，手写和 LangGraph 各自什么感受？' }
    ],
    acceptanceCriteria: [
      'LangGraph.js 版本成功跑通多步查订单与查政策流程',
      '能清晰解释 `State Reducer` 和 `Conditional Edge` 的作用'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 LangGraph 中，为什么给 `messages` 状态字段配置 Reducer（如追加合并）而不是默认覆盖？',
        options: [
          'JavaScript 不支持变量赋值',
          '每个 Node 只需返回本步新产生的局部消息，由 Reducer 自动安全地追加进全局 State，避免节点间相互覆盖丢失历史',
          '覆盖会导致内存泄漏',
          'Reducer 可以自动压缩图片'
        ],
        answerIndex: 1,
        explanation: '与 Redux Reducer 思想完全一致：节点返回增量补丁，框架统一合并状态，让多节点甚至并行分支合流成为可能。'
      },
      {
        id: 'q2',
        question: '如果只需要一个最简单的 10 行循环且无需中断恢复、无需持久化回放，是否必须引入 LangGraph？',
        options: [
          '必须引入，否则不算 Agent',
          '没必要，纯原生 SDK 手写循环更轻更透明；当你需要持久化 Checkpoint、跨请求人工审批断点、复杂多分支状态流转时，LangGraph 才真正物超所值',
          'LangGraph 只支持单步调用',
          '手写循环无法调用工具'
        ],
        answerIndex: 1,
        explanation: '懂工具更要懂边界：知道“什么时候不该用框架”恰恰是资深工程师的标志。'
      }
    ],
    coachPrompt: `我刚用 LangGraph.js 重写了 L31 的 ReAct 状态图。请帮我检查我的 \`AgentState\` 设计：除了 \`messages\` 和 \`stepCount\`，如果我要把第 3 章写的 \`verifiedOrders\` 和 \`riskFlag\` 也放进图状态里，它们的 Reducer 分别应该写成“覆盖”还是“合并”？`
  },
  {
    id: 32,
    code: 'L32',
    chapter: 7,
    phase: 2,
    langTag: 'JS/TS',
    title: 'LangGraph Checkpoint：跨请求持久化与“时间旅行”调试',
    tinyProblem: '给状态图接入 Checkpointer，实现同一 `thread_id` 多轮续聊、服务重启不丢进度，以及回退到任意一步重跑。',
    estimatedMinutes: 75,
    jdMapping: ['LangGraph 深入应用', '记忆管理 (Memory)'],
    concept: {
      summary:
        '还记得 L20 留下的那个问题吗？“服务重启或跨小时等待时，纯内存循环的状态怎么保住？” **Checkpoint（检查点）**就是答案：图每走完一个 Node，就把当前完整 `State` 按 `thread_id` 存一份快照。下次请求带着同一个 `thread_id` 进来，瞬间接续上次状态！',
      keyPoints: [
        '开发阶段用 `MemorySaver` 零依赖体验；生产环境换 `PostgresSaver` / `SqliteSaver` / `RedisSaver`，业务图代码一行不改！',
        '每一步都有独立 `checkpoint_id`，你可以查看历史状态快照，甚至修改第 3 步的某个状态值再从第 3 步重新分叉执行（**Time Travel 调试**，定位线上 Bug 神器）。',
        '注意 State 序列化限制：放进 `AgentState` 的数据必须是可 JSON 序列化的纯对象，别把数据库连接、函数闭包塞进 State。'
      ],
      diagramSteps: [
        { label: '传入 thread_id', detail: 'config: { configurable: { thread_id } }', type: 'user' },
        { label: '每节点自动落盘快照', detail: 'Checkpoint #1 → #2 → #3 持久保存', type: 'guard' },
        { label: '多轮自然续聊', detail: '第二轮只传新 user 消息自动衔接历史', type: 'llm' },
        { label: 'Time Travel 回溯', detail: '可从任意历史快照修改状态重新分支运行', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/graph/checkpointDemo.ts',
        language: 'ts',
        caption: '接入 Checkpointer，按 thread_id 自动管理多轮持久化状态',
        code: `import { MemorySaver } from '@langchain/langgraph';

const checkpointer = new MemorySaver(); // 生产可无缝替换为 SqliteSaver / PostgresSaver
const app = workflow.compile({ checkpointer });

const config = { configurable: { thread_id: 'session-user-01' } };

// 第 1 轮对话
await app.invoke({ messages: [{ role: 'user', content: '查一下 ORD-1001' }] }, config);

// 第 2 轮对话（无需手动传历史 messages，自动从 Checkpoint 恢复！）
await app.invoke({ messages: [{ role: 'user', content: '那帮我看看它能不能退货？' }] }, config);`
      },
      pitfallWarning: '把不可序列化的对象（如 `Map`、`Set`、函数实例）直接放进 Graph State，在用内存 `MemorySaver` 时看似正常，一切换到 `PostgresSaver` 落盘就会立刻炸报错！坚持用纯 JSON 对象与数组。'
    },
    tasks: [
      { id: 't1', text: '给第 31 课的 LangGraph.js 加上 `MemorySaver`，跑通带同一 `thread_id` 的连续 3 轮追问' },
      { id: 't2', text: '调用 `app.getStateHistory(config)` 打印所有历史快照，直观感受每一步的状态变化' },
      { id: 't3', text: '把 `State` 中的 `Map/Set` 全部替换为可 JSON 序列化的普通对象/数组' }
    ],
    acceptanceCriteria: [
      '不同 `thread_id` 之间会话状态完全隔离，互不串台',
      '能读取并打印单次会话的完整历史 Checkpoint 列表'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么 LangGraph 的 State 字段要求必须是可 JSON 序列化的纯数据结构（尽量避免 Class 实例、闭包、Map）？',
        options: [
          'TypeScript 不支持 Map',
          '因为生产环境的 Checkpointer 需要把每步 State 序列化后持久化到 Postgres/Redis，不可序列化对象会导致存盘失败或恢复丢数据',
          'JSON 比 Map 运行更快',
          '大模型直接读取 State 内存地址'
        ],
        answerIndex: 1,
        explanation: 'Durable Execution（持久化执行）的前提就是状态可序列化、可跨进程反序列化恢复。'
      },
      {
        id: 'q2',
        question: 'Checkpoint 的“时间旅行（Time Travel）”能力在调试复杂 Agent 时有什么独特价值？',
        options: [
          '可以预测明天的订单',
          '线上第 5 步出错时，可直接加载第 4 步快照微调输入或工具结果重跑，无需从第 1 步重新花时间和 Token 重来',
          '可以跳过 API Key 验证',
          '能自动修复前端 CSS 样式'
        ],
        answerIndex: 1,
        explanation: '面对多步长链路 Bug，能够从出错前的检查点局部重放是极强的工程调试提效手段。'
      }
    ],
    coachPrompt: `我在学习 L32《LangGraph Checkpoint 持久化》。线上多用户并发时，\`thread_id\` 应该怎么设计（例如 \`userId:conversationId\`）才能防止跨用户越权恢复别人的会话快照？请给我讲讲安全校验的最佳做法。`
  },
  {
    id: 33,
    code: 'L33',
    chapter: 7,
    phase: 2,
    langTag: 'JS/TS',
    title: 'Human-in-the-loop（人机协同断点）：高危操作暂停等人工拍板',
    tinyProblem: '实现“退款金额 > 200 元时自动挂起执行，等人工在界面点批准/改金额/驳回后，原地恢复继续走完”。',
    estimatedMinutes: 85,
    jdMapping: ['LangGraph 深入应用', '复杂业务系统操作'],
    concept: {
      summary:
        '这是企业敢不敢把 AI Agent 放进真实生产系统的**生死线**。全自动 Agent 一旦出错就是真金白银资损；而 **Human-in-the-loop (HITL)** 让 Agent 平时跑得飞快，一碰到高危动作（大额退款、删数据、发全员邮件）就自动在 Checkpoint 处优雅挂起，把拟执行参数推给人类审核，人类点“批准 / 修改参数 / 驳回”后无缝续跑。',
      keyPoints: [
        '两种挂起方式：**静态中断**（`interruptBefore: ["highRiskTools"]`）或**动态条件中断**（`interrupt({ tool, args, reason })`，仅当 `amount > 200` 时才暂停）。',
        '人类不只是点“同意/拒绝”，还可以**修改参数后放行**（例如模型申请退 399，运营改成部分退 100 并附理由继续）。',
        '如果人工点击“驳回”，不要直接让程序崩掉，而是把驳回理由作为 Tool 结果塞回给模型，让模型礼貌向顾客解释替代方案！'
      ],
      diagramSteps: [
        { label: '触发大额退款', detail: 'amount=399 > 200 触发动态 interrupt', type: 'guard' },
        { label: '保存断点返回挂起态', detail: 'SSE 推送 hitl_pause 事件及待审参数', type: 'tool' },
        { label: '人工审批操作', detail: '批准 / 修改金额 / 驳回并填理由', type: 'user' },
        { label: '原地 Resume 续跑', detail: '带审批结论恢复图执行并通知顾客', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/graph/hitlRefund.ts',
        language: 'ts',
        caption: '动态条件中断：小额自动放行，大额挂起等待人工决策',
        code: `import { interrupt, Command } from '@langchain/langgraph';

async function refundNode(state: RefundState) {
  const { orderId, amount, reason } = state.pendingRefund;
  if (amount > 200) {
    // 原地挂起！把待审批信息推给前端，等待后续 Command({ resume })
    const decision = interrupt({
      type: 'HIGH_VALUE_REFUND',
      orderId,
      amount,
      reason,
      message: \`订单 \${orderId} 退款 \${amount} 元超过 200 元阈值，请人工审批\`
    }) as { approved: boolean; adjustedAmount?: number; note?: string };

    if (!decision.approved) {
      return { messages: [{ role: 'tool', content: \`人工审核驳回：\${decision.note ?? '不符合全额退款'}\` }] };
    }
    return executeRefund(orderId, decision.adjustedAmount ?? amount, reason);
  }
  return executeRefund(orderId, amount, reason);
}
// 人工点击批准后调用：app.invoke(new Command({ resume: { approved: true } }), config);`
      },
      pitfallWarning: '挂起审批期间，原订单可能被顾客取消或被其他客服处理完了——Resume 恢复执行写操作前，一定要再次检查业务最新状态与幂等键！'
    },
    tasks: [
      { id: 't1', text: '在你的状态图里给 `create_refund` 加上 `amount > 200` 触发挂起、人工批准/驳回后恢复的完整闭环' },
      { id: 't2', text: '同时验证 3 条路径：批准放行、修改金额放行、驳回后由 Agent 给顾客礼貌解释' },
      { id: 't3', text: '在本地练习脚本中模拟“大额退款审批”触发 `interrupt()`，亲自验证挂起断点、修改金额并从 Checkpoint 恢复输出' }
    ],
    acceptanceCriteria: [
      '小额退款（<=200 元）丝滑自动完成，大额退款（>200 元）100% 挂起等待人工',
      '人工驳回后 Agent 能自然接话安抚顾客，不报错中断'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当人工审批员在 HITL 界面点击“驳回大额退款（理由：商品已拆封影响二次销售）”后，Agent 最理想的行为是？',
        options: [
          '直接给前端返回 500 报错',
          '把人工驳回理由作为工具反馈传回模型，让模型结合规则向顾客礼貌说明原因并提出折中方案（如补偿券）',
          '偷偷绕过审批再次发起退款',
          '清空整个聊天记录'
        ],
        answerIndex: 1,
        explanation: '让模型感知人工决策并体面收尾，才是真正完整的人机协同闭环。'
      },
      {
        id: 'q2',
        question: '高危操作在 HITL 挂起 2 小时后人工才点“批准”，恢复执行时最容易忽略的隐患是？',
        options: [
          '前端按钮变色',
          '2 小时内原订单状态可能已经变化（如已通过其他渠道退款），恢复瞬间必须重新校验最新状态与幂等性',
          'JSON 格式会过期',
          'Node 进程不能运行超过 1 小时'
        ],
        answerIndex: 1,
        explanation: '异步长等待必然伴随状态漂移（TOCTOU 竞态），恢复执行前二次核验最新业务状态是生产级铁律。'
      }
    ],
    coachPrompt: `我在学习 L33《Human-in-the-loop 人机协同断点》。如果我想在不引入 LangGraph 的纯手写 Node 服务里自己实现同样的“大额退款挂起 + 接口恢复”机制，需要把哪些运行时数据存到数据库或 Redis 里？请帮我列出最小数据表字段。`
  },
  {
    id: 34,
    code: 'L34',
    chapter: 7,
    phase: 2,
    langTag: 'JS/TS',
    title: 'LangGraph 条件分支与并行 Fan-out / Fan-in 编排',
    tinyProblem: '把串行查“订单 + 库存 + 政策 + 历史投诉”改造成图内的并行分支扇出（Fan-out）与汇聚（Fan-in）。',
    estimatedMinutes: 75,
    jdMapping: ['LangGraph 深入应用', '端到端延迟优化'],
    concept: {
      summary:
        '面对复杂售后排查，如果按顺序一个节点一个节点查，4 个耗时 1 秒的接口就要等 4 秒。利用图编排的 **Fan-out（扇出并行）→ Fan-in（汇聚汇总）**，可以把多个互不依赖的调研节点同时跑完，再汇总给决策节点，大幅压低端到端延迟。',
      keyPoints: [
        '从同一个上游节点连出多条边到 `checkOrder`、`checkPolicy`、`checkHistory`，LangGraph 会在同一 Superstep 自动并发调度它们。',
        '所有并行分支共同指向下游汇聚节点 `synthesizer`，框架自动等所有分支合并完各自 State 字段后才触发汇总。',
        '并行写入同一个 State 数组字段时，必须定义好累加型 Reducer（如 `(a, b) => [...a, ...b]`），否则并行结果会互相覆盖！'
      ],
      diagramSteps: [
        { label: '入口拆解节点', detail: '提取 orderId 与用户问题', type: 'user' },
        { label: 'Fan-out 并发扇出', detail: '同时跑查单 / 查政策 / 查库存 3 个节点', type: 'tool' },
        { label: 'Fan-in 自动汇聚', detail: 'Reducer 安全合并 3 份证据进 State', type: 'guard' },
        { label: '决策节点输出', detail: '信息齐全一次决策，延迟骤降', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/graph/parallelFanOut.ts',
        language: 'ts',
        caption: '并行扇出查证 + 汇聚决策的状态图连线',
        code: `const workflow = new StateGraph(InvestigationState)
  .addNode('parseInput', parseInputNode)
  .addNode('fetchOrder', fetchOrderNode)
  .addNode('fetchPolicy', fetchPolicyNode)
  .addNode('fetchInventory', fetchInventoryNode)
  .addNode('decide', decideNode)
  .addEdge(START, 'parseInput')
  // Fan-out：三个节点同一拍并发执行
  .addEdge('parseInput', 'fetchOrder')
  .addEdge('parseInput', 'fetchPolicy')
  .addEdge('parseInput', 'fetchInventory')
  // Fan-in：全部完成后汇聚到 decide
  .addEdge(['fetchOrder', 'fetchPolicy', 'fetchInventory'], 'decide')
  .addEdge('decide', END);`
      },
      pitfallWarning: '并行分支中如果某个非核心节点（比如查历史评价）超时报错，不要让它直接抛错拖死整条图——在节点内部 catch 降级写入 `{ warnings: ["历史记录暂不可用"] }` 让主流程照常汇总。'
    },
    tasks: [
      { id: 't1', text: '把“查单 + 查政策 + 查库存”改造成 Fan-out / Fan-in 图结构，分别给每个节点加 600ms 模拟延迟' },
      { id: 't2', text: '验证总耗时从 1800ms 降到 ~650ms，且 3 份数据完整汇聚到 `decide` 节点' },
      { id: 't3', text: '模拟其中一个非核心分支报错，验证节点内降级保护不拖垮整体决策' }
    ],
    acceptanceCriteria: [
      '并行分支结果通过 Reducer 正确合并，无互相覆盖',
      '实测总耗时接近最慢单分支耗时而非三者之和'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 LangGraph 并行分支中，如果两个同时执行的节点都返回 `{ findings: ["xxx"] }`，但 `findings` 字段没有配置追加型 Reducer，会发生什么？',
        options: [
          '框架会自动拼接',
          '会出现并发写入冲突报错（InvalidUpdateError）或后写覆盖先写导致数据丢失',
          '只会慢一点',
          '会自动转成对象'
        ],
        answerIndex: 1,
        explanation: '并行节点向同一 State Key 写入时，必须明确提供归约合并函数（Reducer）才能安全汇聚。'
      },
      {
        id: 'q2',
        question: '一个并行调研图里有 3 个并行分支，其中 1 个是次要辅助信息（如用户历史偏好）接口超时了，最佳容错做法是？',
        options: [
          '直接终止整个 Agent 让用户重试',
          '在该辅助节点内部捕获异常并返回降级空结果 + 警告标记，让其余 2 个核心分支顺利汇聚继续决策',
          '一直等待 10 分钟直到超时接口恢复',
          '删掉另外两个分支的数据'
        ],
        answerIndex: 1,
        explanation: '局部降级（Graceful Degradation）保证核心可用性，不让次要依赖的单点抖动瘫痪主业务。'
      }
    ],
    coachPrompt: `我在学习 L34《LangGraph 并行 Fan-out / Fan-in》。如果并行分支的数量不是写死的 3 个，而是运行时才知道（例如用户一口气贴了 N 个订单号，需要动态扇出 N 个查单任务），LangGraph 里怎么用 \`Send\` API 实现动态并行？请给我一个极简概念示例。`
  },
  {
    id: 35,
    code: 'L35',
    chapter: 7,
    phase: 2,
    langTag: 'JS/TS',
    title: '第 7 章复盘：纯手写 vs LangGraph 真实代码对比报告',
    tinyProblem: '把你第 4 章手写版和第 7 章 LangGraph 版摆在一起逐项打分，沉淀出属于你自己的框架选型观。',
    estimatedMinutes: 60,
    jdMapping: ['主流 Agent 框架优劣与适用边界', '实战落地经验'],
    concept: {
      summary:
        '腾讯 JD 特别要求“**能说清楚每个框架的优劣和适用边界**”。背网上别人总结的八股文一问就露馅；但你现在两版都亲手写过，把它们从代码量、调试难度、断点恢复、团队协作 4 个维度一对照，得出的结论就是你最硬核的工程经验。',
      keyPoints: [
        '**手写原生循环胜在**：零外部抽象依赖、升级无痛、对流式细节与异常逻辑 100% 掌控、极适合单一核心循环。',
        '**LangGraph 胜在**：长周期多分支流程可视化、开箱即用的 Checkpoint 持久化与 HITL 中断恢复、Time Travel 调试、多人按 Node 拆分并行开发。',
        '**常见坑点**：LangGraph 概念较多（State/Reducer/Command/Interrupt），版本迭代快，如果只是做个简单单轮问答或 2 步工具调用，上它属于杀鸡用牛刀。'
      ],
      diagramSteps: [
        { label: '代码复杂度对比', detail: '简单循环手写更短；含 HITL 时图更整洁', type: 'user' },
        { label: '调试体验对比', detail: '手写断点直达；图靠快照回放占优', type: 'tool' },
        { label: '长期维护对比', detail: '手写怕堆成面条；框架怕大版本重构', type: 'guard' },
        { label: '沉淀个人选型表', detail: '形成有实测支撑的架构判断力', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/handwritten-vs-langgraph.md',
        language: 'bash',
        caption: '建议在笔记里用这 5 个维度给自己两版代码打分',
        code: `# 实测复盘维度（1~5分）
1. 首次跑通 ReAct 的代码量与心智负担
2. 加入 Zod 校验与故障重试的顺手程度
3. 实现“大额退款暂停 + 跨小时恢复”的工程难度
4. 线上出错时定位根因的耗时
5. 团队 3 个工程师协作开发不同业务分支的清晰度`
      },
      pitfallWarning: '切忌陷入“框架崇拜”或“反框架极端主义”——好工程师的标志是手里既有零框架手写的能力，又能熟练驾驭状态图框架并在合适的场景做取舍。'
    },
    tasks: [
      { id: 't1', text: '将你的手写版与 LangGraph 版在相同 4 个电商场景下各跑一遍，记录代码行数与调试感受' },
      { id: 't2', text: '在下方笔记区写一份 200 字以内的《手写 vs LangGraph 真实对比复盘》' },
      { id: 't3', text: '思考：如果你所在公司的前端/全栈团队要上线第一个客服 Agent，你会推荐哪一个作为 v1？为什么？' }
    ],
    acceptanceCriteria: [
      '能脱口而出 LangGraph 至少 2 个不可替代的亮点和 2 个明显短板',
      '产出自己的第一手对比复盘笔记'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在架构评审时，有同事提议“把所有简单 AI 摘要接口全部统一改成 LangGraph 跑”，你最合理的工程回应是？',
        options: [
          '完全赞成，统一用最重的框架最规范',
          '反对一刀切：简单单步摘要直接封装轻量 SDK 调用即可；只有涉及多分支状态流转、持久化断点或 HITL 审批的复杂 Agent 才引入 LangGraph',
          '所有场景都应该禁止使用任何框架',
          '建议改用 Dify 拖拽替代所有后端代码'
        ],
        answerIndex: 1,
        explanation: '按复杂度分层选型是成熟架构师的标志，避免为简单需求背上不必要的框架包袱。'
      },
      {
        id: 'q2',
        question: '相比纯手写循环，LangGraph 在以下哪项需求上的工程省力程度最高？',
        options: [
          '调一次 OpenAI 接口输出一段文案',
          '跨小时挂起等待人工审核、服务重启后从断点恢复执行、以及多节点并行扇出/汇聚',
          '写一个正则校验订单号',
          '在控制台打印彩色日志'
        ],
        answerIndex: 1,
        explanation: '持久化状态机（Checkpoint + Interrupt/Resume + Parallel Fan-out）正是手写最繁琐、而 LangGraph 价值最高的甜点区。'
      }
    ],
    coachPrompt: `请帮我审阅我刚写的《手写 vs LangGraph 对比复盘》：[粘贴你的复盘]。如果面试官追问“那你觉得 LangGraph 在生产环境最容易踩的 2 个深坑是什么？”，请结合真实工程经验给我补充视角。`
  },
  {
    id: 36,
    code: 'L36',
    chapter: 8,
    phase: 2,
    langTag: 'JS/TS',
    title: '记忆管理（Memory）分层架构：短期、语义与情景记忆',
    tinyProblem: '理清 Agent 记忆不是“把聊天记录全塞进向量库”，设计出三层各司其职的记忆模型。',
    estimatedMinutes: 75,
    jdMapping: ['记忆管理 (Memory)', 'Agent 核心系统开发'],
    concept: {
      summary:
        '人类记事分三层，生产级 Agent 也一样。很多人一提 Memory 就只知道“上 RAG 向量库”，结果把乱七八糟的闲聊全向量化，查出来一堆噪声。真正好用的记忆系统分成清晰的三层：**短期工作记忆、长期语义记忆（用户画像/事实）、情景记忆（历史成功经验轨迹）**。',
      keyPoints: [
        '**短期记忆（Working / Session Memory）**：当前对话 `messages` + `RunContext`（已查到的订单和中间变量），随会话结束或压缩回收。',
        '**长期语义记忆（Semantic Memory）**：跨会话持久保留的结构化用户事实（如“该 VIP 顾客偏好顺丰快递、对耳塞过敏、常买电子产品”）。',
        '**情景记忆（Episodic Memory）**：过往处理同类棘手客诉的“成功解决路径”，遇到相似新案子时召回参考（本质上就是动态进化的 Few-shot！）。'
      ],
      diagramSteps: [
        { label: '短期工作记忆', detail: '当前会话消息 + 刚查到的订单态', type: 'user' },
        { label: '长期语义记忆', detail: '结构化用户画像/偏好（KV/JSON/向量）', type: 'tool' },
        { label: '情景经验记忆', detail: '相似历史成功工单的排障/赔付路径', type: 'llm' },
        { label: '按需组装注入', detail: '只把与当前问题相关的记忆送进 Prompt', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/memory/memoryModel.ts',
        language: 'ts',
        caption: '清晰分层的用户长期记忆结构（结构化优先于盲目向量化）',
        code: `export interface UserSemanticMemory {
  userId: string;
  tier: 'normal' | 'vip';
  preferences: {
    preferredCarrier?: string;
    contactChannel?: 'sms' | 'phone' | 'in_app';
  };
  facts: Array<{
    key: string;       // 如 "allergy_or_note"
    value: string;     // 如 "偏好无接触配送"
    confidence: number;
    updatedAt: string;
  }>;
}`
      },
      pitfallWarning: '对于“用户偏好、VIP 等级、历史订单号”这类明确的结构化事实，直接用普通数据库 JSON/KV 字段存和查比塞进向量数据库准 100 倍且零检索漂移！'
    },
    tasks: [
      { id: 't1', text: '给你的迷你电商助手设计 `UserSemanticMemory` 结构，并在本地 JSON 里预置 2 个用户的长期偏好' },
      { id: 't2', text: '在 `buildDynamicPrompt` 中按当前 `userId` 加载长期记忆，测试顾客说“按我平时习惯寄补发件”时 Agent 是否记得顺丰偏好' },
      { id: 't3', text: '画出你项目的三层记忆数据流图，明确每层的存储介质和生命周期' }
    ],
    acceptanceCriteria: [
      '开启一个全新会话（新 `thread_id`）后，Agent 依然记得同一用户的长期偏好',
      '能讲清结构化 KV 记忆与向量检索记忆各自最适合存什么'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '要记住“用户 U-01 偏好顺丰发货、是黑卡 VIP、手机号尾号 8821”这类跨会话事实，最稳妥的首选存储方式是？',
        options: [
          '全塞进 System Prompt 给所有用户共享',
          '结构化用户档案表/JSON（按 userId 精确查询注入），而不是盲目扔进模糊向量检索',
          '靠大模型权重自己记住',
          '只存在前端 sessionStorage 里'
        ],
        answerIndex: 1,
        explanation: '明确的结构化用户事实用精确键查（Exact Lookup）100% 召回且零噪声；海量非结构化文档或过往长对话才需要语义向量检索。'
      },
      {
        id: 'q2',
        question: '“短期工作记忆”和“长期记忆”最核心的区别在于？',
        options: [
          '短期记忆只能存数字',
          '短期记忆绑定单次任务/会话的即时上下文与中间变量，长期记忆跨会话持久化沉淀用户画像与可复用经验',
          '长期记忆不需要占用输入 Token',
          '两者完全一样'
        ],
        answerIndex: 1,
        explanation: '区分作用域（单次会话 vs 跨会话沉淀）是避免上下文爆炸和信息遗忘的基础。'
      }
    ],
    coachPrompt: `我在学习 L36《Agent 三层记忆架构》。请帮我思考一个真实痛点：在迷你电商场景里，哪些用户说的话**应该**写入长期记忆，哪些**绝对不应该**写（比如一次性的临时情绪或某次偶发地址）？请给我一套写入筛选准则。`
  },
  {
    id: 37,
    code: 'L37',
    chapter: 8,
    phase: 2,
    langTag: 'JS/TS',
    title: '长期记忆的写入、冲突更新与遗忘策略',
    tinyProblem: '解决“用户上个月说喜欢圆通，今天说以后千万别发圆通”的记忆冲突，实现提取 → 比对 → 覆写/淘汰闭环。',
    estimatedMinutes: 80,
    jdMapping: ['记忆管理 (Memory)', 'Agent 核心系统开发'],
    concept: {
      summary:
        '记忆系统最难的不是“查”，而是**“写和更新”**。如果只增不改，三个月后用户的长期记忆里就会同时躺着“喜欢圆通”和“讨厌圆通”两条矛盾记录，模型直接精神分裂。成熟的记忆引擎（如 Mem0 思路）在写入时会做 **ADD / UPDATE / DELETE / NOOP** 四选一决策。',
      keyPoints: [
        '异步抽取：在每轮或会话结束后，用一个便宜小模型在**后台异步**抽取值得长期保存的新事实（不阻塞当前用户回复延迟！）。',
        '冲突消解（Upsert）：把新抽取的事实与该用户已有记忆比对，决定是新增（ADD）、更新旧值（UPDATE）、删除失效事实（DELETE）还是无需操作（NOOP）。',
        '遗忘与过期（TTL）：给每条记忆打 `updatedAt` 和来源会话 ID，过期的临时偏好自动衰减清理，同时给用户提供“查看/删除我的记忆”控制权。'
      ],
      diagramSteps: [
        { label: '会话结束后台触发', detail: '异步抽取候选事实，零增加主链路延迟', type: 'user' },
        { label: '召回旧记忆比对', detail: '取出当前用户的相关历史记忆条目', type: 'tool' },
        { label: '四态决策引擎', detail: '输出 ADD / UPDATE / DELETE / NOOP', type: 'llm' },
        { label: '原子落盘 + TTL', detail: '覆写旧冲突事实并保留时间戳', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/memory/memoryUpdater.ts',
        language: 'ts',
        caption: '借鉴 Mem0 的四态记忆冲突消解接口设计',
        code: `type MemoryOp =
  | { action: 'ADD'; key: string; value: string }
  | { action: 'UPDATE'; key: string; newValue: string; reason: string }
  | { action: 'DELETE'; key: string; reason: string }
  | { action: 'NOOP' };

export function applyMemoryOps(existing: Record<string, string>, ops: MemoryOp[]) {
  const next = { ...existing };
  for (const op of ops) {
    if (op.action === 'ADD') next[op.key] = op.value;
    if (op.action === 'UPDATE') next[op.key] = op.newValue;
    if (op.action === 'DELETE') delete next[op.key];
  }
  return next;
}`
      },
      pitfallWarning: '千万别在用户发消息的主请求链路里同步跑“记忆抽取 + 冲突更新 LLM 调用”——那会让每句话凭空多等 1~2 秒！记忆写入一律异步后台跑。'
    },
    tasks: [
      { id: 't1', text: '实现 `applyMemoryOps` 支持 `ADD / UPDATE / DELETE / NOOP` 四种记忆操作' },
      { id: 't2', text: '模拟两次连续对话：第一次说“平时帮我发顺丰”，第二次说“以后改发京东物流，不要顺丰”，验证旧记录被正确 `UPDATE` 而非并存冲突' },
      { id: 't3', text: '确保记忆抽取放在主回复返回之后的后台异步任务中执行' }
    ],
    acceptanceCriteria: [
      '偏好变更后旧事实被准确覆写，不再出现自相矛盾的记忆条目',
      '记忆抽取完全不阻塞前端拿到主回复的速度'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么长期记忆的抽取与更新操作，在架构上应该放到“回复用户之后的后台异步流程”里执行？',
        options: [
          '同步代码写不出来',
          '记忆写入不需要立即影响本轮回复，异步化可以彻底消除它对用户端到端响应延迟（Latency）的影响',
          '后台异步调用大模型免费',
          '数据库只允许异步写入'
        ],
        answerIndex: 1,
        explanation: '把非阻塞后置工作（记忆抽取、日志归档、离线质检）全部移出关键路径，是降低 Agent 响应延迟的黄金法则。'
      },
      {
        id: 'q2',
        question: '如果长期记忆系统只做“不断往向量库追加新片段（Append-only）”而不做冲突更新，运行一段时间后最典型的问题是？',
        options: [
          '向量库会自动去重合并',
          '新旧矛盾事实同时被召回塞进上下文，导致模型输出自相矛盾或沿用早已过期的旧偏好',
          '检索速度会变快',
          '没有任何副作用'
        ],
        answerIndex: 1,
        explanation: '只增不改是早期简易 RAG 记忆的最大死穴，必须配合版本时间戳与 Upsert 冲突消解。'
      }
    ],
    coachPrompt: `我在学习 L37《长期记忆写入与冲突更新》。请给我写一段 150 字以内的高质量 System Prompt，专门用来驱动廉价小模型对比 \`existingMemories\` 和 \`latestTranscript\` 并稳定输出 \`MemoryOp[]\` JSON 数组。`
  },
  {
    id: 38,
    code: 'L38',
    chapter: 8,
    phase: 2,
    langTag: '架构通用',
    title: '主流多 Agent 框架横评：AutoGen vs CrewAI vs Semantic Kernel',
    tinyProblem: '不必全写一遍，但要看透这 3 个 JD 点名框架的核心抽象、最强项和生产痛点，形成清晰选型视野。',
    estimatedMinutes: 70,
    jdMapping: ['主流 Agent 开发框架', '能说清优劣与适用边界'],
    concept: {
      summary:
        '腾讯 JD 列出 6 个框架（LangGraph、AutoGen、CrewAI、Semantic Kernel、Dify、Coze），要求“深入用过 2~3 个，说清优劣与适用边界”。你已经深入了手写与 LangGraph，今天我们横向解剖另外三个代码级框架的灵魂与软肋。',
      keyPoints: [
        '**AutoGen（微软，事件驱动/对话驱动）**：强项是**多 Agent 自由对话与代码沙箱执行**（比如 Coder 和 Reviewer 互怼写代码），新版转向异步事件驱动架构；短板是自由群聊容易失控跑题、成本难预测，强合规业务流程反而不如状态图稳。',
        '**CrewAI（角色驱动）**：强项是**极低门槛的角色/任务编排（Role + Goal + Backstory + Task）**，写内容/调研流水线 20 分钟出活；短板是抽象偏高、底层 Prompt 和流式控制黑盒感强，深度定制细粒度状态和复杂容错时容易撞墙。',
        '**Semantic Kernel（微软，企业级插件内核）**：强项是 **C#/.NET、Java、Python 企业级多语言支持**与插件化依赖注入架构，深受传统大企业（Azure/微软生态）青睐；短板是社区活跃度和前沿 Agent 原语迭代略慢于 LangGraph。'
      ],
      diagramSteps: [
        { label: 'LangGraph（图状态机）', detail: '强可控、HITL、生产复杂业务首选', type: 'guard' },
        { label: 'AutoGen（对话/事件）', detail: '多角色自由博弈、代码生成与执行强', type: 'llm' },
        { label: 'CrewAI（角色分工）', detail: '上手最快，适合内容/调研快速原型', type: 'tool' },
        { label: 'Semantic Kernel（企业）', detail: 'C#/Java 传统企业工程规范与插件体系', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/framework-landscape.ts',
        language: 'ts',
        caption: '4 大代码级框架的核心抽象一句话速记',
        code: `export const CODE_FRAMEWORKS = {
  LangGraph:      { core: '显式状态图 (StateGraph)',  pro: '可控性极高/持久化/HITL',   con: '学习曲线陡/样板代码多' },
  AutoGen:        { core: '多 Agent 消息对话/事件',   pro: '协作与代码沙箱强',         con: '群聊易发散/成本难精确预估' },
  CrewAI:         { core: '角色+任务清单 (Crew)',     pro: '上手极快/语义直观',         con: '黑盒感较强/细粒度控制弱' },
  SemanticKernel: { core: '企业级 Plugin Kernel',     pro: '.NET/Java 友好/企业治理好', con: '前沿生态社区相对偏小' }
};`
      },
      pitfallWarning: '切忌为了凑简历把 6 个框架各跑一个 Hello World——深入吃透“纯手写 + LangGraph + 1 个低代码（Dify/Coze）”，再结合原理讲透其余几个的定位差异，含金量高得多。'
    },
    tasks: [
      { id: 't1', text: '对比 CrewAI 的“角色设定”与 LangGraph 的“显式状态图”，想清楚为什么强风控售后更偏向后者' },
      { id: 't2', text: '翻看 AutoGen 或 CrewAI 官方的一个 30 行核心示例，体验其 API 风格差异' },
      { id: 't3', text: '把这 4 个框架的优劣与适用场景总结成自己的 4 句口述版笔记' }
    ],
    acceptanceCriteria: [
      '能准确区分“状态机驱动（LangGraph）”、“对话驱动（AutoGen）”、“角色任务驱动（CrewAI）”三种范式差异',
      '遇到具体业务场景能快速排除不合适的框架'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '如果你要做一个“涉及资金退款、必须严格按步骤核查、超过 200 元必须挂起等人工审批”的企业核心系统，哪类框架抽象最匹配？',
        options: [
          '让 5 个角色自由群聊决定退不退款',
          '显式状态图编排（如 LangGraph）或自研状态机，精确掌控每一条流转边与中断检查点',
          '纯随机抽签',
          '只写一段 10 字 System Prompt'
        ],
        answerIndex: 1,
        explanation: '越靠近资金与核心交易链路，越需要显式、确定性的状态转移与可审计断点。'
      },
      {
        id: 'q2',
        question: '产品经理希望“今天下午就出一个自动搜集竞品新闻、总结亮点并写成公众号初稿的内部小原型”，哪种选择交付最快？',
        options: [
          '从零用 C++ 写一个分布式 Agent 引擎',
          '用 CrewAI（角色+任务直观封装）或 Dify/Coze 工作流快速拼出原型验证效果，验证有价值后再考虑工程化重构',
          '先花 2 个月搭 K8s 集群',
          '手写自定义 HTTP 协议栈'
        ],
        answerIndex: 1,
        explanation: '快速验证阶段追求低门槛高效率，容错率高的内容生成场景正是 CrewAI 和低代码平台的最佳主场。'
      }
    ],
    coachPrompt: `我在学习 L38《主流多 Agent 框架横评》。请模拟一场技术选型辩论：我来主张“团队做企业售后 Agent 应该选 LangGraph 而不是 CrewAI”，你来扮演偏好 CrewAI 的同事向我提出 2 个尖锐反驳，锻炼我的架构思辨能力。`
  },
  {
    id: 39,
    code: 'L39',
    chapter: 8,
    phase: 2,
    langTag: '架构通用',
    title: 'Dify / Coze 低代码平台实测：画布编排的天花板在哪里？',
    tinyProblem: '亲手用 Dify 或 Coze 搭一个简化版售后工作流，实测总结低代码平台的甜蜜点与 4 大工程瓶颈。',
    estimatedMinutes: 80,
    jdMapping: ['Dify / Coze 实战', '框架适用边界'],
    concept: {
      summary:
        '很多非研发同学会问：“既然 Dify / Coze 拖拖拽拽就能出 Agent，那公司为什么还要花高薪招 AI Agent 开发工程师？”今天你亲自拖一遍流程就会瞬间明白：**低代码极其擅长从 0 到 0.6 的快速验证，但从 0.6 到 0.95 的生产深水区，它会在版本控制、自动化评测、复杂代码逻辑与深度业务集成上遇到明显天花板。**',
      keyPoints: [
        '**低代码最强项**：非技术人员/运营可参与、内置知识库 RAG 与模型切换开箱即用、1 小时就能出可演示 MVP 给老板看。',
        '**低代码 4 大工程上限**：1) Git Diff / Code Review / 多人并行开发极其痛苦（只能导出一大坨 DSL YAML）；2) 复杂状态机、动态并发、细粒度工具报错自愈很难用画布表达；3) 难以融入企业自动化 CI/CD 评测门禁；4) 深度对接复杂内部鉴权、微服务和自定义流式前端交互受限。',
        '**大厂常见组合打法**：业务探索期用 Dify/Coze 极速验证 PMF，跑通商业闭环后把核心高频链路用代码（TS/Python + LangGraph/自研）工程化沉淀！'
      ],
      diagramSteps: [
        { label: '0 → 0.6 极速验证', detail: 'Dify/Coze 拖拽画布 1 小时出 MVP', type: 'tool' },
        { label: '撞上工程深水区', detail: 'Git 协作难 / 复杂容错难 / 自动评测难', type: 'guard' },
        { label: '0.6 → 0.95 代码化', detail: '迁入代码仓库：单测 + Eval CI + 细粒度监控', type: 'llm' },
        { label: '理性分工共存', detail: '长尾轻量需求留低代码，核心交易走代码工程', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/lowcode-vs-code.ts',
        language: 'ts',
        caption: '判断一个需求该用 Dify/Coze 还是写代码的 5 条红绿灯准则',
        code: `export const USE_CODE_WHEN = [
  '需要多人协作、Git 版本评审与严格灰度发布',
  '涉及资金/权限/状态机挂起（HITL）与强幂等保护',
  '需要跑 100+ 样本的自动化回归评测与 CI 门禁',
  '工具超过 8 个、有复杂依赖编排与定制化故障自愈',
  '前端需要高度定制化的流式交互与生成式 UI'
];`
      },
      pitfallWarning: '不要看不起低代码平台！运营/内部轻量知识问答用 Dify 半天搞定，如果你非要手写两周代码，在业务视角看反而属于“不懂投入产出比”。'
    },
    tasks: [
      { id: 't1', text: '在 Dify 或 Coze 上花 30 分钟搭一个包含“意图分类 → 查规则 → 生成回复”的简易售后工作流' },
      { id: 't2', text: '故意尝试在画布里实现“接口 500 重试 + 参数 Zod 自愈 + 超过 200 元弹窗改金额”，亲身感受它的卡点在哪里' },
      { id: 't3', text: '在笔记里记下你的真实对比结论：什么需求留给 Dify/Coze，什么需求必须写代码？' }
    ],
    acceptanceCriteria: [
      '实际体验过低代码工作流编排与调试过程',
      '能客观说出低代码平台的 3 个核心优势与 3 个工程瓶颈'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当一个 AI Agent 项目进入 5 名工程师协同开发、每周迭代 3 版、每次上线前必须跑 200 条回归评测的阶段，低代码画布平台最大的短板是？',
        options: [
          '画布界面不好看',
          '难以像代码一样做细粒度 Git Branch/Merge/Code Review、单元测试以及与企业 CI/CD 评测门禁深度集成',
          '低代码平台不能接大模型',
          '画布不支持中文'
        ],
        answerIndex: 1,
        explanation: '软件工程几十年沉淀下来的版本控制、模块化复用、测试与发布体系，正是纯代码工程在规模化后的核心优势。'
      },
      {
        id: 'q2',
        question: '以下哪个场景最适合直接用 Dify / Coze 而不是让工程师从零写代码？',
        options: [
          '公司核心支付退款执行 Agent',
          'HR 部门临时需要一个“员工报销制度文档问答助手”，3 天内上线且后续由 HR 自己维护文档',
          '高并发 1000 QPS 的个性化实时交易助手',
          '需要深度定制前端画布协作的 Coding Agent'
        ],
        answerIndex: 1,
        explanation: '文档问答类、非核心交易、需业务方自主维护的轻量场景是 Dify/Coze 性价比最高的领地。'
      }
    ],
    coachPrompt: `我在学习 L39《Dify / Coze 低代码边界》。如果老板问我：“隔壁团队用 Coze 两天就做出了一个演示版售后机器人，为什么我们还需要花几周做代码工程化？”请你帮我组织一段不卑不亢、用业务风险和数据说话的 1 分钟沟通话术。`
  },
  {
    id: 40,
    code: 'L40',
    chapter: 8,
    phase: 2,
    langTag: 'JS/TS',
    title: 'Phase 2 期中里程碑：协议、范式与架构全景体检',
    tinyProblem: '整合 MCP、三层记忆、范式路由与 LangGraph.js，完成课程过半的系统级回顾与薄弱点清零。',
    estimatedMinutes: 80,
    jdMapping: ['MCP 生态', '核心范式', '主流框架边界', '记忆管理'],
    concept: {
      summary:
        '走到 L40，你已经完成了整个 80 课旅程的整整一半！现在回头看腾讯 JD 的前半部分（核心系统、工具生态 MCP、核心范式、主流框架边界、记忆管理），你不再是停留在听过名词，而是每一项都亲手拆过、写过、对比过。接下来下半场，我们将攻克最能拉开工程差距的两大王牌：**数据驱动评测体系（Phase 3 前半）**、**前端流式交互（Phase 3 后半）**和**Python/多 Agent/部署（Phase 4）**。',
      keyPoints: [
        '盘点你的工具箱：原生 ReAct 内核 + MCP 协议 + 意图路由 + Plan/Reflexion + LangGraph 状态机/HITL + 三层记忆模型。',
        '打开你的《Agent 踩坑手册》，把前 8 章零散笔记打好标签（如 `#工具幻觉` `#上下文` `#状态机` `#安全`）。',
        '期中自检核心问题：**“现在如果我改了一句 Prompt 或换了一个模型，我怎么确定整个 Agent 到底是变好了还是暗地里变差了？”**——带着这个问题，无缝进入 Phase 3《评测体系》！'
      ],
      diagramSteps: [
        { label: 'Phase 1 基础夯实', detail: '零框架 ReAct / ToolRegistry / 故障自愈', type: 'tool' },
        { label: 'Phase 2 架构升维', detail: 'MCP / 多范式路由 / LangGraph / 记忆', type: 'llm' },
        { label: '梳理踩坑手册', detail: '沉淀前 40 课核心复盘与选型矩阵', type: 'guard' },
        { label: '开启 Phase 3 评测', detail: '从“凭感觉调优”迈向“数据驱动工程”', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/midterm-checklist.ts',
        language: 'ts',
        caption: '期中核心能力自检清单（6 项全绿即可自信进入评测阶段）',
        code: `export const MIDTERM_SKILLS = [
  '能脱离任何框架，40 行代码手写带熔断的流式 ReAct 循环',
  '能用 Zod + 依赖守卫 + 幂等键把写操作资损风险封死在代码层',
  '能独立写出 TypeScript MCP Server/Client 并处理身份上下文透传',
  '能按场景在 Workflow / ReAct / Plan-and-Execute / Reflexion 间做取舍',
  '能用 LangGraph.js 实现 Checkpoint 持久化与大额操作 HITL 断点恢复',
  '能客观讲出 手写 vs LangGraph vs AutoGen/CrewAI vs Dify/Coze 的边界'
];`
      },
      pitfallWarning: '学到一半最容易陷入“只堆新功能、不验稳定性”的陷阱——接下来的第 9~10 章（评测体系）看似没有新炫酷功能，却是区分资深 Agent 工程师与初级玩家的最大分水岭。'
    },
    tasks: [
      { id: 't1', text: '逐条核对上面的 6 项期中自检清单，找出最没把握的 1 项回头重刷一遍对应自测题' },
      { id: 't2', text: '进入本网站的「踩坑手册」页面，检查并整理前 8 章的笔记标签与复盘摘要' },
      { id: 't3', text: '预热第 9 章：在本地练习仓库里先列出准备用于基线评测的 4 项核心指标（工具准确率、完成率、延迟、Token 成本）' }
    ],
    acceptanceCriteria: [
      '前 8 章核心概念无明显盲区，能用自己的话串起完整架构图',
      '明确下一阶段要量化的 4 项评测指标（工具准确率、完成率、延迟、Token 成本）'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在把一个 Agent 从“能跑的原型”推向“敢上生产的系统”的过程中，以下哪件事最常被自学者忽略、却最能决定迭代成败？',
        options: [
          '换一个更炫酷的聊天界面背景色',
          '建立可重复执行的自动化评测集（Golden Dataset）与核心指标看板，防止每次改 Prompt“修好一个坏掉三个”',
          '把所有主流框架全部安装到 package.json 里',
          '把 System Prompt 写成 1 万字散文'
        ],
        answerIndex: 1,
        explanation: '没有自动化回归评测，Agent 的每一次改动都在赌博，越改越不敢动，这是工程落地的头号痛点。'
      },
      {
        id: 'q2',
        question: '当产品同学说“我觉得昨天改完 Prompt 后 Agent 回答变笨了”，成熟的 Agent 工程师第一步应该？',
        options: [
          '凭感觉赶紧把 Prompt 改回上一版',
          '调出对应 Trace 日志看具体哪一步出错，并用回归评测集跑对比数据定位是工具选择、上下文裁剪还是模型输出退化',
          '跟产品同学争论其实没有变笨',
          '直接把 temperature 改成 0.9'
        ],
        answerIndex: 1,
        explanation: '用 Trace 定位具体坏案 + 用评测集量化对比，彻底告别玄学吵架。'
      }
    ],
    coachPrompt: `我完成了 Phase 2（前 40 课期中里程碑）！请你对我做一次 4 题快速口试，分别覆盖 MCP 安全、范式选型、LangGraph HITL 和记忆冲突更新，每题只给一个简短的真实故障场景，看我能不能快速给出靠谱方案。`
  }
];
