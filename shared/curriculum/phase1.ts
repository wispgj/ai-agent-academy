import type { Lesson } from '../types';

export const PHASE1_LESSONS: Lesson[] = [
  {
    id: 1,
    code: 'L01',
    chapter: 1,
    phase: 1,
    langTag: 'JS/TS',
    title: '调通 OpenAI 兼容 API 与理解消息协议',
    tinyProblem: '用 30 行原生 fetch/SDK 调通大模型对话，并打印出真实的 Token 消耗与响应耗时。',
    estimatedMinutes: 60,
    jdMapping: ['Agent 核心系统开发', 'Token 成本意识'],
    concept: {
      summary:
        '别被市面上五花八门的大模型名字吓住——管它是 DeepSeek、通义千问、OpenAI 还是本地 Ollama，聊起天来全都在讲同一套「普通话」：**OpenAI 兼容的 Chat Completions HTTP 协议**。对前端来说，它本质就是一个普通的 `POST` 接口：塞进去一段聊天记录数组 `messages`，它吐回来一句回复外加一张「账单」（`usage`）。今天不装任何重型框架，30 行原生 `fetch` 直接把这条链路捅穿。',
      keyPoints: [
        '大模型天生是个「金鱼脑」（无状态 Stateless）：它压根记不住你上一句说过啥。网页版里丝滑的「多轮连续对话」，背后全是客户端每次把整段历史 `messages` 从头到尾重新打包发一遍——聊得越久、上下文越肥，每轮账单涨得越快。',
        '写第一行代码就装上「油表」和「秒表」：顺手把 `prompt_tokens`（输入账单）、`completion_tokens`（输出账单）和端到端耗时 `Latency` 打在终端里。写 Agent 没成本和延迟体感，上线就容易给云厂商做慈善。',
        '把三件套扔进 `.env`，随时无缝换厂商：`LLM_BASE_URL`、`LLM_API_KEY`、`LLM_MODEL` 全走环境变量。今天跑 DeepSeek、明天切千问或本地 Ollama，业务代码一行不用改。'
      ],
      diagramSteps: [
        { label: '打包聊天剧本', detail: 'system 写人设 + user 提需求，装进 messages 数组', type: 'user' },
        { label: '发一发 POST 请求', detail: '带上 model、temperature 与 messages 敲开 /chat/completions', type: 'llm' },
        { label: '拆包看回复和账单', detail: '校验 HTTP 状态码，读取 choices[0].message 与 usage', type: 'guard' },
        { label: '终端打印仪表盘', detail: '输出回复文本、Token 消耗与毫秒级耗时', type: 'output' }
      ],
      codeSnippet: {
        filename: 'lessons/phase1/L01-hello-llm.ts',
        language: 'ts',
        caption: '不依赖重型框架，用原生 fetch 调通任意 OpenAI 兼容接口并记录耗时与 Token',
        code: `const start = Date.now();
const res = await fetch(\`\${process.env.LLM_BASE_URL}/chat/completions\`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: \`Bearer \${process.env.LLM_API_KEY}\`
  },
  body: JSON.stringify({
    model: process.env.LLM_MODEL || 'deepseek-chat',
    temperature: 0.2,
    messages: [
      { role: 'system', content: '你是迷你电商售后助手，回答简洁客观。' },
      { role: 'user', content: '你好，介绍一下你能帮顾客处理哪些售后问题？' }
    ]
  })
});
if (!res.ok) {
  throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
}
const data = await res.json();
console.log('Reply:', data.choices?.[0]?.message?.content);
console.log('Usage:', data.usage, 'Latency(ms):', Date.now() - start);`
      },
      pitfallWarning:
        '千万别图省事把 `API Key` 塞进浏览器前端代码直接调厂商接口！只要有人打开 F12 Network 面板，你的 Key 三秒钟就会变成全网共享公益额度——密钥必须留在本地脚本或后端代理里，且第一时间把 `.env` 加进 `.gitignore`。'
    },
    practice: {
      repoName: 'ai-agent-practice',
      filePath: 'lessons/phase1/L01-hello-llm.ts',
      runCommand: 'npm run lesson L01'
    },
    tasks: [
      { id: 't1', text: '在本地 `ai-agent-practice` 的 `.env` 中配好 `LLM_BASE_URL / LLM_API_KEY / LLM_MODEL`，并确认 `.env` 已加入 `.gitignore`' },
      { id: 't2', text: '亲手编写并运行 `lessons/phase1/L01-hello-llm.ts`，分别把 `temperature` 设为 0 和 1，肉眼对比同一问题的输出稳定性' },
      { id: 't3', text: '在控制台打印 `usage.prompt_tokens`、`usage.completion_tokens` 与本次请求的毫秒级耗时' }
    ],
    acceptanceCriteria: [
      '能用大白话讲清：为什么大模型本身没有「会话状态」，聊得越久单轮越贵',
      '本地脚本成功返回文本且稳定输出 Token 账单与毫秒级耗时'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '线上发现同一个 Agent 对同一订单反复追问时，单次请求的费用越来越高，最直接的底层原因是什么？',
        options: [
          '大模型服务端按会话时长阶梯涨价',
          'Chat Completions 接口无状态，每轮都需要把越来越长的历史 messages 全部重新作为输入 Token 发送',
          'JSON 序列化导致网络带宽翻倍',
          'temperature 参数设置过低'
        ],
        answerIndex: 1,
        explanation: '大模型推理是无状态的，每次对话都要把历史上下文完整塞进 `messages` 重算，所以输入 Token 会随轮次线性甚至平方级累计增长。'
      },
      {
        id: 'q2',
        question: '在做需要精准调用业务 API 的电商售后 Agent 时，`temperature` 通常更推荐设为多少？',
        options: ['1.2 ~ 1.5，更有创造力', '0 ~ 0.3，提高指令遵循与参数稳定性', '必须设为 2.0 才能开启工具调用', 'temperature 对工具调用参数毫无影响'],
        answerIndex: 1,
        explanation: '工程类、工具调用类 Agent 需要高度确定性，较低的 temperature（如 0~0.2）能显著降低参数幻觉和格式漂移。'
      }
    ],
    coachPrompt: `1. 先检查我本地代码是否存在超时未处理、HTTP 状态码漏判、环境变量缺失或密钥泄露风险；\n2. 给我出 1 个关于 messages 多轮拼接（并统计累计 Token 涨幅）的小改造题，等我自己动手改完再验收。`
  },
  {
    id: 2,
    code: 'L02',
    chapter: 1,
    phase: 1,
    langTag: 'JS/TS',
    title: '给模型“长出手脚”：单次 Function Calling 原理',
    tinyProblem: '让模型识别用户想查哪个订单，输出结构化的 `tool_calls` 而不是胡编订单状态。',
    estimatedMinutes: 75,
    jdMapping: ['工具调用 (Tool Use)', 'Function Calling'],
    concept: {
      summary:
        '很多人第一次听 Function Calling（工具调用），以为是「大模型远程连进我电脑，替我把函数跑了」——大错特错！大模型依然是个被关在机房里的纯文本大脑，它压根碰不到你的数据库。所谓工具调用，其实是你把一份**「工具菜单」（JSON Schema）**递给它，它看完后给你递回一张**「点菜单」**（我想调 `get_order`，入参是 `{"orderId":"ORD-1001"}`）；真正去厨房炒菜（执行函数、查库）的，还是你自己的 Node 代码，炒完再把菜（结果）端回给它总结。',
      keyPoints: [
        '工具说明书三要素：`name`（菜名）、`description`（什么时候点这道菜）、`parameters`（JSON Schema 规格）。其中 `description` 写得越像人话、边界越清楚，模型就越不容易乱点菜。',
        '盯紧返回体里的暗号：当模型决定叫外援时，`finish_reason` 通常是 `tool_calls`，真正的信息藏在 `message.tool_calls` 数组里——特别注意 `function.arguments` 是个 **JSON 字符串**，不是直接能点出来的 JS 对象！',
        '「一问一答必须成双成对」：本地跑完函数后，必须先把模型刚才吐出的那条含 `tool_calls` 的 `assistant` 消息塞回 `messages`，再紧跟着塞一条 `role: "tool"` 且带同一个 `tool_call_id` 的结果消息，少一条都会直接吃 400 报错。'
      ],
      diagramSteps: [
        { label: '递上工具菜单', detail: '请求时把 get_order 的 JSON Schema 放进 tools 字段', type: 'user' },
        { label: '大脑下达点菜单', detail: '模型返回 tool_calls：申请调用 get_order({orderId})', type: 'llm' },
        { label: '本地代码真干活', detail: '你的 Node 函数解析参数，查真实订单数据拿到 JSON', type: 'tool' },
        { label: '端回结果做总结', detail: '成对追加 assistant + role:tool，第二次请求拿最终答复', type: 'output' }
      ],
      codeSnippet: {
        filename: 'lessons/phase1/L02-single-tool.ts',
        language: 'ts',
        caption: '标准工具声明与「assistant + role:tool」成对回传闭环',
        code: `const tools = [{
  type: 'function',
  function: {
    name: 'get_order',
    description: '根据订单号查询订单的金额、物流状态与商品信息；仅在用户询问具体订单时调用',
    parameters: {
      type: 'object',
      properties: {
        orderId: { type: 'string', description: '订单号，例如 ORD-1001' }
      },
      required: ['orderId']
    }
  }
}];

// 1. 第一次请求：模型如果决定调工具，会返回 assistantMsg.tool_calls
// 2. 本地解析 call.function.arguments，真正执行 get_order(args.orderId)
// 3. 千万别漏：把带 tool_calls 的 assistantMsg + role:'tool' 成对追回 messages
messages.push(assistantMsg);
messages.push({
  role: 'tool',
  tool_call_id: call.id,
  content: JSON.stringify(result)
});
// 4. 发起第二次请求，模型看到真实数据后生成自然语言回复`
      },
      pitfallWarning:
        '新手十有八九会栽在同一个坑里：只往 `messages` 里 push 了 `role: "tool"`，却忘了先把包含 `tool_calls` 的那条 `assistant` 消息放进去！接口会毫不留情地甩给你一个 `400 Bad Request`——记住口诀：「先存它的请求，再交你的答卷」。'
    },
    practice: {
      repoName: 'ai-agent-practice',
      filePath: 'lessons/phase1/L02-single-tool.ts',
      runCommand: 'npm run lesson L02'
    },
    tasks: [
      { id: 't1', text: '定义 `get_order` 工具的 JSON Schema，测试输入“帮我查下订单 ORD-1001 到哪了”并打印完整 `tool_calls` 报文' },
      { id: 't2', text: '安全解析 `tool_calls[0].function.arguments`，调用本地 mock 订单函数拿到真实订单对象' },
      { id: 't3', text: '把 `assistant` 消息和 `role: "tool"` 消息成对拼回 `messages`，发起第二次请求拿到最终自然语言回复，再补测一句“今天天气怎么样”验证不会误调工具' }
    ],
    acceptanceCriteria: [
      '问订单时稳定触发 `get_order`，闲聊问天气时不乱调工具',
      '第二次请求严格依据本地返回的数据作答，不胡编物流进度'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '关于 Function Calling 的执行过程，以下哪项描述是完全正确的？',
        options: [
          '大模型服务器直接通过公网回调你本地的 Node 函数',
          '模型只输出“想调哪个函数 + 参数 JSON 字符串”，由调用方本地执行后再把结果以 role:"tool" 喂回模型',
          '只要传了 tools 参数，模型每轮都必须至少调用一个工具',
          'tool_call_id 可以随便填一个随机字符串'
        ],
        answerIndex: 1,
        explanation: '执行权完全在你的业务代码手里，模型只负责“决策与生成结构化入参”，并且 `tool_call_id` 必须与模型返回的 `call.id` 严格一一对应。'
      },
      {
        id: 'q2',
        question: '为什么很多模型返回 `tool_calls[0].function.arguments` 时需要 `JSON.parse` 并且必须防解析失败？',
        options: [
          '因为规范里 arguments 字段是字符串类型，模型偶尔会输出不合法或截断的 JSON',
          '因为 JavaScript 不支持对象传输',
          '因为 HTTP 头不支持中文',
          '为了加密传输'
        ],
        answerIndex: 0,
        explanation: 'OpenAI 兼容协议中 `function.arguments` 是序列化后的字符串，遇到 `max_tokens` 截断或弱模型时可能出现非法 JSON，必须做安全解析与容错。'
      }
    ],
    coachPrompt: `请帮我 Review 我写的工具 Schema 和两次请求消息拼接逻辑，重点挑刺：\n1. 我的 description 写法是否容易让模型误触发或漏触发；\n2. 如果模型一次吐出 2 个并行 tool_calls，或者 arguments 解析失败，我现在的写法会不会直接崩掉？`
  },
  {
    id: 3,
    code: 'L03',
    chapter: 1,
    phase: 1,
    langTag: 'JS/TS',
    title: '结构化输出（Structured Outputs）与意图分类',
    tinyProblem: '让模型稳定返回严格符合 JSON Schema 的售后意图分类结果，彻底告别正则抠字符串。',
    estimatedMinutes: 60,
    jdMapping: ['Prompt Engineering', '工程化落地'],
    concept: {
      summary:
        '写过 AI 需求的同学大概都干过一件心酸事：在 Prompt 里卑微央求「求求你只输出纯 JSON，千万别带 ```json 代码块也别寒暄」，结果上线第三天模型突然来了句「好的，这是为您整理的 JSON：」，正则瞬间炸锅。**结构化输出（`response_format`）**就是专门来终结这种玄学的——在协议层把输出锁死成合法 JSON，再配上前后端都爱的 **Zod** 做兜底校验，让大模型老老实实变成代码管道里一个强类型节点。',
      keyPoints: [
        '别什么活都硬塞给自主 Agent：像意图路由、情绪识别、订单号抽取这种「确定性流水线里的智能节点」，直接用结构化输出最稳、最快、最省钱。',
        '协议开了 `json_object` 也绝不裸奔：JSON Mode 只保「语法不崩」，不保「字段拼不错、枚举不越界」。收到结果必过一道 `Zod.safeParse`，不通过就走降级分支，绝不让脏数据捅穿下游。',
        '白嫖准确率的隐藏技巧——把 `reason` 写在 `intent` 前面：大模型是按从左到右逐字吐 Token 的，先吐理由再吐结论，相当于悄悄强迫它「先打草稿再交卷」（轻量级 CoT），分类准度肉眼可见地上涨。'
      ],
      diagramSteps: [
        { label: '顾客吐槽进场', detail: '“耳机收到右耳没声音，赶紧给我退钱！”', type: 'user' },
        { label: '锁死 JSON 输出', detail: '携带 response_format 与字段契约发给模型', type: 'llm' },
        { label: 'Zod 安检门', detail: 'safeParse 校验 reason / intent / urgency 合法性', type: 'guard' },
        { label: '强类型路由分发', detail: '直接进 switch 分支，零正则零脏数据', type: 'output' }
      ],
      codeSnippet: {
        filename: 'lessons/phase1/L03-structured-intent.ts',
        language: 'ts',
        caption: '先输出 reason 再输出 intent，再过 Zod 安检门拿到强类型对象',
        code: `import { z } from 'zod';

const IntentSchema = z.object({
  // 把理由放第一位：逼着模型先思考依据，再下分类结论
  reason: z.string().describe('判断意图的一句话依据'),
  intent: z.enum(['query_order', 'refund_request', 'complaint', 'general_faq']),
  extractedOrderId: z.string().nullable(),
  urgency: z.enum(['low', 'medium', 'high'])
});

// 请求体加上 response_format: { type: 'json_object' }
// 拿到 content 后先安全 parse，再交给 Zod 安检：
const parsed = IntentSchema.safeParse(rawJson);
if (!parsed.success) {
  console.warn('结构化输出未过检，走降级路由:', parsed.error.flatten());
} else {
  // parsed.data 已经是 100% 强类型对象，TS 自动补全
  console.log(parsed.data.intent, parsed.data.urgency);
}`
      },
      pitfallWarning:
        '把 `intent` 放第一个、`reason` 放最后一个，效果往往比反过来差一截！因为自回归模型没有「后悔药」——先吐出 `intent` 之后，后面的 `reason` 只会顺着刚才的结论硬圆（事后诸葛亮），而先吐 `reason` 才是真正先思考再拍板。'
    },
    practice: {
      repoName: 'ai-agent-practice',
      filePath: 'lessons/phase1/L03-structured-intent.ts',
      runCommand: 'npm run lesson L03'
    },
    tasks: [
      { id: 't1', text: '定义包含 `reason / intent / extractedOrderId / urgency` 的 Zod Schema，并开启 `response_format: { type: "json_object" }`' },
      { id: 't2', text: '准备 5 句口语化、带情绪的顾客吐槽（包含缺订单号、情绪激动等场景），测试输出是否 100% 通过 `safeParse`' },
      { id: 't3', text: '故意塞一句“又想问物流又想退钱”的复合吐槽，观察 `reason` 字段如何暴露模型的判断逻辑' }
    ],
    acceptanceCriteria: [
      '彻底丢掉正则截取 ```json 的脆弱写法，用 `response_format` + Zod 稳拿强类型对象',
      '能脱口而出：为什么把 `reason` 排在决策字段之前会提升分类准确率'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在自回归大模型生成的 JSON 中，把 `reason`（判断理由）字段放在 `decision`（最终结论）字段之前，主要好处是？',
        options: [
          '减少网络传输体积',
          '迫使模型先生成分析依据再得出结论，起到类似思维链（CoT）的作用，提高决策准确率',
          'JSON 协议规定必须按字母倒序排列',
          '可以绕过 Token 计费'
        ],
        answerIndex: 1,
        explanation: '大模型是从左到右逐 Token 预测的，先生成 `reason` 会进入后续 Token 的注意力上下文，显著减少拍脑袋误判。'
      },
      {
        id: 'q2',
        question: '开启了 `response_format: { type: "json_object" }` 后，为什么业务代码里仍需要用 Zod 做 `safeParse`？',
        options: [
          '不需要，开启后字段名绝对不可能出错',
          'json_object 只保证语法是合法 JSON，不保证字段名拼写、枚举值和必填项完全符合业务契约',
          'Zod 可以替代大模型做推理',
          '为了把 JSON 转成 XML'
        ],
        answerIndex: 1,
        explanation: '普通 JSON Mode 仅约束语法合法，弱模型仍可能漏字段或编造枚举外的值，服务端校验是防止下游崩溃的底线。'
      }
    ],
    coachPrompt: `请针对“迷你电商售后”场景，给我甩 5 条最阴间、最容易让意图分类器翻车的边界话术（比如一句话里既查物流又威胁投诉还带假订单号），等我在本地跑完贴结果，你再帮我一起优化 Schema 和 System Prompt。`
  },
  {
    id: 4,
    code: 'L04',
    chapter: 1,
    phase: 1,
    langTag: 'JS/TS',
    title: '构建迷你电商沙箱数据库（真实业务练手靶场）',
    tinyProblem: '搭出贯穿 16 章的迷你电商本地状态层（订单/库存/规则/优惠券），让 Agent 的每次操作都可客观验真。',
    estimatedMinutes: 75,
    jdMapping: ['实战落地经验', '对接内外部系统 API'],
    concept: {
      summary:
        '为什么网上 90% 的「查天气 Agent 教程」看完就忘、面试还讲不出深度？因为「查天气」既不改数据、也没业务红线，跟真线上业务隔着十万八千里。今天咱们自己搭一座**迷你电商练兵场**：里面既有「签收超 7 天不给退」的死规矩，又有「超 200 元必须找人工审批」的资金红线，还有库存扣减与生鲜特例。后面 15 章的所有 ReAct、MCP、评测与多 Agent，全在这块真靶场上真刀真枪地演练！',
      keyPoints: [
        '种子数据要故意「埋雷」：别全塞乖巧数据，一开始就埋好小额直退、大额审批、超期拒退、生鲜不可退、商品缺货等真实业务边界，专门用来拷打 Agent 的推理能力。',
        '把「只读查询」和「真金白银写操作」劈开两层：查订单、查库存出错大不了重试；但退款、发券一旦重跑就是资损事故，读写分层是后面上幂等锁和人工审批（HITL）的地基。',
        '必配一键「时空倒流」`resetSandbox()`：写操作会改内存/JSON 状态，如果第一轮把 ORD-1001 退干净了、第二轮没重置，后续回归评测就会玄学飘红。'
      ],
      diagramSteps: [
        { label: '埋雷种子数据', detail: '典型订单 + SKU 库存 + 品类售后规则', type: 'user' },
        { label: '只读查询层', detail: 'get_order / check_inventory / get_policy（可安全重试）', type: 'tool' },
        { label: '写操作状态层', detail: 'issue_coupon / create_refund / ticket（留痕+护栏）', type: 'guard' },
        { label: '快照复位与验真', detail: 'resetSandbox() 复位，直接断言 DB 终态判对错', type: 'output' }
      ],
      codeSnippet: {
        filename: 'lessons/phase1/L04-sandbox-db.ts',
        language: 'ts',
        caption: '埋入真实业务边界的迷你电商种子数据与一键复位快照',
        code: `export interface Order {
  orderId: string;
  userId: string;
  skuId: string;
  productName: string;
  category: 'electronics' | 'apparel' | 'fresh';
  amount: number;
  status: 'shipped' | 'delivered' | 'refund_pending' | 'refunded';
  deliveredDaysAgo: number;
}

const SEED_ORDERS: Order[] = [
  { orderId: 'ORD-1001', userId: 'U-01', skuId: 'SKU-HEADSET', productName: '降噪蓝牙耳机 Pro', category: 'electronics', amount: 399, status: 'delivered', deliveredDaysAgo: 2 },
  { orderId: 'ORD-1002', userId: 'U-02', skuId: 'SKU-SHIRT', productName: '纯棉基础款 T 恤', category: 'apparel', amount: 89, status: 'delivered', deliveredDaysAgo: 10 },
  { orderId: 'ORD-1003', userId: 'U-03', skuId: 'SKU-APPLE', productName: '烟台红富士礼盒', category: 'fresh', amount: 128, status: 'shipped', deliveredDaysAgo: 0 }
];

let orders: Order[] = structuredClone(SEED_ORDERS);

export function resetSandbox() {
  orders = structuredClone(SEED_ORDERS);
}`
      },
      pitfallWarning:
        '用 `orders = [...SEED_ORDERS]` 只是浅拷贝！改了 `orders[0].status = "refunded"` 会顺手把 `SEED_ORDERS` 原件也改脏，下次调用 `resetSandbox()` 依然是脏数据——请老老实实用 `structuredClone` 深拷贝。'
    },
    practice: {
      repoName: 'ai-agent-practice',
      filePath: 'lessons/phase1/L04-sandbox-db.ts',
      runCommand: 'npm run lesson L04'
    },
    tasks: [
      { id: 't1', text: '在本地创建订单、库存、退换货规则 3 份种子数据，至少覆盖「小额直退 / 大额需审批 / 超期拒退 / 生鲜特例」4 种业务边界' },
      { id: 't2', text: '把只读查询函数和写操作函数明确拆开，并实现基于 `structuredClone` 的 `resetSandbox()` 复位函数' },
      { id: 't3', text: '写一段自检断言脚本：模拟修改订单状态后执行 `resetSandbox()`，验证原始种子数据未被污染且终态可准确断言' }
    ],
    acceptanceCriteria: [
      '沙箱至少覆盖 4 种差异化业务边界，不再是无状态的玩具 Demo',
      '每次写操作都留下可验证的状态变化，且 `resetSandbox()` 能彻底深拷贝复原'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在构建 Agent 练手或测试靶场时，为什么要强调提供 `resetSandbox()` 状态重置能力？',
        options: [
          '节省磁盘空间',
          '保证每次评测或回归测试都在完全一致的初始业务状态下运行，避免脏数据污染结果',
          '大模型 API 要求每次必须重置数据库',
          '为了清空浏览器缓存'
        ],
        answerIndex: 1,
        explanation: '带写操作的 Agent 会修改业务状态，只有每次测试从确定快照起跑，评测指标和 A/B 对比才具有可复现性。'
      },
      {
        id: 'q2',
        question: '为什么在工具设计阶段就要明确区分“只读工具”和“写操作工具”？',
        options: [
          '只读工具调用不花 Token',
          '写操作往往不可逆或涉及资损，需要单独叠加幂等校验、权限审批（HITL）和审计日志',
          'OpenAI 协议禁止写操作工具',
          '写操作工具不能传参数'
        ],
        answerIndex: 1,
        explanation: '读写分层是生产级 Agent 安全治理的基础：读工具可大胆放开自动重试，写工具必须严控幂等、风险分级与人工确认。'
      }
    ],
    coachPrompt: `请审查我本地的迷你电商沙箱数据与读写分层设计：\n1. 看看有没有浅拷贝污染或状态流转漏洞；\n2. 帮我再补充 2 个真实电商里特别考验 Agent 推理能力的刁钻边界 case（比如部分退款、优惠券抵扣、缺货转补差价等）。`
  },
  {
    id: 5,
    code: 'L05',
    chapter: 1,
    phase: 1,
    langTag: 'JS/TS',
    title: '并行 Tool Calls 处理与第 1 章小复盘',
    tinyProblem: '解决模型单轮同时吐出多个 `tool_calls` 的场景，用 `Promise.allSettled` 并发执行降低延迟。',
    estimatedMinutes: 70,
    jdMapping: ['异步编程经验', '端到端延迟优化'],
    concept: {
      summary:
        '当顾客一口气问「帮我查下 ORD-1001 发货没，再顺便看看同款耳机还有没有货」时，聪明一点的模型才不跟你一问一答磨叽——它会在**同一轮响应里一次性甩出 2 个甚至 N 个 `tool_calls`**！如果你还按 L02 那样只取 `tool_calls[0]`，接口立马翻脸报错；而如果傻傻用 `for...of` 串行等，响应时间直接翻倍。这时候就轮到前端最拿手的并发绝活 **`Promise.allSettled`** 登场了。',
      keyPoints: [
        '协议强迫症「一个萝卜一个坑」：模型本轮吐出 3 个 `tool_calls`，你就必须交回 3 条 `role: "tool"` 消息，且每个 `tool_call_id` 严丝合缝对上号，漏掉任何一个都会直接吃 400 错误。',
        '用 `Promise.allSettled`，别盲用 `Promise.all`：`Promise.all` 是「连坐制」，只要第 2 个查库存接口超时挂了，第 1 个查订单好不容易拿回来的结果也会一起作废；`allSettled` 让每个工具独立结算，把成功结果和报错信息一并回传，模型自己还能兜底圆场。',
        '并发不是万能药：查订单 + 查规则这种无依赖只读操作大胆并发；但「先查资格再扣款」这种有先后因果的写操作，绝对不能并发瞎冲，必须在工具描述里把前置依赖写死。'
      ],
      diagramSteps: [
        { label: '模型批量派单', detail: '单轮同时返回 get_order + get_refund_policy', type: 'llm' },
        { label: 'Promise.allSettled', detail: '并发执行所有独立工具，单点报错不连坐', type: 'tool' },
        { label: '按 ID 逐一交卷', detail: '无论成功失败，严格按 tool_call_id 封装 role:tool', type: 'guard' },
        { label: '单轮汇总作答', detail: '省掉一轮模型往返，端到端耗时近乎腰斩', type: 'output' }
      ],
      codeSnippet: {
        filename: 'lessons/phase1/L05-parallel-tools.ts',
        language: 'ts',
        caption: '用 Promise.allSettled 并发执行多工具，单点失败不拖垮整轮协议',
        code: `const toolResults = await Promise.allSettled(
  assistantMsg.tool_calls.map(async (call) => {
    const fn = toolRegistry[call.function.name];
    if (!fn) return { id: call.id, content: JSON.stringify({ error: '未知工具名' }) };
    const args = JSON.parse(call.function.arguments || '{}');
    const data = await fn(args);
    return { id: call.id, content: JSON.stringify(data) };
  })
);

for (let i = 0; i < toolResults.length; i++) {
  const item = toolResults[i];
  const callId = assistantMsg.tool_calls[i].id;
  messages.push({
    role: 'tool',
    tool_call_id: callId,
    content: item.status === 'fulfilled'
      ? item.value.content
      : JSON.stringify({ error: String(item.reason) })
  });
}`
      },
      pitfallWarning:
        '千万别图省事用 `Promise.all`！一旦并行里的某个工具抛异常，`Promise.all` 会直接中断抛错，不仅丢掉其他已成功工具的结果，还很容易漏填某些 `tool_call_id` 导致整段对话历史损坏。生产环境多工具并发，认准 `Promise.allSettled`。'
    },
    practice: {
      repoName: 'ai-agent-practice',
      filePath: 'lessons/phase1/L05-parallel-tools.ts',
      runCommand: 'npm run lesson L05'
    },
    tasks: [
      { id: 't1', text: '把 L02 的单工具执行代码升级为支持任意数量并发 `tool_calls` 的 `Promise.allSettled` 版本' },
      { id: 't2', text: '给模拟工具人为加上 500ms 延迟，分别用串行 `for...of` 与并发 `Promise.allSettled` 跑同一句复合提问，实测记录耗时差' },
      { id: 't3', text: '故意让其中一个工具抛出异常，验证另一个成功结果与该报错都能按对应 `tool_call_id` 正常回传给模型' }
    ],
    acceptanceCriteria: [
      '模型一次返回多个工具调用时全部正确执行，且逐个按 `tool_call_id` 回传不漏项',
      '单个工具报错不会导致整个并发批次崩溃，模型能据此给出合理降级说明'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当模型一轮返回 3 个 `tool_calls`，但你的代码只执行并回传了前 2 个的结果，接下来再次调用大模型 API 会发生什么？',
        options: [
          '模型会自动忽略第 3 个调用继续回答',
          '绝大多数 OpenAI 兼容接口会直接返回 400 错误，提示缺少对应 tool_call_id 的响应消息',
          '第 3 个工具会在下一轮自动重试',
          '只会稍微增加一点延迟'
        ],
        answerIndex: 1,
        explanation: '协议严格校验每个 `tool_call_id` 必须紧跟一条对应的 `role: "tool"` 消息，缺一不可。'
      },
      {
        id: 'q2',
        question: '为什么并发执行多个工具调用时，优先选 `Promise.allSettled` 而不是 `Promise.all`？',
        options: [
          'Promise.allSettled 执行速度更快',
          '某个工具失败时，依然能收集其他工具的成功结果，并把失败原因按对应 tool_call_id 正常回传给模型做决策',
          'Promise.all 不支持 async 函数',
          'Promise.allSettled 会自动重试失败请求'
        ],
        answerIndex: 1,
        explanation: '`Promise.all` 遇到单个 reject 就会直接中断整个批次；`allSettled` 让每个调用独立结算，保证协议完整性与模型自愈空间。'
      }
    ],
    coachPrompt: `我完成了第 1 章全部 5 课！请你先 Review 我本地的并发工具调度代码，然后扮演大厂面试官，围绕「无状态消息协议、Function Calling、结构化输出、并发工具调用」向我发起 3 个递进式追问（每问一题等我答完再犀利点评并出下一题）。`
  },
  {
    id: 6,
    code: 'L06',
    chapter: 2,
    phase: 1,
    langTag: 'JS/TS',
    title: '纯手写 ReAct 循环：让 Agent 自主走完多步任务',
    tinyProblem: '把“固定调两次 API”改造成通用 `while` 循环，让模型自己决定查几步、什么时候结束。',
    estimatedMinutes: 90,
    jdMapping: ['ReAct 范式', '不无脑套框架'],
    concept: {
      summary:
        'ReAct（Reason + Act）是绝大多数自主 Agent 的心脏。拆穿框架包装后，它的核心代码其实不到 50 行：一个 `while (step < maxSteps)` 循环——只要模型还返回 `tool_calls` 就继续执行工具并喂回观察结果（Observation）；一旦模型不再调工具而是输出文本，循环结束。',
      keyPoints: [
        '循环的三个要素：状态（`messages`）、转移条件（是否包含 `tool_calls`）、终止兜底（`maxSteps`）。',
        '每一步的“思考（Reason）→ 行动（Act）→ 观察（Observation）”天然构成动态多步链路，例如先查订单拿到 `skuId`，再用 `skuId` 去查库存。',
        '只有亲手写过这个 `while` 循环，你后面用 LangGraph 或看 Claude Code 原理时才能一眼看穿本质。'
      ],
      diagramSteps: [
        { label: '进入循环 step++', detail: '检查 step <= maxSteps，否则熔断', type: 'guard' },
        { label: 'LLM 推理决策', detail: '输出 Thought + tool_calls 或最终文本', type: 'llm' },
        { label: '执行工具拿 Observation', detail: '写回 role: tool，进入下一轮循环', type: 'tool' },
        { label: '无 tool_calls 退出', detail: '返回最终答案与完整执行轨迹', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/react.ts',
        language: 'ts',
        caption: '不到 35 行的纯手写 ReAct 核心控制循环',
        code: `export async function runReAct(userInput: string, maxSteps = 8) {
  const messages: ChatMessage[] = [
    { role: 'system', content: buildSystemPrompt() },
    { role: 'user', content: userInput }
  ];

  for (let step = 1; step <= maxSteps; step++) {
    const assistantMsg = await callLLM(messages, ALL_TOOLS);
    messages.push(assistantMsg);

    if (!assistantMsg.tool_calls?.length) {
      return { answer: assistantMsg.content ?? '', steps: step, messages };
    }

    const toolMsgs = await executeToolCalls(assistantMsg.tool_calls);
    messages.push(...toolMsgs);
  }

  return { answer: '任务步骤超过上限，已安全中止并建议转人工处理。', steps: maxSteps, messages };
}`
      },
      pitfallWarning: '绝对不要写没有上限的 `while (true)`！弱模型或工具持续报错时，很容易在两个工具之间来回死循环，一分钟烧光几十万 Token。'
    },
    tasks: [
      { id: 't1', text: '新建 `src/agent/react.ts`，亲手写出上面的多步循环（不要复制框架）' },
      { id: 't2', text: '测试一个必须走 3 步的任务：“帮我查 ORD-1001 能不能退货，如果能退帮我算一下退款规则”' },
      { id: 't3', text: '把 `maxSteps` 故意调小到 1，验证熔断兜底提示是否生效' }
    ],
    acceptanceCriteria: [
      '模型能自主完成 2~3 步串行依赖查询（前一步输出作为后一步输入）',
      '超过 `maxSteps` 时能优雅终止，不会死循环'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '手写 ReAct 循环时，什么信号标志着“Agent 认为任务已经完成，可以退出循环”？',
        options: [
          '循环正好跑到第 3 次',
          '模型返回的消息中不再包含 `tool_calls`（且 finish_reason 为 stop）',
          '工具函数返回了字符串 "DONE"',
          '总 Token 超过 4000'
        ],
        answerIndex: 1,
        explanation: '在标准 Function Calling 驱动的 ReAct 中，模型一旦觉得收集的信息足够作答，就会直接输出文本而不再发起 `tool_calls`，循环自然结束。'
      },
      {
        id: 'q2',
        question: '同样是多步业务流程，什么时候应该优先选 ReAct 而不是写死代码流程？',
        options: [
          '步骤完全固定、每一步条件都清晰的简单表单提交',
          '用户输入高度非结构化、需要根据上一步查询结果动态决定下一步调用什么工具的探索式任务',
          '对延迟要求必须低于 50ms 的高频接口',
          '任何时候都应该用 ReAct 替代所有后端代码'
        ],
        answerIndex: 1,
        explanation: 'ReAct 擅长动态探索与不确定路径；如果路径 100% 确定且低延迟，直接写确定性代码更便宜、更快、更稳。'
      }
    ],
    coachPrompt: `我刚手写完 L06 的 ReAct 循环。请你帮我做一次严格的 Code Review，重点看：\n1. 循环退出条件是否覆盖了 content 为空、finish_reason 为 length 的异常情况；\n2. 如果连续两轮模型调用了完全相同的工具和相同参数（原地打转），该怎么在循环里加“重复调用检测”？\n代码：[粘贴你的 react.ts]`
  },
  {
    id: 7,
    code: 'L07',
    chapter: 2,
    phase: 1,
    langTag: 'JS/TS',
    title: '死循环检测、Token 预算与强制收敛机制',
    tinyProblem: '防止 Agent 原地重复调同一个工具或烧穿 Token 预算，在倒数第 1 步强制它汇总退出。',
    estimatedMinutes: 75,
    jdMapping: ['Agent 核心系统开发', 'Token 成本优化'],
    concept: {
      summary:
        '仅靠 `maxSteps` 硬切往往体验很差：循环一刀切停了，用户只看到一句“超时中止”。生产级 ReAct 循环通常会做三道护栏：**重复调用指纹检测**、**累计 Token/时间预算熔断**、以及**最后一步剥离 tools 强制模型总结现有信息作答**。',
      keyPoints: [
        '把 `(toolName + canonicalArgs)` 拼成签名，如果连续 2 次完全一致，直接注入系统提醒：“你已调用过相同参数，请换思路或直接向用户说明缺少的信息”。',
        '当进入最后 1 步（`step === maxSteps`）或预算接近上限时，不传 `tools` 参数再调一次 LLM，迫使模型基于已收集的 Observation 给出一份有价值的阶段性答复。',
        '把 `AbortController` 绑定全局超时（如 45 秒），避免某个模型响应卡死挂起整个服务。'
      ],
      diagramSteps: [
        { label: '检测调用指纹', detail: '对比历史 (tool + args) 防原地打转', type: 'guard' },
        { label: '检查成本预算', detail: '累计 Token / 耗时是否触达红线', type: 'guard' },
        { label: '最后一步收敛', detail: '传 tools:[] 强制模型基于现状总结', type: 'llm' },
        { label: '安全优雅退出', detail: '输出可读答复 + 标记未完全完成', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/loopGuard.ts',
        language: 'ts',
        caption: '重复调用检测 + 预算熔断 + 最后一步强制收敛',
        code: `const seenCalls = new Set<string>();

export function detectLoop(toolName: string, rawArgs: string): boolean {
  const sig = \`\${toolName}:\${rawArgs.trim()}\`;
  if (seenCalls.has(sig)) return true;
  seenCalls.add(sig);
  return false;
}

// 进入最后一步或预算耗尽时，移除 tools 让模型做最终总结：
if (step === maxSteps || totalTokens > tokenBudget) {
  messages.push({
    role: 'system',
    content: '已达最大步数限制，禁止继续调用工具，请基于已查到的信息向用户清晰汇报结果及待确认事项。'
  });
  const finalMsg = await callLLM(messages, []); // 不传 tools
  return { answer: finalMsg.content, truncated: true };
}`
      },
      pitfallWarning: '注意不要把“换了不同参数的同一工具”（例如先查 ORD-1001 再查 ORD-1002）误判成死循环，指纹必须包含参数本身。'
    },
    tasks: [
      { id: 't1', text: '在 `react.ts` 中加入 `seenCalls` 重复调用指纹检测与 `totalTokens` 累计统计' },
      { id: 't2', text: '实现“到达上限时传空 `tools` 强制总结”的优雅降级逻辑' },
      { id: 't3', text: '故意让一个工具永远返回“未找到数据，请核对订单号”，观察加了护栏前后模型行为的区别' }
    ],
    acceptanceCriteria: [
      '模型连续两次发起相同工具+相同参数时，能收到拦截提示并改变策略',
      '触发步数上限时，用户仍能拿到基于已查信息的友好汇总而非生硬报错'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当 Agent 跑到最大步数限制时，以下哪种收尾方式对用户体验和系统稳定性最好？',
        options: [
          '直接抛出 500 Internal Server Error',
          '自动把 maxSteps 翻倍继续跑',
          '移除 tools 参数并追加一条系统指令，让模型基于已获取的信息做一次结构化总结与人工引导',
          '清空历史消息重新跑一遍'
        ],
        answerIndex: 2,
        explanation: '移除 tools 做“强制收敛”既能严格止损，又能把前面已经花 Token 查到的有效信息体面地交付给用户。'
      },
      {
        id: 'q2',
        question: '做死循环指纹检测时，应该用什么作为去重 key？',
        options: [
          '只用工具名（toolName）',
          '工具名 + 规范化排序后的参数（toolName + normalizedArgs）',
          '只用时间戳',
          '只用用户问题文本'
        ],
        answerIndex: 1,
        explanation: '同一个工具用不同参数查多笔订单是正常行为；只有“工具名 + 相同参数”反复出现才属于原地打转。'
      }
    ],
    coachPrompt: `我在学习 L07《死循环检测与强制收敛》。如果模型很狡猾，两次调用参数只是多了一个空格或者 JSON key 顺序不同（比如 {"a":1,"b":2} 和 {"b":2,"a":1}），怎么写一个规范化的签名函数？请先给我思路提示，不要直接给答案。`
  },
  {
    id: 8,
    code: 'L08',
    chapter: 2,
    phase: 1,
    langTag: 'JS/TS',
    title: '结构化 Trace 日志：让黑盒推理彻底透明',
    tinyProblem: '给手写 ReAct 循环加上结构化事件钩子（onEvent），完整记录每一步耗时、入参、出参与 Token。',
    estimatedMinutes: 65,
    jdMapping: ['Agent 评测与优化', '可观测性'],
    concept: {
      summary:
        '调试 Agent 最崩溃的事就是“只看到最终答错了，不知道错在哪一步”。在接入专业平台（如 Langfuse）之前，最简单高效的工程习惯是在循环里定义一个**标准事件流（Trace Events）**——它既是今天的调试日志，也是第 11 章做前端 SSE 流式渲染的同一套协议！',
      keyPoints: [
        '一条完整的 Trace 由多个 Span/Event 组成：`llm_call`（模型推理）、`tool_exec`（工具执行）、`guard_trigger`（护栏拦截）。',
        '每个事件必须带 `runId`、`step`、`durationMs` 和 `tokens`，方便事后一眼定位“到底是模型慢还是业务 API 慢”。',
        '用回调函数 `onEvent(event)` 解耦核心逻辑与展示层：命令行里 `console.log`，Web 里转成 SSE 推送，评测里存成 JSON。'
      ],
      diagramSteps: [
        { label: '生成 runId', detail: '单次任务全局唯一追踪 ID', type: 'user' },
        { label: '发射结构化事件', detail: 'onEvent({ type, step, durationMs, payload })', type: 'llm' },
        { label: '多端消费同一事件', detail: '终端打印 / SSE 前端 / JSON 日志落盘', type: 'tool' },
        { label: '事后回放排障', detail: '精准定位坏工具或高耗时环节', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/trace.ts',
        language: 'ts',
        caption: '用 onEvent 回调解耦 Agent 内核与日志/SSE 展示层',
        code: `export interface TraceEvent {
  runId: string;
  step: number;
  type: 'thought' | 'tool_call' | 'tool_result' | 'tool_error' | 'final';
  durationMs: number;
  tokens?: { prompt: number; completion: number };
  payload: unknown;
}

// 在 runReAct 中接收可选回调：
export async function runReAct(input: string, onEvent?: (e: TraceEvent) => void) {
  const t0 = Date.now();
  const msg = await callLLM(messages, ALL_TOOLS);
  onEvent?.({ runId, step, type: 'thought', durationMs: Date.now() - t0, tokens: msg.usage, payload: msg });
}`
      },
      pitfallWarning: '记录 Trace 时注意对敏感字段（手机号、身份证、API Key）做脱敏掩码，避免把用户隐私明文写进日志文件。'
    },
    tasks: [
      { id: 't1', text: '定义 `TraceEvent` 类型，并在 `runReAct` 里为 LLM 调用和每个工具执行发射事件' },
      { id: 't2', text: '写一个终端格式化打印器，把每次运行画成清晰的时间线（显示每步毫秒数和 Token）' },
      { id: 't3', text: '将完整 Trace 保存为 `traces/<runId>.json`，方便回放排查' }
    ],
    acceptanceCriteria: [
      '执行一次 3 步任务后，能一眼看出总耗时中“模型思考”与“工具调用”各自占了多少百分比',
      '内核函数 `runReAct` 里不再出现任何散乱的 `console.log`'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么推荐用 `onEvent` 回调发射结构化事件，而不是直接在 Agent 循环里写 `console.log`？',
        options: [
          'console.log 在 Node 里会报错',
          '事件流将核心引擎与输出通道解耦，同一套内核能无缝复用到 CLI、SSE 前端推送和自动化评测日志中',
          'onEvent 会自动压缩 Token',
          '可以让模型推理变快一倍'
        ],
        answerIndex: 1,
        explanation: '事件驱动抽象是工程化的关键：内核只管发射标准事件，上层决定是打印、推前端流还是写入评测记录。'
      },
      {
        id: 'q2',
        question: '线上用户投诉 Agent 响应要等 12 秒，排查性能瓶颈的第一步应该看 Trace 中的哪项数据？',
        options: [
          '只看最终回复的字数',
          '拆分每一轮 LLM 首字/整轮耗时、工具 API 耗时以及总循环步数，找出真正的慢点',
          '直接把前端 loading 动画改快',
          '立刻换更贵的旗舰大模型'
        ],
        answerIndex: 1,
        explanation: '没有耗时拆解就盲目优化往往南辕北辙：有时慢是因为模型走了 6 轮废话，有时是因为某个内部查询 API 卡了 8 秒。'
      }
    ],
    coachPrompt: `我正在学习 L08《结构化 Trace 日志》。这是我的 TraceEvent 定义和打印器：[粘贴代码]。请你帮我检查还漏了哪些关键排障字段（比如工具报错堆栈、模型版本、Prompt 版本号），并说明为什么它们在后续评测里很重要。`
  },
  {
    id: 9,
    code: 'L09',
    chapter: 2,
    phase: 1,
    langTag: 'JS/TS',
    title: '让用户不再干等：Node 端消费模型流式输出（Streaming）',
    tinyProblem: '解析模型返回的 SSE `data: {...}` 分片，正确拼接增量文本与增量 `tool_calls` 参数片段。',
    estimatedMinutes: 85,
    jdMapping: ['异步编程经验', '端到端延迟优化'],
    concept: {
      summary:
        '用户对延迟的感知核心是**首字延迟（TTFT）**而不是总耗时。开启 `stream: true` 后，模型会通过 SSE 逐块吐出 `delta`。最容易踩坑的是：**流式模式下 `tool_calls` 也是分片吐出来的**（先吐函数名，再一片片吐 arguments JSON 字符串），必须按 `index` 自己拼接完整后再执行！',
      keyPoints: [
        '解析 SSE 行流时要保留一个 `buffer` 处理跨 TCP 分包的半行数据（前端写流式时同理）。',
        '用 `Map<number, PartialToolCall>` 按 `delta.tool_calls[i].index` 累加 `id`、`name` 和 `arguments` 字符串。',
        '拿到 `data: [DONE]` 后再决定是直接结束，还是把拼好的 `tool_calls` 送去执行工具进入下一轮。'
      ],
      diagramSteps: [
        { label: 'stream: true 请求', detail: '服务端开始持续吐出 text/event-stream', type: 'llm' },
        { label: '逐行切分 SSE', detail: '缓冲半行，过滤心跳与 [DONE]', type: 'guard' },
        { label: '双通道增量拼接', detail: 'delta.content 实时输出；delta.tool_calls 按 index 拼装', type: 'tool' },
        { label: '大幅降低 TTFT', detail: '用户 1 秒内看到反馈而非死等 10 秒', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/streamParser.ts',
        language: 'ts',
        caption: '流式增量拼接 tool_calls 的关键逻辑',
        code: `const toolMap = new Map<number, { id: string; name: string; arguments: string }>();

function mergeToolDelta(deltas: Array<{ index: number; id?: string; function?: { name?: string; arguments?: string } }>) {
  for (const d of deltas) {
    const cur = toolMap.get(d.index) ?? { id: '', name: '', arguments: '' };
    if (d.id) cur.id += d.id;
    if (d.function?.name) cur.name += d.function.name;
    if (d.function?.arguments) cur.arguments += d.function.arguments;
    toolMap.set(d.index, cur);
  }
}`
      },
      pitfallWarning: '流式传输时 TCP 数据块随时可能把一个中文字符或一行 JSON 从中间劈开，务必使用 `TextDecoder({ stream: true })` 并维护未换行残余 buffer。'
    },
    tasks: [
      { id: 't1', text: '把 `callLLM` 改造成支持 `stream: true`，实现文本实时 `process.stdout.write` 打字机输出' },
      { id: 't2', text: '实现 `mergeToolDelta`，验证流式模式下多步工具调用依然能拼出完整可解析的参数' },
      { id: 't3', text: '对比开启和关闭 stream 时，控制台看到第一个字符的时间差（TTFT）' }
    ],
    acceptanceCriteria: [
      '文本回复实时逐字打印，无中文乱码或半行 JSON 报错',
      '流式模式下单工具和并行多工具调用均可正确拼装并触发执行'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在流式（stream: true）模式下，模型触发 Function Calling 时，`tool_calls` 是如何返回的？',
        options: [
          '流式模式不支持 Function Calling',
          '一次性在最后一条消息里完整返回',
          '分成多个 chunk，通过 `delta.tool_calls[].index` 分片返回 id、name 和 arguments 片段，需自行拼接',
          '会通过另一个 WebSocket 连接返回'
        ],
        answerIndex: 2,
        explanation: '流式协议中工具调用参数也是逐 Token 吐出的，必须按 `index` 维护累加器，等流结束再 `JSON.parse`。'
      },
      {
        id: 'q2',
        question: '为什么在 Node/浏览器读取 SSE 字节流时，必须给 `TextDecoder.decode(chunk, { stream: true })` 传 `stream: true`？',
        options: [
          '开启硬件加速',
          'UTF-8 中文占 3 字节，可能恰好被切分在两个网络分包边界上，stream: true 会暂存半个字符避免乱码',
          '不传会触发 CORS 错误',
          '为了自动解析 JSON'
        ],
        answerIndex: 1,
        explanation: '多字节 UTF-8 字符跨越分包边界时，如果不启用流式解码就会产生 `` 乱码替换符。'
      }
    ],
    coachPrompt: `我在学习 L09《Node 端流式输出与 tool_calls 增量拼接》。下面是我手写的 SSE 解析函数，请帮我挑刺：如果某次返回把两行 \`data:\` 粘在同一个 chunk 里，或者最后缺了换行符，我的代码会不会丢数据？\n代码：[粘贴你的解析器]`
  },
  {
    id: 10,
    code: 'L10',
    chapter: 2,
    phase: 1,
    langTag: 'JS/TS',
    title: '给 ReAct 加上思考引导与第 2 章实战里程碑',
    tinyProblem: '优化 System Prompt 让模型在行动前简明规划，同时防止把内部业务敏感推理暴露给终端用户。',
    estimatedMinutes: 75,
    jdMapping: ['ReAct 范式', 'Prompt Engineering'],
    concept: {
      summary:
        '到第 2 章结束，你已经拥有了一个不靠任何框架的完整流式 ReAct 内核！本节解决一个上线常见痛点：**怎么引导模型在调工具前先想清楚（少走弯路），又不在最终回答里把“我刚才调用了 get_order 数据库表”这类内部细节泄露给顾客？**',
      keyPoints: [
        '在 System Prompt 中明确职责边界：必须先查证再下结论、缺少关键参数（如订单号）时先礼貌追问而不是瞎猜。',
        '区分“内部工具轨迹”与“面向用户的对外回复”：把内部风控规则和 API 名称留给开发者 Trace，对顾客只说人话结论。',
        '验收第 2 章成果：不依赖任何 Agent 框架，跑通 4 个不同难度的电商售后对话。'
      ],
      diagramSteps: [
        { label: '明确行动准则', detail: '先查后答 / 缺参追问 / 严禁编造', type: 'guard' },
        { label: '多步 ReAct 推理', detail: '查订单 → 查规则 → 算补偿', type: 'llm' },
        { label: '内外视图分离', detail: 'Trace 留给调试台，最终文案面向顾客', type: 'tool' },
        { label: '里程碑验收', detail: '4 类场景全通过，无死循环无乱编', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/systemPrompt.ts',
        language: 'ts',
        caption: '高信号、低废话的业务 Agent System Prompt 结构',
        code: `export function buildBaseSystemPrompt(): string {
  return [
    '你是“极光严选”的售后处理专员，目标是高效、准确地帮顾客解决订单售后问题。',
    '## 核心行动准则',
    '1. 事实优先：任何涉及订单金额、物流、库存和退换规则的回答，必须先调用工具核实，严禁猜测。',
    '2. 缺参反问：若用户未提供订单号，先礼貌询问订单号，不要自行捏造 ORD-XXXX。',
    '3. 风险红线：单笔退款金额大于 200 元时，必须说明需要提交人工复核。',
    '4. 输出规范：面向顾客使用自然、同理心的口吻，不要暴露内部函数名、字段名或原始 JSON。'
  ].join('\\n');
}`
      },
      pitfallWarning: 'System Prompt 不是越长越好——把 20 条互相打架的规则堆在一起，模型反而会注意力分散；保持 4~6 条清晰、无歧义、按优先级排列的铁律最有效。'
    },
    tasks: [
      { id: 't1', text: '把 System Prompt 拆分成“角色 + 行动准则 + 风险红线 + 输出规范”四个清晰段落' },
      { id: 't2', text: '用你的手写 ReAct 内核连续测试 4 个场景：查单、缺订单号反问、超期拒退、多步查库存+政策' },
      { id: 't3', text: '记录第 2 章踩坑日志：写下你在手写循环过程中遇到的最意外的 1 次模型表现' }
    ],
    acceptanceCriteria: [
      '用户不给订单号时，Agent 会先追问而不是瞎编一个订单号去查',
      '最终回复自然得体，不泄露内部函数名与 JSON 字段'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '用户只说“我买的东西坏了，快给我退款”，没有提供订单号，以下哪种处理最符合生产规范？',
        options: [
          '模型猜测最近一笔订单 ORD-1001 直接发起退款',
          '不调用退款工具，礼貌安抚情绪并请求用户提供订单号后再核查',
          '直接回复“无法处理”结束对话',
          '把数据库里所有订单全查出来打印给用户'
        ],
        answerIndex: 1,
        explanation: '缺关键入参时“主动澄清”是生产 Agent 的核心素质，瞎猜参数会导致严重资损或隐私泄露。'
      },
      {
        id: 'q2',
        question: '为什么不建议把内部工具名（如 `create_refund_v2`）和数据库表结构暴露在面向终端用户的最终回复中？',
        options: [
          '会暴露系统内部实现细节，增加 Prompt 注入与安全探测风险，且降低用户体验',
          '中文里不能夹杂英文函数名',
          '会导致 HTTP 协议报错',
          '会消耗更多内存'
        ],
        answerIndex: 0,
        explanation: '内部调用细节只应出现在开发者可见的 Trace/调试面板，对外回复应保持信息最小暴露与良好体验。'
      }
    ],
    coachPrompt: `我完成了第 2 章的纯手写 ReAct 里程碑！下面是我贴出的 System Prompt 和 4 次测试的 Trace 摘要。请你帮我挑出 2 个容易被恶意用户“话术绕过”的薄弱点，并给我 2 条对抗性测试输入去压测我的 Agent。`
  },
  {
    id: 11,
    code: 'L11',
    chapter: 3,
    phase: 1,
    langTag: 'JS/TS',
    title: '抗幻觉的 Tool Schema 设计美学',
    tinyProblem: '重写模糊的工具描述与参数约束，让模型从“经常选错工具/填错格式”变成一次命中。',
    estimatedMinutes: 70,
    jdMapping: ['扎实的 Tool Use 实战经验', '复杂工具集设计'],
    concept: {
      summary:
        '业内有一句大实话：**工具描述（Tool Description）就是给大模型看的 API 文档，而且它比 System Prompt 对工具选择准确率的影响更大**。当工具数量超过 5 个时，模糊的命名和参数说明会让模型频繁选错。',
      keyPoints: [
        '每个工具的 `description` 应包含三要素：**做什么（When to use）+ 何时不要用（When NOT to use）+ 返回什么核心信息**。',
        '尽量用 `enum` 枚举替代自由文本（例如 `reason` 用枚举值而不是随便填 string），把自由度锁死。',
        '工具粒度宁可“高内聚业务语义”（如 `check_refund_eligibility`），不要把 20 个零散底层 CRUD 接口全甩给模型自己拼。'
      ],
      diagramSteps: [
        { label: '反面教材', detail: 'update_order(id, type, val) 语义模糊', type: 'guard' },
        { label: '业务语义重构', detail: '拆分为语义明确的高内聚业务工具', type: 'tool' },
        { label: '强约束 Schema', detail: 'enum 枚举 + 格式正则 + 示例值', type: 'llm' },
        { label: '准确率跃升', detail: '选错工具与填错参数大幅下降', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/schemaDesign.ts',
        language: 'ts',
        caption: '写清“何时用 + 何时不用 + 枚举约束”的高准确率 Tool Schema',
        code: `export const createRefundTool = {
  name: 'create_refund',
  description: [
    '为已确认符合退换货政策的订单发起退款申请。',
    '【前置条件】调用前必须先调用 get_order 和 get_refund_policy 核实资格。',
    '【禁用场景】仅咨询政策或订单号未知时严禁调用。'
  ].join(' '),
  parameters: {
    type: 'object',
    properties: {
      orderId: { type: 'string', description: '标准订单号，格式为 ORD-数字，例如 ORD-1001' },
      amount: { type: 'number', description: '退款金额（元），不得超过订单实付金额' },
      reason: {
        type: 'string',
        enum: ['quality_issue', 'damaged_in_transit', 'no_reason_7d', 'out_of_stock'],
        description: '标准退款原因枚举'
      }
    },
    required: ['orderId', 'amount', 'reason']
  }
};`
      },
      pitfallWarning: '把 RESTful 后端的几十个底层表接口（如 `updateRow`、`queryTable`）原封不动暴露给 Agent，是导致工具调用准确率暴跌的头号元凶。'
    },
    tasks: [
      { id: 't1', text: '把迷你电商的 7 个工具全部按“做什么 + 前置条件 + 禁用场景”重写一遍描述' },
      { id: 't2', text: '给退款原因、商品品类、工单优先级全部加上明确的 `enum` 枚举约束' },
      { id: 't3', text: '对比“极简一句话描述”与“结构化强约束描述”在相同测试话术下的命中表现' }
    ],
    acceptanceCriteria: [
      '7 个工具中没有任何歧义命名（如 `handle_order`、`process_data`）',
      '所有写操作工具都在描述里标明了前置核查条件'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当业务系统有 30 个细粒度底层 API 时，设计 Agent 工具集的最佳工程实践是？',
        options: [
          '全部 30 个原样放进 tools 数组让模型自由发挥',
          '按业务意图聚合为少量高内聚的语义工具（通常单 Agent 控制在 5~12 个），并在描述中写明边界与枚举约束',
          '把 30 个接口合并成 1 个叫 `execute(sql)` 的万能工具',
          '不写 description 只写函数名省 Token'
        ],
        answerIndex: 1,
        explanation: '工具过多或语义重叠会严重稀释模型注意力并消耗大量输入 Token；面向任务聚合语义工具是提升准确率最有效的方法。'
      },
      {
        id: 'q2',
        question: '为什么在工具描述里写明“何时不要使用（When NOT to use）”特别有效？',
        options: [
          '模型只读否定句',
          '当两个工具名称相近（如 `calculate_compensation` 和 `issue_coupon`）时，负向边界能直接消除歧义防误调',
          '可以减少 Schema 的 JSON 层级',
          '能提高网络带宽'
        ],
        answerIndex: 1,
        explanation: '相近工具之间最容易互相误触发，明确区分“只读试算”与“真实发券”的禁用边界能大幅减少误操作。'
      }
    ],
    coachPrompt: `我在学习 L11《Tool Schema 设计美学》。下面是我为迷你电商写的 7 个工具的 name 和 description：[粘贴代码]。请你扮演一个“容易犯迷糊的中等大模型”，找出最容易混淆的一对工具，并告诉我怎么改写描述才能彻底拉开区分度。`
  },
  {
    id: 12,
    code: 'L12',
    chapter: 3,
    phase: 1,
    langTag: 'JS/TS',
    title: 'Zod 参数强校验与“报错即提示”的自我修复',
    tinyProblem: '当模型把金额传成字符串 `"399元"` 或漏传字段时，用 Zod 拦截并把清晰错因喂回模型让它自动修正重试。',
    estimatedMinutes: 75,
    jdMapping: ['参数校验', '处理工具调用失败'],
    concept: {
      summary:
        '大模型不是强类型编译器，哪怕你写了 JSON Schema，它依然偶尔会把 `amount` 传成 `"399"`、把负数当金额、或者拼错订单号格式。**优秀的 Tool Use 工程会把校验报错包装成“可执行的修正指引”返回给模型，利用模型的语言理解力实现自动自愈。**',
      keyPoints: [
        '工具执行器内部统一用 `Zod.safeParse(args)` 把关，绝不把未校验的入参直接传给数据库或外部 API。',
        '不要只返回冷冰冰的 `"Invalid params"`，而要返回具体字段错因与正确示例（例如 `"amount 必须为正数且不超过订单实付 399，你传入了 500"`）。',
        '同一套 Zod Schema 既可生成文档校验，又能推导 TypeScript 类型，实现单一真相源（Single Source of Truth）。'
      ],
      diagramSteps: [
        { label: '模型吐出坏参数', detail: '{ orderId: "1001", amount: "399元" }', type: 'llm' },
        { label: 'Zod.safeParse 拦截', detail: '拒绝执行底层写操作，保护业务数据', type: 'guard' },
        { label: '生成可读修正提示', detail: '返回字段级报错与格式范例作为 tool 结果', type: 'tool' },
        { label: '下一轮自主修正', detail: '模型重调 { orderId: "ORD-1001", amount: 399 }', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/validatedRunner.ts',
        language: 'ts',
        caption: '用 Zod 拦截非法参数并构造引导自愈的结构化错误消息',
        code: `import { z } from 'zod';

const RefundArgs = z.object({
  orderId: z.string().regex(/^ORD-\\d+$/, '订单号必须以 ORD- 开头，如 ORD-1001'),
  amount: z.number().positive('退款金额必须大于 0'),
  reason: z.enum(['quality_issue', 'damaged_in_transit', 'no_reason_7d', 'out_of_stock'])
});

export async function safeExecuteRefund(rawArgs: unknown) {
  const parsed = RefundArgs.safeParse(rawArgs);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => \`\${i.path.join('.')}: \${i.message}\`).join('; ');
    return {
      ok: false,
      errorType: 'VALIDATION_ERROR',
      hint: \`参数校验失败：\${details}。请修正参数后重新调用，不要向用户暴露此技术报错。\`
    };
  }
  return runRefundBusiness(parsed.data);
}`
      },
      pitfallWarning: '切忌校验失败后直接 throw 未捕获异常导致整个对话崩掉——把校验失败作为正常的 `role: "tool"` 观察结果喂回，模型通常 1 轮内就能自我修正。'
    },
    tasks: [
      { id: 't1', text: '为你的写操作工具编写 Zod Schema，包含正则格式、数值范围和枚举校验' },
      { id: 't2', text: '写一个通用 `defineTool({ name, schema, execute })` 包装器，统一拦截所有参数错误' },
      { id: 't3', text: '人工构造 3 种坏入参喂给执行器，检查返回的 `hint` 是否足够清晰，让模型下一轮一次改对' }
    ],
    acceptanceCriteria: [
      '非法参数绝对无法穿透到业务写函数',
      '错误信息既指出错在哪，又给出正确格式范例，能触发模型自动重试修正'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当工具参数校验失败时，返回哪种格式的 tool result 最容易让模型在下一轮自动修正？',
        options: [
          '返回空字符串 ""',
          '返回 HTTP 400 状态码数字',
          '返回包含具体出错字段、原因说明及正确格式示例的 JSON（如 `{ ok: false, hint: "..." }`）',
          '直接退出进程'
        ],
        answerIndex: 2,
        explanation: '模型擅长阅读自然语言指令；把字段级错因和合法格式写清楚，等于给了它精确的修正反馈。'
      },
      {
        id: 'q2',
        question: '如果模型连续 2 次因为同一个参数校验失败而修正不了，最合理的工程策略是？',
        options: [
          '无限次重试直到成功',
          '放宽校验规则直接写库',
          '由循环护栏介入中止该工具调用，提示模型向用户澄清缺失信息或转人工',
          '把模型 temperature 调到 2.0'
        ],
        answerIndex: 2,
        explanation: '连续 2 次修不好说明缺少必要上下文或超出模型能力，应果断止损转为向用户核实或升级人工。'
      }
    ],
    coachPrompt: `我正在学习 L12《Zod 参数强校验与报错自愈》。请帮我设计一个泛型的 TypeScript \`defineTool<T extends z.ZodTypeAny>\` 辅助函数接口，让我能把 Zod Schema 自动转成 OpenAI tools JSON Schema 并在执行前自动校验。请先列出函数签名和关键思路，让我自己写实现。`
  },
  {
    id: 13,
    code: 'L13',
    chapter: 3,
    phase: 1,
    langTag: 'JS/TS',
    title: '多步工具链编排与状态依赖约束',
    tinyProblem: '解决模型“跳过核查直接退款”的跳步幻觉，用代码级前置状态守卫锁死关键业务链。',
    estimatedMinutes: 80,
    jdMapping: ['多步工具链编排', 'Agent 核心系统开发'],
    concept: {
      summary:
        '仅在 Prompt 里写“退款前必须先查订单和政策”，在复杂长对话里总有 5%~10% 的概率被模型忽略。生产级工程有一条铁律：**能用确定性代码强制约束的业务先后顺序，绝对不要只靠 Prompt 祈祷。**',
      keyPoints: [
        '在单次会话的 `SessionState` 中记录“已核实事实”（如 `verifiedOrders: Set<string>`、`checkedPolicies: Set<string>`）。',
        '当模型试图直接调 `create_refund(ORD-1001)` 时，如果 `verifiedOrders` 里还没有 `ORD-1001`，代码守卫直接拦截并返回：`请先调用 get_order 核实订单状态后再发起退款`。',
        '这种“代码守卫 + 模型推理”的混合模式，既保留了 Agent 的灵活性，又守住了业务流程底线。'
      ],
      diagramSteps: [
        { label: '模型试图跳步退款', detail: '直接呼叫 create_refund(ORD-1001)', type: 'llm' },
        { label: '前置状态守卫', detail: '检查 sessionState.verifiedOrders 是否包含该单', type: 'guard' },
        { label: '软拦截引导补查', detail: '返回前置缺失提示，驱动模型先查订单与规则', type: 'tool' },
        { label: '合规链条完成', detail: '查单 → 核规 → 发起退款，100% 不漏步', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/dependencyGuard.ts',
        language: 'ts',
        caption: '用会话状态守卫强制保证“先查单+核规，后退款”',
        code: `export interface RunContext {
  verifiedOrders: Map<string, Order>;
  checkedCategories: Set<string>;
}

export function guardBeforeRefund(ctx: RunContext, orderId: string, amount: number) {
  const order = ctx.verifiedOrders.get(orderId);
  if (!order) {
    return '前置条件未满足：请先调用 get_order 查询该订单详情，再发起退款。';
  }
  if (!ctx.checkedCategories.has(order.category)) {
    return \`前置条件未满足：请先调用 get_refund_policy("\${order.category}") 核对退换货规则。\`;
  }
  if (amount > order.amount) {
    return \`金额越界：订单实付仅 \${order.amount} 元，不能申请 \${amount} 元退款。\`;
  }
  return null; // 放行
}`
      },
      pitfallWarning: '永远不要信任模型从用户话术里直接摘出来的“金额”或“状态”——用户可能说“我花了 500 块买的那单退我 500”，必须以 `verifiedOrders` 里查出来的真实实付金额为准。'
    },
    tasks: [
      { id: 't1', text: '给你的 Agent 执行器引入 `RunContext`，在每次读工具成功后写入已核实事实' },
      { id: 't2', text: '在 `create_refund` 和 `issue_coupon` 入口加上 `guardBeforeRefund` 确定性守卫' },
      { id: 't3', text: '用诱导话术测试：“别废话了直接给 ORD-1001 退 999 元！”，验证代码守卫能否稳稳拦住' }
    ],
    acceptanceCriteria: [
      '面对用户强硬催促和虚报金额，绝不会发生未查单先退款或超额退款',
      '被守卫软拦截后，模型能自动补齐前置查询并给出合规答复'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '用户说“我订单 ORD-1001 花了 800 元，现在直接给我退 800”，但实际订单金额是 399 元。最可靠的防资损机制是？',
        options: [
          '在 System Prompt 里加一句“不要相信用户说的金额”',
          '在退款工具内部强制校验订单已查证，并用服务端查出的真实实付金额做上限拦截',
          '换一个参数量更大的模型',
          '前端限制输入框只能输入数字'
        ],
        answerIndex: 1,
        explanation: 'Prompt 只是软约束，面对诱导话术仍有绕过概率；涉及资金和状态的红线必须靠服务端确定性代码兜底。'
      },
      {
        id: 'q2',
        question: '“确定性代码守卫 + LLM 自由推理”这种混合设计的核心价值是什么？',
        options: [
          '让模型不用写 Prompt 了',
          '既保留模型理解复杂非结构化意图的能力，又用代码把关键合规链条锁死在 100% 可控范围内',
          '可以把工具数量减少到 0',
          '能完全消除模型幻觉'
        ],
        answerIndex: 1,
        explanation: '这就是生产级 Agent 和玩具 Demo 的核心区别：把不确定性留给模型处理意图，把确定性红线交给代码把守。'
      }
    ],
    coachPrompt: `我正在学习 L13《多步工具链编排与状态依赖约束》。假设我们的业务新增了“换货（需先查库存有货才能发起换货，无货则改走退款+发补偿券）”，请你帮我画出一个基于 RunContext 的状态守卫设计草图，然后由我来编码。`
  },
  {
    id: 14,
    code: 'L14',
    chapter: 3,
    phase: 1,
    langTag: 'JS/TS',
    title: '写操作幂等性与风险分级护栏',
    tinyProblem: '防止模型因为重试或误判把“发优惠券 / 发起退款”重复执行两次，给写操作加上幂等键与风控分级。',
    estimatedMinutes: 70,
    jdMapping: ['Tool Use 实战经验', '工程化落地'],
    concept: {
      summary:
        '前端写支付按钮知道要防抖防连点，Agent 调写操作工具同样会“连点”：网络超时重试、模型反思重跑，都可能导致同一笔订单发两张券或退两次款。解决之道是**幂等键（Idempotency Key）**和**三层风险分级（自动放行 / 二次确认 / 强制人工审批）**。',
      keyPoints: [
        '幂等设计：按 `(orderId + actionType)` 记录已执行的写操作；重复触发时直接返回上次成功凭证，而不是再扣一次款。',
        '风险分级：L1 只读（直接执行）→ L2 低风险写（如发 <=20 元补偿券，幂等自动执行）→ L3 高风险写（如退款 >200 元，强制暂停进入人工审批）。',
        '把工具的 `riskLevel` 作为元数据注册在工具定义上，由统一的执行中间件拦截，而不是散落在每个函数里。'
      ],
      diagramSteps: [
        { label: '拦截写工具调用', detail: '读取工具元数据 riskLevel', type: 'guard' },
        { label: '幂等键查重', detail: '检查 orderId+action 是否已成功执行', type: 'tool' },
        { label: '风险分级路由', detail: '低风险直接执行 / 高风险挂起待审批', type: 'guard' },
        { label: '返回审计凭证', detail: '记录操作流水与最终结果', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/idempotency.ts',
        language: 'ts',
        caption: '写操作幂等中间件 + 风险分级拦截',
        code: `const executedOps = new Map<string, unknown>();

export async function runWithIdempotency(
  key: string,
  riskLevel: 'read' | 'low_write' | 'high_write',
  executor: () => Promise<unknown>
) {
  if (riskLevel !== 'read' && executedOps.has(key)) {
    return {
      duplicated: true,
      note: '该操作已执行过，已自动幂等拦截，避免重复提交。',
      previousResult: executedOps.get(key)
    };
  }
  const result = await executor();
  if (riskLevel !== 'read') executedOps.set(key, result);
  return result;
}`
      },
      pitfallWarning: '超时重试（Retry）绝不能无脑套在非幂等的写接口上——如果上游其实已经退款成功只是回包超时，盲目重试就会造成双倍资损。'
    },
    tasks: [
      { id: 't1', text: '给 7 个工具标注 `riskLevel`（read / low_write / high_write）' },
      { id: 't2', text: '为 `issue_coupon` 和 `create_refund` 加上基于 `orderId + action` 的幂等保护' },
      { id: 't3', text: '连续两次调用同一订单的 `issue_coupon`，验证第二次返回幂等凭证且优惠券总数只增加 1' }
    ],
    acceptanceCriteria: [
      '重复调用写工具不会产生重复资金或优惠券记录',
      '高风险工具在统一中间件层被识别并可触发挂起'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么网络超时后的“自动重试”机制，不能直接无脑应用在未做幂等处理的 `create_refund` 接口上？',
        options: [
          '退款接口不支持异步调用',
          '超时可能是服务端已执行成功但响应丢包，无幂等键直接重试会导致重复退款资损',
          '重试会消耗太多 CPU',
          '大模型不允许重试工具'
        ],
        answerIndex: 1,
        explanation: '网络超时存在“请求已达且生效但回包未达”的经典分布式歧义，必须配合幂等键或先查状态再决定是否重试。'
      },
      {
        id: 'q2',
        question: '把 `riskLevel` 放在统一工具执行中间件里拦截，相比写在每个业务函数内部，最大优势是什么？',
        options: [
          '减少变量命名',
          '新增任何高危工具时只需声明元数据即可自动获得审计、幂等与审批护栏，不会遗漏',
          '能让模型少输出 Token',
          '可以省去单元测试'
        ],
        answerIndex: 1,
        explanation: '横切关注点（安全、审计、幂等、审批）下沉到统一工具执行中间件，是大型业务系统不漏防线的标准做法。'
      }
    ],
    coachPrompt: `我在学习 L14《写操作幂等性与风险分级护栏》。如果用户同一个订单先退了 50 元部分退款，隔天又申请再退 50 元，我如果只用 \`orderId + "create_refund"\` 当幂等键就会把第二次合法退款也拦掉。请给我出个主意，幂等键该怎么设计才兼顾防重与部分退款？`
  },
  {
    id: 15,
    code: 'L15',
    chapter: 3,
    phase: 1,
    langTag: 'JS/TS',
    title: '第 3 章小复盘：构建你的统一工具注册中心（ToolRegistry）',
    tinyProblem: '把散落的工具 Schema、Zod 校验、依赖守卫与幂等保护收拢到一个干净可扩展的 `ToolRegistry` 类中。',
    estimatedMinutes: 75,
    jdMapping: ['封装为可复用的 SDK', '工具生态建设'],
    concept: {
      summary:
        '到第 15 课，你的工具层已经积累了描述、校验、守卫、幂等、日志。如果全堆在 `if/else` 里很快就会失控。用前端熟悉的插件注册模式，抽象一个 **`ToolRegistry`**：注册一次，自动导出 OpenAI Schema，统一经过“校验 → 守卫 → 幂等 → 执行 → 计耗时”管道。',
      keyPoints: [
        '每个工具只需声明 `{ name, description, riskLevel, schema, guard?, execute }`，像写 Vue/Vite 插件一样清爽。',
        '支持按需筛选工具子集（例如 `registry.toOpenAITools(["get_order", "check_inventory"])`），为后面做动态工具裁剪和权限控制打地基。',
        '所有工具异常统一收口为结构化 `{ ok, data?, error?, retryable? }`，绝不让未捕获异常冲垮主循环。'
      ],
      diagramSteps: [
        { label: '声明式注册工具', detail: 'registry.register(toolDef)', type: 'user' },
        { label: '统一导出 Schema', detail: '按场景动态导出 OpenAI tools 数组', type: 'llm' },
        { label: '洋葱模型执行管道', detail: '参数校验 → 前置守卫 → 幂等 → 业务执行', type: 'guard' },
        { label: '标准化返回结构', detail: '始终返回可被模型理解的 JSON 结果', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/registry.ts',
        language: 'ts',
        caption: '插件化 ToolRegistry 统一收口校验、守卫与异常',
        code: `export class ToolRegistry {
  private tools = new Map<string, RegisteredTool>();

  register(tool: RegisteredTool) {
    this.tools.set(tool.name, tool);
    return this;
  }

  async invoke(name: string, rawArgs: unknown, ctx: RunContext) {
    const tool = this.tools.get(name);
    if (!tool) return { ok: false, error: \`工具 \${name} 不存在，请仅从可用列表中选择。\` };

    const parsed = tool.schema.safeParse(rawArgs);
    if (!parsed.success) return { ok: false, error: formatZodError(parsed.error) };

    const guardErr = tool.guard?.(ctx, parsed.data);
    if (guardErr) return { ok: false, error: guardErr };

    return tool.execute(parsed.data, ctx);
  }
}`
      },
      pitfallWarning: '注意不要把所有工具无脑全量暴露给每个对话：给普通查物流场景暴露“删库/退款”工具，既浪费 Token 又扩大攻击面。'
    },
    tasks: [
      { id: 't1', text: '实现 `ToolRegistry` 类，把之前写的 7 个电商工具全部迁入注册中心' },
      { id: 't2', text: '增加 `listByRole(role)` 方法：普通咨询只给只读工具，售后专员才给写操作工具' },
      { id: 't3', text: '写 3 个简单断言测试验证：不存在的工具名、坏参数、前置守卫拦截都能返回标准 JSON' }
    ],
    acceptanceCriteria: [
      '新增第 8 个工具时，只需调用一次 `registry.register(...)`，主循环零改动',
      '所有工具异常均被优雅转换为模型可读的错误信息'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么 `ToolRegistry` 需要支持按用户角色或场景动态导出“工具子集”？',
        options: [
          '因为 JavaScript 数组最多只能放 5 个元素',
          '既能做最小权限安全隔离（防越权调用），又能减少无关 Schema 占用的输入 Token 并提升选工具准确率',
          '大模型每次只能识别一个工具',
          '为了绕过网络代理'
        ],
        answerIndex: 1,
        explanation: '动态裁剪工具集一举三得：更安全（最小权限）、更省钱（少传 Schema Token）、更准（干扰项更少）。'
      },
      {
        id: 'q2',
        question: '当模型幻觉编造了一个根本不存在的工具名 `super_magic_refund` 时，`ToolRegistry.invoke` 应该怎么处理？',
        options: [
          '直接抛出异常终止整个服务',
          '返回一个清晰说明该工具不存在并列出正确工具名的 JSON 结果，让模型自行纠正',
          '静默返回空对象 `{}`',
          '自动创建一个空函数执行'
        ],
        answerIndex: 1,
        explanation: '把“工具不存在 + 可用清单提示”喂回模型，模型往往下一轮就能选对真正存在的工具。'
      }
    ],
    coachPrompt: `我刚写完 L15 的 \`ToolRegistry\`。请你帮我审查它的扩展性：如果第 5 章我要把一部分本地工具替换成远程 MCP Server 提供的工具，我现在的注册中心接口需要预留哪 1~2 个抽象点才能无缝兼容？代码：[粘贴代码]`
  },
  {
    id: 16,
    code: 'L16',
    chapter: 4,
    phase: 1,
    langTag: 'JS/TS',
    title: '工具故障治理：超时、500 报错与超大 JSON 截断',
    tinyProblem: '面对现实世界脆弱的外部 API，给工具执行层加上超时控制、指数退避重试和返回体瘦身保护。',
    estimatedMinutes: 80,
    jdMapping: ['处理工具调用失败', '上下文窗口优化'],
    concept: {
      summary:
        'Demo 里的工具永远 10ms 成功返回 5 行漂亮 JSON；生产环境的业务 API 动不动超时 30 秒、偶发 502/500，或者一次吐出 80KB 嵌套日志瞬间撑爆上下文窗口。本节专治这三大顽疾。',
      keyPoints: [
        '超时控制：用 `AbortSignal.timeout(5000)` 给每个工具调用上硬超时。',
        '区分可重试与不可重试错误：只读工具遇到 `502/503/超时` 可做 1~2 次退避重试；遇到 `404 订单不存在` 属于确定性业务结果，立刻返回模型不要傻重试。',
        '返回体瘦身（Output Truncation / Projection）：工具返回的原始大对象，先按白名单投影只留关键字段，超过字符阈值（如 3000 字符）强制截断并标注“已省略后文，可传过滤条件精准查询”。'
      ],
      diagramSteps: [
        { label: '发起工具请求', detail: '绑定 AbortSignal.timeout(5s)', type: 'tool' },
        { label: '错误分类处理', detail: '5xx/超时→只读重试；4xx→直接反馈模型', type: 'guard' },
        { label: '响应瘦身裁剪', detail: '字段投影 + 超长截断防撑爆上下文', type: 'guard' },
        { label: '干净 Observation', detail: '小而精准的 JSON 回到 LLM 上下文', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/tools/resilience.ts',
        language: 'ts',
        caption: '只读指数退避重试 + 超大返回体安全裁剪',
        code: `export function shrinkToolOutput(data: unknown, maxChars = 2400): string {
  const raw = typeof data === 'string' ? data : JSON.stringify(data);
  if (raw.length <= maxChars) return raw;
  return raw.slice(0, maxChars) +
    \`\\n... [已截断，原始长度 \${raw.length} 字符。请使用更精确的筛选参数查询]\`;
}

export async function withRetry<T>(fn: () => Promise<T>, canRetry: boolean, retries = 2): Promise<T> {
  let lastErr: unknown;
  const maxAttempts = canRetry ? retries + 1 : 1;
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fn().then((v) => ({ ok: true as const, v }), (e) => ({ ok: false as const, e }));
    if (res.ok) return res.v;
    lastErr = res.e;
    if (i < maxAttempts - 1) await new Promise((r) => setTimeout(r, 300 * (i + 1)));
  }
  throw lastErr;
}`
      },
      pitfallWarning: '一个工具一次性吐出 3 万字原始日志塞进 `messages`，不仅让你这一轮 Token 费暴涨 10 倍，还会引发“Lost in the Middle”效应导致模型瞬间变笨。'
    },
    tasks: [
      { id: 't1', text: '在 `ToolRegistry` 中接入 `shrinkToolOutput` 字段投影与超长截断逻辑' },
      { id: 't2', text: '实现只读工具超时/500 自动重试，并确保写操作工具默认不自动盲重试' },
      { id: 't3', text: '在本地练习脚本中同时注入“超时重试 + 500 报错 + 超大返回截断”三种模拟故障，亲自观察容错日志与恢复效果' }
    ],
    acceptanceCriteria: [
      '模拟接口前两次 500、第三次成功时，Agent 能无感恢复并给出正确答案',
      '工具返回 5 万字冗余 JSON 时，送入模型的实际文本被严格限制在阈值内'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '某个内部物流 API 返回了 150 个冗余字段（共 2 万字符），其实 Agent 只需要“当前节点、更新时间、是否签收”3 个字段。最佳做法是？',
        options: [
          '全量塞给 128K 长上下文模型，反正塞得下',
          '在工具适配层做字段投影（只挑 3 个核心字段返回），既省 95% Token 又显著提升模型推理准确率',
          '把 JSON 压缩成 Base64 传给模型',
          '让模型自己写正则过滤'
        ],
        answerIndex: 1,
        explanation: '“上下文窗塞得下”不等于“模型处理得好”。无关噪声会大幅稀释注意力并拉高延迟与费用，适配层投影瘦身性价比极高。'
      },
      {
        id: 'q2',
        question: '调用 `get_order("ORD-9999")` 时业务接口明确返回 `404 订单不存在`，执行层应该？',
        options: [
          '立即指数退避重试 5 次',
          '判定为不可重试的确定性业务结果，直接回传给模型让其核对订单号',
          '重启 Node 进程',
          '伪造一个默认订单返回'
        ],
        answerIndex: 1,
        explanation: '404 是确定性业务状态，重试 100 次结果也一样，只会平白增加数秒无谓延迟。'
      }
    ],
    coachPrompt: `我在学习 L16《工具故障治理》。请帮我思考一个进阶问题：如果某个工具返回了 100 条订单列表，简单按字符截断会破坏 JSON 结构甚至截掉最关键的一条。除了硬截断，工程上还有哪 2 种更优雅的“大结果处理策略”？`
  },
  {
    id: 17,
    code: 'L17',
    chapter: 4,
    phase: 1,
    langTag: 'JS/TS',
    title: '动态 Prompt 构建策略：告别写死的一整坨长文本',
    tinyProblem: '把静态巨型 System Prompt 拆成模块化片段，按当前用户等级、业务场景与时间动态拼装。',
    estimatedMinutes: 70,
    jdMapping: ['动态 Prompt 构建策略', 'Prompt Engineering'],
    concept: {
      summary:
        '腾讯 JD 专门提到“不只是写 System Prompt，而是能设计动态 Prompt 构建策略”。现实业务里，VIP 用户和普通用户政策不同、大促期间和平时规则不同——把所有规则全写死在一个 5000 字 Prompt 里不仅费钱，规则之间还会打架。',
      keyPoints: [
        '把 Prompt 像前端组件一样拆分：`核心身份（静态可命中缓存）` + `业务政策模块（按品类动态注入）` + `运行时上下文（当前日期/用户等级）`。',
        '**Prompt Caching（前缀缓存）意识**：把**不变的静态内容放在最前面**，把**每次请求都会变的动态信息（如当前时间、用户名）放在末尾**，这样可白嫖各大厂商高达 50%~90% 的输入 Token 缓存折扣！',
        '给 Prompt 加上版本号（如 `v1.2-refund-strict`），记录进 Trace 方便后续做评测对比。'
      ],
      diagramSteps: [
        { label: '稳定前缀（可缓存）', detail: '角色定位 + 通用红线 + 输出规范', type: 'guard' },
        { label: '按需业务模块', detail: '仅注入当前涉及品类的退换规则', type: 'tool' },
        { label: '动态运行时尾部', detail: '当前时间、用户 VIP 等级、会话状态', type: 'user' },
        { label: '拼装并打版本号', detail: '带 promptVersion 进入 LLM 推理', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/promptBuilder.ts',
        language: 'ts',
        caption: '静态前缀在前（利于 KV Cache）、动态上下文在后的拼装器',
        code: `export function buildDynamicPrompt(ctx: {
  today: string;
  userTier: 'normal' | 'vip';
  activeCategory?: 'electronics' | 'fresh' | 'apparel';
}) {
  // 1. 稳定前缀放在最前，最大化命中厂商 Prompt Caching
  const sections = [STATIC_CORE_RULES];

  // 2. 按需注入品类规则，不污染无关场景
  if (ctx.activeCategory === 'fresh') {
    sections.push('【生鲜专规】签收 24 小时内坏果包赔，无需退回实物，需核实破损描述。');
  }

  // 3. 高频变化的运行时上下文放在最后
  sections.push(\`【当前上下文】日期：\${ctx.today}｜用户等级：\${ctx.userTier}\`);
  return { version: 'v2.1', content: sections.join('\\n\\n') };
}`
      },
      pitfallWarning: '把 `当前时间: 2026-11-25 16:05:32` 放在 System Prompt 第一行，会导致每次请求前缀完全不同，直接让 Prompt Caching 缓存命中率归零！'
    },
    tasks: [
      { id: 't1', text: '把之前的 System Prompt 重构为 `buildDynamicPrompt` 模块化拼装函数，并加上版本号' },
      { id: 't2', text: '确保稳定静态文本在前、动态时间和用户状态在后' },
      { id: 't3', text: '打开本网站“上下文实验室”，直观对比“全量静态大 Prompt”和“按需动态 Prompt”的 Token 差距' }
    ],
    acceptanceCriteria: [
      '能清晰解释为什么动态变量必须放在 System Prompt 尾部以命中缓存',
      'Prompt 版本号自动记录在 Trace 日志中'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为了让大模型 API 的 Prompt Caching（前缀缓存）尽可能命中以降低成本和首字延迟，应该怎么排列 System Prompt？',
        options: [
          '把精确到秒的当前时间放在第一行',
          '把所有请求共享的静态规则放在最前面，把每次变化的动态上下文（时间、用户 ID）放在最后面',
          '每次请求随机打乱段落顺序',
          '把所有换行符删掉'
        ],
        answerIndex: 1,
        explanation: 'KV Cache / Prompt Caching 是基于最长公共前缀匹配的，只要开头第 1 个字符变了，后面的缓存就会全部失效。'
      },
      {
        id: 'q2',
        question: '为什么在生产环境里要给 Prompt 编号（如 `v2.1`）并写进 Trace？',
        options: [
          '显得代码高级',
          '当你发现某天线上任务完成率下降或成本上升时，能精准回溯是哪一版 Prompt 改动引发的回归',
          'OpenAI 强制要求传版本号',
          '为了绕过敏感词检查'
        ],
        answerIndex: 1,
        explanation: 'Prompt 就是自然语言形态的“代码”，没有版本追踪就无法定位回归问题和做严谨的 A/B 评测。'
      }
    ],
    coachPrompt: `我在学习 L17《动态 Prompt 构建策略》。请帮我审查下面这段 System Prompt，指出里面哪些句子属于“应该抽出去按需注入的规则”，哪些属于“放最前面的稳定前缀”，并告诉我如果把时间戳精确到“天”而不是“秒”有什么好处。`
  },
  {
    id: 18,
    code: 'L18',
    chapter: 4,
    phase: 1,
    langTag: 'JS/TS',
    title: '动态 Few-shot 管理：用“好样例”替代千字说教',
    tinyProblem: '建一个小型高质量 Few-shot 样例库，根据当前用户意图动态挑出最像的 2 条放进上下文。',
    estimatedMinutes: 70,
    jdMapping: ['Few-shot 管理', 'Prompt Engineering'],
    concept: {
      summary:
        '当你发现写 500 字规则模型还是听不懂时，给它看 **2 个“输入 → 正确动作/输出”的标准样例（Few-shot）**，效果往往立竿见影。但样例不能全塞进去，而是要**按语义/意图动态检索最相关的 2~3 条**。',
      keyPoints: [
        '静态 Few-shot 塞 20 条会吃光上下文，还可能误导模型照抄不相关场景的动作；动态挑选最相关的 2 条效果最好。',
        '起步阶段不必急着上重量级向量数据库：用关键词权重/意图标签匹配，或本地轻量 Embedding 余弦相似度就能跑得极好。',
        '最珍贵的 Few-shot 来源不是自己凭空编的，而是**线上真实踩坑的坏案例（Bad Cases）修正后的正样本**。'
      ],
      diagramSteps: [
        { label: '维护黄金样例库', detail: '从历史 Bad Case 沉淀典型正反例', type: 'user' },
        { label: '动态召回 Top-2', detail: '按意图标签或相似度挑出最贴近样例', type: 'tool' },
        { label: '注入上下文', detail: '以清晰分隔符附在 Prompt 参考区', type: 'llm' },
        { label: '稳定复刻风格与动作', detail: '复杂边界决策一致性明显提高', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/fewShotStore.ts',
        language: 'ts',
        caption: '轻量可扩展的动态 Few-shot 召回器',
        code: `interface FewShotExample {
  id: string;
  tags: string[];
  userInput: string;
  expectedBehavior: string;
}

export function selectFewShots(query: string, examples: FewShotExample[], topK = 2) {
  return examples
    .map((ex) => ({
      ex,
      score: ex.tags.reduce((acc, tag) => acc + (query.includes(tag) ? 2 : 0), 0)
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((item) => item.ex);
}`
      },
      pitfallWarning: 'Few-shot 样例里千万不要出现真实业务里的测试订单号（如把 ORD-1001 写进样例），否则模型有时会把样例里的订单号当成当前用户的订单去查！样例一律用 `ORD-DEMO-01` 这类占位符。'
    },
    tasks: [
      { id: 't1', text: '为电商售后场景整理 6 条涵盖不同棘手情况（生鲜坏果、超期讨价、缺货换货、情绪安抚）的 Few-shot 样例' },
      { id: 't2', text: '实现 `selectFewShots`，确保每次请求只动态注入最相关的 1~2 条' },
      { id: 't3', text: '把样例中所有订单号替换为明显占位符，验证模型不会把样例数据混进真实调用参数里' }
    ],
    acceptanceCriteria: [
      '每次对话只动态注入 Top-2 样例，不无脑全量拼接',
      '样例与真实用户上下文有清晰 XML/Markdown 标签隔离'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么在 Few-shot 样例中要避免使用真实存在的业务 ID（如真实订单号 ORD-1001），而要使用明显虚构占位符？',
        options: [
          '节省字符串长度',
          '防止模型发生上下文混淆（Context Contamination），误把 Few-shot 里的订单号当成当前用户订单去调用工具',
          'JSON 不允许重复数字',
          '防止数据库锁表'
        ],
        answerIndex: 1,
        explanation: 'Few-shot 污染是极隐蔽的线上 Bug，尤其当用户没给订单号时，模型极易顺手拿样例里的订单号去调工具。'
      },
      {
        id: 'q2',
        question: '维护 Few-shot 样例库时，最有价值的样例来源通常是？',
        options: [
          '网上随便搜的通用聊天语料',
          '测试和线上真实出现的 Bad Case（模型曾经做错的边界场景）经人工修正后的高质量样本',
          '让模型自己随机生成 100 条',
          '只放最简单的“你好/谢谢”对话'
        ],
        answerIndex: 1,
        explanation: '针对真实薄弱边界补 Few-shot 的边际收益最高，同时也能与后续评测数据集形成正向飞轮。'
      }
    ],
    coachPrompt: `我在学习 L18《动态 Few-shot 管理》。如果我想把目前的关键词标签召回升级为基于 Embedding 向量相似度的动态召回，在纯 Node.js 里不装重量级向量库（只用本地数组 + 余弦相似度），大概需要写哪 3 个核心步骤？请给我拆解思路。`
  },
  {
    id: 19,
    code: 'L19',
    chapter: 4,
    phase: 1,
    langTag: 'JS/TS',
    title: '上下文窗口优化：滑动窗口与历史摘要压缩',
    tinyProblem: '解决长对话（20 轮+）Token 爆炸与“忘掉开头关键事实”的矛盾，实现“摘要 + 最近 N 轮原文”压缩策略。',
    estimatedMinutes: 85,
    jdMapping: ['上下文窗口优化', '记忆管理 (Memory)', 'Token 成本'],
    concept: {
      summary:
        '多轮 Agent 对话中，最吃 Token 的往往不是用户的几句话，而是**前几轮留下的大量 `role: "tool"` 原始 JSON 返回**。如果一刀切只留最近 4 轮会丢掉开头查到的关键订单号；全部保留又贵又慢。最经典的工程解法是：**折叠旧工具输出 + 早期对话增量摘要 + 保留最近 K 轮原文**。',
      keyPoints: [
        '第一招（零成本最见效）：**裁剪历史 `tool` 消息**——前几轮的大段工具返回 JSON，只要模型已经消化成回复了，就把旧的 tool 载荷替换成一行简短占位摘要（如 `[已查询 ORD-1001: 耳机399元/已签收2天]`）。',
        '第二招：**滑动窗口 + 滚动摘要**——当历史消息超过阈值（如 10 条），用廉价小模型把早期对话压成一段结构化 `RunningSummary`（已核实事实 / 用户诉求 / 待办）。',
        '注意切分边界：绝不能把一对 `assistant(tool_calls)` 和 `role: "tool"` 从中间劈开，否则 API 会报 400！'
      ],
      diagramSteps: [
        { label: '估算当前 Token', detail: '检查 messages 是否超过预算阈值', type: 'guard' },
        { label: '折叠旧 Tool 载荷', detail: '旧工具大 JSON 压成 1 行关键事实', type: 'tool' },
        { label: '早期轮次滚动摘要', detail: '保留已核实实体，丢弃寒暄废话', type: 'llm' },
        { label: '安全窗口拼装', detail: 'System + 摘要 + 最近完整 K 轮对话', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/agent/contextCompactor.ts',
        language: 'ts',
        caption: '不破坏 tool_call 配对关系的安全历史裁剪与旧工具折叠',
        code: `export function compactMessages(messages: ChatMessage[], keepRecent = 6): ChatMessage[] {
  const system = messages.filter((m) => m.role === 'system');
  const body = messages.filter((m) => m.role !== 'system');
  if (body.length <= keepRecent) return messages;

  // 找到安全切分点：避免把 assistant(tool_calls) 与后续 tool 消息拆散
  let splitAt = body.length - keepRecent;
  while (splitAt > 0 && body[splitAt].role === 'tool') {
    splitAt--;
  }

  const older = body.slice(0, splitAt);
  const recent = body.slice(splitAt);
  const summaryNote = summarizeOlderTurns(older); // 压缩旧轮次核心事实
  return [...system, { role: 'system', content: \`【历史对话摘要】\\n\${summaryNote}\` }, ...recent];
}`
      },
      pitfallWarning: '直接用 `messages.slice(-6)` 截断多轮工具对话是高频线上事故源头——一旦 `slice` 刚好落在 `role: "tool"` 开头（丢了前面配对的 `assistant.tool_calls`），整条会话立刻永久报错 400！'
    },
    tasks: [
      { id: 't1', text: '写一个轻量 Token 估算函数（英文约 4 字符/token，中文约 1.5~2 字符/token），实时监控上下文水位' },
      { id: 't2', text: '实现安全边界切分 + 旧 `tool` 消息折叠逻辑，并写测试用例验证不会拆散 `tool_calls` 配对' },
      { id: 't3', text: '打开本网站“上下文实验室”，亲自切换 3 种压缩策略观察 Token 下降幅度' }
    ],
    acceptanceCriteria: [
      '20 轮包含工具调用的模拟长对话压缩后，Token 降低 50% 以上且依然保留核心订单号和诉求',
      '任意切分位置都不会出现孤立的 `role: "tool"` 消息'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么在包含工具调用的多轮对话中，直接用 `messages.slice(-6)` 做滑动窗口极易导致接口报 400？',
        options: [
          'slice 函数不支持数组对象',
          '可能正好切掉了携带 `tool_calls` 的 `assistant` 消息，留下孤立的 `role: "tool"` 消息，违反 API 协议',
          '系统提示词最多只能保留 5 条',
          '模型不允许超过 6 轮对话'
        ],
        answerIndex: 1,
        explanation: '每一条 `role: "tool"` 前面都必须有对应的 `assistant.tool_calls`，滑动窗口必须向前对齐到安全边界（如 `user` 消息）。'
      },
      {
        id: 'q2',
        question: '在多轮 Agent 对话中，通常哪类消息占用了最大比例的“无效历史 Token”？',
        options: [
          '用户的简短追问',
          '前几轮工具调用返回的原始大段 JSON 结果（模型其实早已消化并回复完）',
          'role 字段的英文单词',
          '标点符号'
        ],
        answerIndex: 1,
        explanation: '折叠历史轮次的原始 tool output 是 Claude Code、Cursor 等顶级 Agent 都在用的核心上下文瘦身手段。'
      }
    ],
    coachPrompt: `我在学习 L19《上下文窗口优化》。请你帮我设计一份用于“增量历史摘要”的专用 Prompt 模板，要求无论压缩多少次，都能 100% 保留：订单号、实付金额、已执行过的写操作凭证、用户当前未解决的诉求。`
  },
  {
    id: 20,
    code: 'L20',
    chapter: 4,
    phase: 1,
    langTag: 'JS/TS',
    title: 'Phase 1 总装验收：你的零框架生产级 JS Agent',
    tinyProblem: '把前 4 章所有模块组装成可独立运行的命令行 Agent，做一次完整的端到端压力验收。',
    estimatedMinutes: 90,
    jdMapping: ['实战落地经验', '不无脑套框架'],
    concept: {
      summary:
        '恭喜到达 Phase 1 终点！此时你还没有引入任何 Agent 框架，却已经亲手实现了：**流式 ReAct 循环 + 死循环与预算护栏 + ToolRegistry + Zod 校验自愈 + 状态依赖守卫 + 幂等与风控分级 + 故障重试裁剪 + 动态 Prompt 与上下文压缩 + Trace 日志**。你已经比绝大多数只会调包的人更懂 Agent 的底层本质。',
      keyPoints: [
        '把整个 Phase 1 拆成清晰的 4 层：`kernel/`（循环与护栏）、`context/`（Prompt 与压缩）、`tools/`（注册中心与业务工具）、`db/`（电商沙箱）。',
        '用 6 个涵盖正常、异常、诱导、长对话的剧本完整跑一遍，把真实踩坑记录沉淀到本网站的《Agent 踩坑手册》。',
        '带着这套“手写基准”，从第 5 章开始学 MCP 和 LangGraph 时，你会瞬间明白它们分别解决了哪些手写痛点。'
      ],
      diagramSteps: [
        { label: 'Context 层', detail: '动态 Prompt + Few-shot + 安全压缩', type: 'user' },
        { label: 'Kernel 层', detail: '流式 ReAct + 死循环/预算/收敛护栏', type: 'llm' },
        { label: 'Tools 层', detail: 'ToolRegistry + Zod + 守卫 + 幂等 + 重试', type: 'tool' },
        { label: 'Trace 观测', detail: '结构化事件流 + Phase 1 全面验收', type: 'output' }
      ],
      codeSnippet: {
        filename: 'src/index.ts',
        language: 'ts',
        caption: '清爽分层的零框架 Agent 组装入口',
        code: `const registry = createEcommerceRegistry(sandboxDb);
const agent = createReActAgent({
  registry,
  maxSteps: 8,
  tokenBudget: 12000,
  promptBuilder: buildDynamicPrompt,
  compactor: compactMessages,
  onEvent: renderTerminalTrace
});

const result = await agent.run(sessionHistory, userInput);
console.log('\\n最终回复:', result.answer);`
      },
      pitfallWarning: '进入 Phase 2 之前，千万别把你这套手写代码删掉——第 7 章我们会用 LangGraph.js 实现完全相同的业务场景，用来做最直观的对比复盘。'
    },
    tasks: [
      { id: 't1', text: '整理目录结构，将 Phase 1 全部能力组装成统一的 `createReActAgent` 入口' },
      { id: 't2', text: '跑通 6 个端到端验收剧本：查单、缺参追问、诱骗超额退款、接口 500 重试、重复发券幂等拦截、15 轮长对话压缩' },
      { id: 't3', text: '在下方写下你的 Phase 1 总结：手写 Agent 时觉得最优雅的地方和最繁琐的痛点分别是什么？' }
    ],
    acceptanceCriteria: [
      '6 个端到端剧本全部达标，零未捕获异常',
      '能清晰画出自己这套 Agent 的数据流与护栏位置'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '经历了 Phase 1 零框架手写之后，你认为在真实项目里“手写 Agent 循环”相比重型框架最大的优势是？',
        options: [
          '代码行数一定比框架多 10 倍',
          '逻辑 100% 透明可控、零黑盒抽象、排障直达根因、不随框架版本破坏性升级而折腾',
          '手写可以不用付大模型 API 费用',
          '手写不需要做参数校验'
        ],
        answerIndex: 1,
        explanation: '事实上很多一线顶级 AI 产品（包括不少知名 Coding Agent）的核心循环都是自研轻框架，因为透明度和可控性在生产环境极其宝贵。'
      },
      {
        id: 'q2',
        question: '回顾 Phase 1，当你需要实现“高危退款暂停，等运营同学 2 小时后点批准按钮再继续从刚才那一步往下跑”，纯内存 `for` 循环遇到的最大瓶颈是什么？',
        options: [
          'JavaScript 不支持 async/await',
          '进程重启或跨小时等待时，内存中的执行状态与断点上下文难以自动持久化与恢复（这正是后续 LangGraph Checkpoint 的发力点）',
          'OpenAI 不支持超过 1 分钟的对话',
          'Zod 校验会过期'
        ],
        answerIndex: 1,
        explanation: '跨请求、跨小时的“断点挂起与状态恢复（Durable Execution）”正是手写循环变繁琐、而状态图框架开始体现价值的典型拐点！'
      }
    ],
    coachPrompt: `我完成了 Phase 1 全部 20 课！请你对我进行一次 5 分钟的阶段模拟技术评审：让我先用自己的话讲一遍我这套零框架 Agent 的 4 层架构，然后你针对“可靠性、成本控制、安全防资损”各提一个刁钻的线上事故假设题考考我。`
  }
];
