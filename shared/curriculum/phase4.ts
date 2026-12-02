import type { Lesson } from '../types';

export const PHASE4_LESSONS: Lesson[] = [
  {
    id: 61,
    code: 'L61',
    chapter: 13,
    phase: 4,
    langTag: 'Python',
    title: 'JS 老司机 1 小时速通 Python 工程环境（uv ↔ pnpm）',
    tinyProblem: '跳过陈旧的 pip/conda 踩坑地狱，用现代工具 `uv` + `pyproject.toml` 像用 `pnpm` 一样丝滑管理 Python 项目。',
    estimatedMinutes: 60,
    jdMapping: ['Python 编程能力', '工程化环境管理'],
    concept: {
      summary:
        '前端刚转 Python 最崩溃的往往不是语法，而是 pip、venv、conda、全局污染这一堆陈年包管理坑。2026 年的 Python 开发请直接认准 Rust 写的 **`uv`**——它的体验几乎就是 Python 界的 `pnpm`：毫秒级装包、自动管虚拟环境、自动锁版本！',
      keyPoints: [
        '概念 1 对 1 映射：`pnpm init` ↔ `uv init`、`pnpm add fastapi` ↔ `uv add fastapi`、`package.json` ↔ `pyproject.toml`、`pnpm-lock.yaml` ↔ `uv.lock`、`npx/tsx` ↔ `uv run`。',
        '记住一条铁律：永远用 `uv run python main.py` 执行脚本，彻底告别“忘了 activate 虚拟环境导致 ModuleNotFoundError”的糟心体验。',
        '语言差异速览：用缩进代替 `{}`、用 `None/True/False` 代替 `null/true/false`、用 `dict` 代替普通对象、用类型注解 `str | None` 代替 TS 联合类型。'
      ],
      diagramSteps: [
        { label: 'uv init agent-py', detail: '生成 pyproject.toml（等同 package.json）', type: 'user' },
        { label: 'uv add fastapi httpx pydantic', detail: '自动创建 .venv 并秒装锁定依赖', type: 'tool' },
        { label: 'uv run python app.py', detail: '自动在隔离环境运行，不污染系统 Python', type: 'guard' },
        { label: '丝滑跨语言起步', detail: '零环境折腾，把精力全留在 Agent 逻辑', type: 'output' }
      ],
      codeSnippet: {
        filename: 'commands/uv-cheatsheet.bash',
        language: 'bash',
        caption: '前端最舒服的 Python 工程起步命令对照',
        code: `# 1. 初始化项目（等同 pnpm init）
uv init mini-agent-py && cd mini-agent-py

# 2. 安装 AI Agent 工程核心四件套（等同 pnpm add ...）
uv add fastapi uvicorn httpx pydantic openai

# 3. 运行服务（自动激活 .venv，等同 pnpm dev）
uv run uvicorn app.main:app --reload --port 8000`
      },
      pitfallWarning: '绝对不要在全局系统 Python 里直接 `pip install` 一堆包！不同 AI 框架依赖版本极易冲突，始终用 `uv` 项目级隔离环境。'
    },
    tasks: [
      { id: 't1', text: '对照上面的 JS ↔ Python 映射表，熟悉 `pyproject.toml` 与 `uv run` 的核心用法' },
      { id: 't2', text: '阅读一段 30 行 Python 类型注解代码，确认你能不查字典直接看懂 `list[dict[str, Any]]` 和 `str | None`' },
      { id: 't3', text: '（可选实操）若本机装有 Python/uv，初始化一个空白 `mini-agent-py` 项目并运行一行 `print("ready")`' }
    ],
    acceptanceCriteria: [
      '彻底打消对 Python 环境管理的恐惧，掌握 `uv` 核心 4 条命令',
      '能把前端的异步、类型、模块概念自然映射到 Python 代码上'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '对于熟悉 `pnpm` 和 `package.json` 的 JS 开发者，现代 Python 项目中最推荐用来统一管理依赖、虚拟环境和锁文件的工具是？',
        options: [
          '手动下载 .zip 解压到系统盘',
          '`uv` + `pyproject.toml` + `uv.lock`（自动隔离虚拟环境、极速装包、命令体验最贴近 pnpm）',
          '直接用 npm 安装 Python 包',
          '把所有代码写进单个脚本不装依赖'
        ],
        answerIndex: 1,
        explanation: '`uv` 彻底统一了 Python 的版本管理、虚拟环境和依赖锁定，大幅降低跨语言环境踩坑成本。'
      },
      {
        id: 'q2',
        question: '在 Python 中，`def get_order(order_id: str) -> dict | None:` 对应 TypeScript 的哪种写法？',
        options: [
          'function getOrder(orderId: number): void',
          'function getOrder(orderId: string): Record<string, unknown> | null',
          'const getOrder = [string]',
          'interface getOrder {}'
        ],
        answerIndex: 1,
        explanation: 'Python 3.10+ 的类型注解语法和 TypeScript 非常接近，前端开发者看懂 Python 签名几乎零障碍。'
      }
    ],
    coachPrompt: `我是主力 JS 的前端，正在学习 L61《Python 工程环境速通》。请给我写一份极简的《TS vs Python 语法速查卡》（不超过 25 行），只对比日常写 AI Agent 最常用的 8 个语法点（数组遍历、字典取值、解构、模板字符串、async/await、类型注解、异常处理）。`
  },
  {
    id: 62,
    code: 'L62',
    chapter: 13,
    phase: 4,
    langTag: 'Python',
    title: 'Python 异步编程映射：asyncio ↔ JS Promise / async-await',
    tinyProblem: '把你早已滚瓜烂熟的 JS 事件循环迁移到 Python `asyncio`，并避开“在 async 函数里误用同步 requests 卡死全局”的头号坑。',
    estimatedMinutes: 70,
    jdMapping: ['有异步编程经验', 'Python 为主'],
    concept: {
      summary:
        '腾讯 JD 明确写了“有异步编程经验”。恭喜你，作为前端你早就懂事件循环（Event Loop）和 `async/await`！Python 的 `asyncio` 和 JS 的机制几乎完全一致——**唯一要死死记住的大坑是：Python 生态里同时存在“同步阻塞库（如 `requests`、`time.sleep`）”和“异步非阻塞库（如 `httpx.AsyncClient`、`asyncio.sleep`）”**，千万别混用！',
      keyPoints: [
        '核心 1 对 1 映射：`Promise.all([a(), b()])` ↔ `await asyncio.gather(a(), b())`；`Promise.allSettled(...)` ↔ `await asyncio.gather(..., return_exceptions=True)`。',
        '**第一大坑**：在 `async def` 路由或并发工具里调用了 `time.sleep(3)` 或同步 `requests.get()`，会直接把整个 Python 单线程事件循环卡死 3 秒，所有其他用户的请求全部挂住！必须换 `asyncio.sleep` 和 `httpx.AsyncClient` / `AsyncOpenAI`。',
        '如果被迫要调一个老旧的同步 SDK，用 `await asyncio.to_thread(legacy_fn, arg)` 扔到线程池里跑，保护主事件循环不被堵死。'
      ],
      diagramSteps: [
        { label: 'JS Promise.allSettled', detail: '并行跑多个只读工具调用', type: 'user' },
        { label: 'Python asyncio.gather', detail: 'return_exceptions=True 防止单点拖垮', type: 'tool' },
        { label: '严防阻塞事件循环', detail: '用 httpx / AsyncOpenAI 禁用同步 requests', type: 'guard' },
        { label: '高并发低延迟', detail: '单进程轻松支撑上百并发模型等待', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/async_tools.py',
        language: 'py',
        caption: 'Python 版并行工具执行（对比 L05 的 JS Promise.allSettled，几乎一模一样！）',
        code: `import asyncio
import httpx

async def fetch_order_and_policy(order_id: str, category: str):
    async with httpx.AsyncClient(timeout=5.0) as client:
        # 等同 JS 的 Promise.allSettled([getOrder(), getPolicy()])
        order_res, policy_res = await asyncio.gather(
            client.get(f"http://localhost:3456/api/orders/{order_id}"),
            client.get(f"http://localhost:3456/api/policy/{category}"),
            return_exceptions=True,
        )
    return {"order": order_res, "policy": policy_res}`
      },
      pitfallWarning: '用 AI 帮你写 Python Agent 代码时，Code Review 的第一眼就盯紧有没有混进 `import requests` 或 `time.sleep`——这是 AI 生成 Python 异步代码最常犯的低级错误之一！'
    },
    tasks: [
      { id: 't1', text: '把 L05 的 JS 并行工具执行函数与上面的 Python `asyncio.gather(..., return_exceptions=True)` 逐行对照' },
      { id: 't2', text: '记住 3 组必须成对替换的库：`requests → httpx.AsyncClient`、`time.sleep → asyncio.sleep`、`OpenAI → AsyncOpenAI`' },
      { id: 't3', text: '理解何时需要用 `asyncio.to_thread()` 包装遗留同步 IO 函数' }
    ],
    acceptanceCriteria: [
      '审阅 AI 生成的 Python 异步代码时，能 1 秒揪出阻塞事件循环的同步调用',
      '掌握 `asyncio.gather(..., return_exceptions=True)` 和超时控制 `asyncio.wait_for`'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 Python `FastAPI` 的 `async def chat()` 接口中，如果里面不小心调用了同步的 `requests.post()` 调外部 API 耗时 5 秒，会导致什么严重后果？',
        options: [
          '没有任何影响，FastAPI 会自动变成异步',
          '阻塞整个单线程事件循环 5 秒，期间该进程无法响应其他任何并发用户的请求，并发吞吐量骤降',
          '会自动报错拒绝启动',
          '只会慢 1 毫秒'
        ],
        answerIndex: 1,
        explanation: '因为事件循环与 JS 一样是单线程协作式调度，在协程里执行同步阻塞 IO 会把整个进程冻结。'
      },
      {
        id: 'q2',
        question: 'JavaScript 中的 `Promise.allSettled([p1, p2])` 在 Python `asyncio` 中最直接的等价写法是？',
        options: [
          'for p in [p1, p2]: await p',
          'await asyncio.gather(p1, p2, return_exceptions=True)',
          'asyncio.sleep(1)',
          'requests.all([p1, p2])'
        ],
        answerIndex: 1,
        explanation: '`return_exceptions=True` 让单个协程异常作为返回值收集而不中断整个并行批次，与 `Promise.allSettled` 异曲同工。'
      }
    ],
    coachPrompt: `我在学习 L62《Python asyncio 映射》。请你故意写一段 25 行的 Python FastAPI Agent 异步代码，并在里面暗藏 3 个典型的异步性能/阻塞坑（比如混用同步库、串行 await 没并发、缺超时），让我来当 Code Reviewer 找茬！`
  },
  {
    id: 63,
    code: 'L63',
    chapter: 13,
    phase: 4,
    langTag: 'Python',
    title: 'Pydantic v2 ↔ Zod：Python AI 生态的强类型灵魂',
    tinyProblem: '吃透 Pydantic `BaseModel` 的入参校验、JSON Schema 自动生成与错误自愈提示，无缝承接你的 Zod 经验。',
    estimatedMinutes: 65,
    jdMapping: ['Python 为主', '参数校验', 'Tool Use 实战'],
    concept: {
      summary:
        '如果说 TypeScript AI 世界的类型基石是 **Zod**，那 Python AI 世界的绝对基石就是 **Pydantic v2**——FastAPI、OpenAI Python SDK、LangGraph、MCP Python SDK 全部深度绑定 Pydantic！好消息是：学会了 Zod，你 15 分钟就能看懂 95% 的 Pydantic。',
      keyPoints: [
        '声明模型：继承 `BaseModel`，用 `Field(gt=0, pattern=r"^ORD-\\d+$", description="...")` 定义约束与给大模型看的描述。',
        '一键导出 OpenAI Tool Schema：`RefundArgs.model_json_schema()` 直接产出标准 JSON Schema，完全不用手写字典！',
        '校验与错误格式化：`RefundArgs.model_validate(raw_args)` 捕获 `ValidationError`，把 `.errors()` 转成中文提示喂回模型自愈。'
      ],
      diagramSteps: [
        { label: '继承 BaseModel', detail: 'Field 写清类型、枚举、范围与 description', type: 'user' },
        { label: 'model_json_schema()', detail: '零手写直接生成大模型 Tool Schema', type: 'llm' },
        { label: 'model_validate()', detail: '执行前强校验并拦截坏参数', type: 'guard' },
        { label: '统一单一真相源', detail: 'FastAPI 接口、工具入参、结构化输出共用一份定义', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/schemas/refund.py',
        language: 'py',
        caption: 'Pydantic v2 等价实现 L12 的 Zod 退款参数强校验',
        code: `from typing import Literal
from pydantic import BaseModel, Field

class RefundArgs(BaseModel):
    order_id: str = Field(pattern=r"^ORD-\\d+$", description="订单号，例如 ORD-1001")
    amount: float = Field(gt=0, description="退款金额（元），必须大于 0")
    reason: Literal["quality_issue", "damaged_in_transit", "no_reason_7d", "out_of_stock"]

# 1. 自动导出给 OpenAI / MCP 的 JSON Schema：
schema = RefundArgs.model_json_schema()

# 2. 运行时校验模型吐出的参数：
# args = RefundArgs.model_validate(raw_dict)`
      },
      pitfallWarning: '注意 Pydantic 默认会对简单类型做宽松转换（比如把 `"399"` 自动转成 `399.0`）；在金融/严格场景中若需要禁止隐式类型转换，可配 `model_config = ConfigDict(strict=True)`。'
    },
    tasks: [
      { id: 't1', text: '把你第 3 章用 Zod 写的 2 个工具入参，用 Pydantic `BaseModel` 翻译出来对照看' },
      { id: 't2', text: '理解 `Literal[...]`（等同 TS 字符串联合枚举）与 `Field(description=...)` 对生成 Tool Schema 的直接作用' },
      { id: 't3', text: '熟悉 `model_dump()`（转字典）和 `model_dump_json()`（转 JSON 字符串）两个高频方法' }
    ],
    acceptanceCriteria: [
      '能无障碍阅读 FastAPI 和 LangGraph Python 代码中的 Pydantic 模型定义',
      '知道如何用 `model_json_schema()` 实现 Schema 单一真相源'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 Python AI 工程生态（FastAPI / LangGraph / OpenAI SDK）中，Pydantic 的角色最接近 JS/TS 生态里的哪个库？',
        options: [
          'lodash',
          'Zod（运行时数据校验 + 类型声明 + JSON Schema 自动生成）',
          'axios',
          'dayjs'
        ],
        answerIndex: 1,
        explanation: 'Zod 和 Pydantic 在各自语言生态里扮演着几乎完全相同的核心角色：声明一次，同时搞定类型检查、运行时校验和给 LLM 的 Schema。'
      },
      {
        id: 'q2',
        question: '在 Pydantic 模型中使用 `Field(description="...")` 写清晰的字段说明，在 Agent 开发中的直接作用是？',
        options: [
          '只是普通注释，运行时会被丢弃',
          '会直接写入 `model_json_schema()` 的 `description` 字段传给大模型，显著提升模型填参准确率',
          '能让 Python 编译成机器码',
          '用来加密字段'
        ],
        answerIndex: 1,
        explanation: '这些 `description` 会自动进入发给大模型的工具 Schema，是提示工程直接内嵌进类型系统的优雅实践。'
      }
    ],
    coachPrompt: `我在学习 L63《Pydantic v2 ↔ Zod》。请你帮我演示如何用 Pydantic 的 \`@model_validator(mode="after")\` 实现一个跨字段校验规则（例如：当 \`reason == "no_reason_7d"\` 时，\`delivered_days\` 不能大于 7），并与 Zod 的 \`.refine()\` 做个简短对照。`
  },
  {
    id: 64,
    code: 'L64',
    chapter: 13,
    phase: 4,
    langTag: 'Python',
    title: 'FastAPI 核心速通：路由、依赖注入与自动文档',
    tinyProblem: '对照 Express/Koa 速通 FastAPI，15 分钟看懂如何写出带自动校验、鉴权依赖注入和 Swagger 文档的 Agent 后端。',
    estimatedMinutes: 70,
    jdMapping: ['熟悉 FastAPI 等 Web 框架', '工程化落地'],
    concept: {
      summary:
        '为什么所有 AI 岗位都指定 **FastAPI**？因为它天生原生异步（`async def`）、自带 Pydantic 自动入参校验与反序列化、零配置生成 `/docs` Swagger 调试页，且写起来比 Express 还要简洁！',
      keyPoints: [
        '路由映射：`app.post("/api/chat", handler)` ↔ `@app.post("/api/chat")` 装饰器。',
        '请求体自动校验：只要在函数参数写 `req: ChatRequest`（Pydantic 模型），FastAPI 自动解析 JSON、校验字段并返回标准 422 错因。',
        '依赖注入（`Depends`）：把“解析当前登录用户 `get_current_user`”或“获取数据库连接”写成依赖函数，一行 `user = Depends(get_current_user)` 自动注入，完美承接 L24 的安全鉴权透传！'
      ],
      diagramSteps: [
        { label: 'HTTP POST 进入', detail: 'FastAPI + Uvicorn 异步接收请求', type: 'user' },
        { label: 'Pydantic 自动验参', detail: '不合法 JSON 自动拦截，不进业务函数', type: 'guard' },
        { label: 'Depends 注入鉴权', detail: '解析 JWT 注入 current_user 安全上下文', type: 'tool' },
        { label: '执行 Agent 返回统一信封', detail: '自动序列化为 { code: 200, data, message }', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/main.py',
        language: 'py',
        caption: '清爽的 FastAPI 接口 + 鉴权依赖注入 + 统一响应信封',
        code: `from fastapi import FastAPI, Depends, Header
from pydantic import BaseModel

app = FastAPI(title="Mini Ecommerce Agent API")

class ChatRequest(BaseModel):
    session_id: str
    message: str

async def get_current_user(x_user_id: str = Header(default="U-01")) -> str:
    return x_user_id  # 生产中校验 JWT 返回真实 user_id

@app.post("/api/agent/run")
async def run_agent(req: ChatRequest, user_id: str = Depends(get_current_user)):
    result = await execute_agent_task(req.message, user_id=user_id, session_id=req.session_id)
    return {"code": 200, "data": result, "message": "ok"}`
      },
      pitfallWarning: 'FastAPI 的装饰器路径和参数类型注解极其直观，但别忘了加 `CORSMiddleware` 允许你的 Vue 开发端口（如 `http://localhost:5173`）跨域访问或通过 Vite Proxy 转发。'
    },
    tasks: [
      { id: 't1', text: '把上面的 `app/main.py` 与本网站 Node Express 路由 `server/routes/lab.ts` 对照阅读，体会异同' },
      { id: 't2', text: '理解 FastAPI 的 `Depends` 如何优雅解决“把鉴权上下文注入工具层”的问题' },
      { id: 't3', text: '了解启动 FastAPI 后访问 `/docs` 自动生成的交互式 Swagger 文档能力' }
    ],
    acceptanceCriteria: [
      '能流畅读懂并借助 Coding Agent 写出带 Pydantic 校验和 `Depends` 鉴权的 FastAPI 路由',
      '知道如何配置统一响应结构与全局异常处理器'
    ],
    quizzes: [
      {
        id: 'q1',
        question: 'FastAPI 成为 AI Agent 后端首选 Web 框架的三大核心原因不包含以下哪一项？',
        options: [
          '原生深度支持 Python `async/await` 异步高并发',
          '内置 Pydantic 强类型入参校验并自动生成 `/docs` 接口文档',
          '原生支持 `StreamingResponse` 轻松输出 SSE 流',
          '内置了 Vue 3 前端编译器'
        ],
        answerIndex: 3,
        explanation: 'FastAPI 专注高性能异步 API，原生异步 + Pydantic 校验 + SSE 流式响应与 AI 生态天作之合。'
      },
      {
        id: 'q2',
        question: '在 FastAPI 中使用 `Depends(get_current_user)` 注入当前用户身份，最大的工程好处是？',
        options: [
          '省去了数据库',
          '将鉴权逻辑与业务路由解耦，可复用到任意接口，且测试时能一行 `dependency_overrides` 轻松 Mock 用户身份',
          '能让模型推理免费',
          '替代了 HTTPS 加密'
        ],
        answerIndex: 1,
        explanation: '依赖注入让鉴权、限流、数据库会话既干净复用，又极便于自动化单测替换。'
      }
    ],
    coachPrompt: `我在学习 L64《FastAPI 核心速通》。请帮我写一个 FastAPI 全局异常处理器示例，把 FastAPI 默认的 422 参数校验错误和未知异常，统一包装成我们前后端约定的 \`{ "code": 400/500, "data": null, "message": "..." }\` 结构返回给 Vue 前端。`
  },
  {
    id: 65,
    code: 'L65',
    chapter: 13,
    phase: 4,
    langTag: 'Python',
    title: 'FastAPI SSE 流式接口：无缝对接你的 Vue 3 前端',
    tinyProblem: '用 FastAPI 的 `StreamingResponse` + Python 异步生成器 `async def ... yield` 输出与第 11 章完全一致的 SSE 协议！',
    estimatedMinutes: 75,
    jdMapping: ['FastAPI Web 框架', '异步编程经验'],
    concept: {
      summary:
        '还记得 L58 你在 TypeScript 里写的 `async function* stream()` 吗？Python 里的异步生成器长得几乎一模一样：**`async def event_stream(): yield f"data: {json}\\n\\n"`**，套一层 `StreamingResponse(..., media_type="text/event-stream")` 就直接吐出标准 SSE，你的 Vue 3 前端**一行代码不用改**就能直接对接 Python 后端！',
      keyPoints: [
        '使用 `StreamingResponse(generator(), media_type="text/event-stream", headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})`。',
        '监听客户端断开：在循环里检查 `if await request.is_disconnected(): break`，用户前端点“停止生成”时后端立即停掉大模型调用止损！',
        '这就是“协议大于语言”的魅力：只要 SSE 事件 JSON 契约一致，后端从 Node 换成 Python FastAPI，前端完全无感！'
      ],
      diagramSteps: [
        { label: 'Vue 前端发 POST', detail: '复用 L52 完全相同的 SSE 消费状态机', type: 'user' },
        { label: 'FastAPI StreamingResponse', detail: '异步生成器按步 yield data: {...}\\n\\n', type: 'llm' },
        { label: '断连检测 is_disconnected', detail: '前端 Abort 时后端立即中止 LLM 调用', type: 'guard' },
        { label: '跨语言无缝切换', detail: '前后端彻底面向协议解耦', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/sse_route.py',
        language: 'py',
        caption: 'FastAPI 异步生成器 SSE 推送 + 客户端断开自动止损',
        code: `import json
from fastapi import Request
from fastapi.responses import StreamingResponse

@app.post("/api/lab/react/stream")
async def stream_agent(req: ChatRequest, request: Request):
    async def event_generator():
        async for event in run_python_agent_stream(req.message):
            if await request.is_disconnected():
                break  # 前端点了“停止生成”，立刻中止节省 Token！
            yield f"data: {json.dumps(event, ensure_ascii=False)}\\n\\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )`
      },
      pitfallWarning: 'Python 的 `json.dumps` 默认 `ensure_ascii=True`，会把中文转成 `\\u4f60\\u597d` 既难调试又多占字节，务必加上 `ensure_ascii=False`！'
    },
    tasks: [
      { id: 't1', text: '对比 L51 的 Express SSE 与今天的 FastAPI `StreamingResponse`，感受两者完全一致的协议结构' },
      { id: 't2', text: '记住两个关键细节：`ensure_ascii=False` 与 `await request.is_disconnected()` 断连止损' },
      { id: 't3', text: '回顾第 13 章：只花 5 节极小微课，你其实已经完全能看懂并驾驭 AI 岗位最核心的 Python 工程栈了！' }
    ],
    acceptanceCriteria: [
      '能一眼看懂 FastAPI 异步生成器 SSE 代码并排查中文转义与断连问题',
      '深刻体会“面向协议解耦，前后端语言可自由替换”的架构美感'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 FastAPI SSE 流式生成器循环中，检查 `if await request.is_disconnected(): break` 的核心工程意义是？',
        options: [
          '让 JSON 格式更美观',
          '当用户关闭页面或点击“停止生成”时，后端立即终止后续多步 LLM 推理与工具调用，避免白烧 Token 和算力',
          '防止中文乱码',
          '绕过浏览器跨域限制'
        ],
        answerIndex: 1,
        explanation: '实时感知客户端断连并联动取消上游模型请求，是生产级流式服务控制算力与成本的关键细节。'
      },
      {
        id: 'q2',
        question: '如果后端从 Node.js Express 重写为 Python FastAPI，怎么做到 Vue 3 前端几乎零改动无缝切换？',
        options: [
          '把 Vue 也改成 Python 写',
          '只要保持 REST 统一信封 `{ code, data, message }` 与 SSE 事件 JSON 协议结构完全不变，前端只改 Vite 代理目标端口即可无缝衔接',
          '必须重写全部前端组件',
          '前端必须改用 WebSocket'
        ],
        answerIndex: 1,
        explanation: '清晰的接口与事件契约（Contract-first）让前后端彻底解耦，不受底层实现语言束缚。'
      }
    ],
    coachPrompt: `我刚完成第 13 章的 Python / FastAPI 速通！请你帮我把下面这段 TypeScript ReAct 最小核心循环翻译成地道的 Python 异步代码（用 \`AsyncOpenAI\` + \`Pydantic\`），并在每 5 行旁边加一句“对应 JS 里的什么概念”的中文注释，帮我彻底巩固映射直觉。`
  },
  {
    id: 66,
    code: 'L66',
    chapter: 14,
    phase: 4,
    langTag: '架构通用',
    title: '多 Agent 架构入门：什么时候真的需要“多个 Agent”？',
    tinyProblem: '破除“多 Agent 一定比单 Agent 高级”的迷思，明确拆成多 Agent 的 3 个真实工程触发条件。',
    estimatedMinutes: 65,
    jdMapping: ['多 Agent 架构设计', '角色分工'],
    concept: {
      summary:
        '腾讯 JD 将“多 Agent 架构设计（角色分工、通信协议、任务调度、冲突解决）”列为第二大职责。但在动手拆多 Agent 之前，先记住黄金法则：**能用 1 个 Agent + 好工具解决的，绝不拆成 3 个 Agent**——因为每多一个 Agent，就多一层通信损耗、延迟叠加和调试复杂度。',
      keyPoints: [
        '真正需要拆分多 Agent 的 3 个信号：① **工具与提示词过载**（单 Agent 工具 >12 个、不同领域规则互相打架）；② **职责利益冲突（制衡需要）**（如“客服执行官”倾向安抚退款，需要独立的“风控审核官”按规则挑刺把关）；③ **上下文隔离与权限隔离**（每个角色只看自己该看的数据和工具）。',
        '三大经典拓扑结构：**Supervisor 中心调度（最常用可控）**、**Handoff 对等移交（如售前移交售后）**、**Actor-Critic 执行+审查闭环**。',
        '反模式警示：尽量避免无约束的“5 个 Agent 自由圆桌群聊”——极易陷入互相客套吹捧、无限踢皮球和 Token 爆炸！'
      ],
      diagramSteps: [
        { label: 'Supervisor 路由调度', detail: '拆解任务并派发给最合适的专员', type: 'llm' },
        { label: '专项执行 Agent', detail: '只持有本领域 3~5 个工具，专注高准', type: 'tool' },
        { label: '独立风控审查 Agent', detail: '独立视角挑错核规，不迷信执行者', type: 'guard' },
        { label: '受控收敛交付', detail: '审核通过输出 / 冲突超限转人工', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/multi-agent-patterns.ts',
        language: 'ts',
        caption: '生产环境最靠谱的 3 种多 Agent 拓扑速查',
        code: `export const MULTI_AGENT_TOPOLOGIES = {
  supervisor:   '1 个调度员拆派任务给多个垂直专员，结果回汇总——可控性最高，大厂最常用',
  actorCritic:  '执行专员出方案 → 独立风控/质检专员按红线审查 → 不通过打回重写（<=2次）',
  handoff:      'A 专员处理完前半段，显式把会话控制权移交给 B 专员（如导购 → 售后专员）'
};`
      },
      pitfallWarning: '把 1 个原本 3 秒就能跑完的简单单步查询拆成“接待员 + 分析员 + 工具员 + 润色员”4 个串联 Agent，延迟直接变成 12 秒，纯属自找麻烦。'
    },
    tasks: [
      { id: 't1', text: '在本地练习项目中用脚本模拟跑一遍“正常通过”与“风控打回重做”两种多 Agent 协作剧本，打印角色交接日志' },
      { id: 't2', text: '把迷你电商复杂客诉拆解成 3 个最小必要角色：`Supervisor`、`售后专员`、`风控审查员`，明确各自拥有的工具子集' },
      { id: 't3', text: '列出每个角色“允许看到什么上下文”和“禁止看到什么信息”' }
    ],
    acceptanceCriteria: [
      '能讲清多 Agent 带来的 3 个明确代价（延迟叠加、成本增加、调试变难）以及 3 个真正值得拆分的条件',
      '熟悉 Supervisor、Actor-Critic、Handoff 三种受控拓扑'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在什么业务特征下，把单 Agent 拆分成“执行 Agent + 独立风控审查 Agent”最有工程价值？',
        options: [
          '只是查一下当前北京时间',
          '单一 Agent 同时承担“尽量安抚客户”与“严格拦截资损”两种相互冲突的目标，拆成独立审查角色可实现客观制衡与权限隔离',
          '为了把代码拆成更多文件',
          '为了增加 3 倍响应时间'
        ],
        answerIndex: 1,
        explanation: '目标制衡（Separation of Duties）和工具/上下文解耦，是多 Agent 真正胜过单 Agent 的核心场景。'
      },
      {
        id: 'q2',
        question: '生产环境中为什么普遍不推荐“无边界约束的多 Agent 自由群聊（Group Chat）”？',
        options: [
          '大模型不支持多角色对话',
          '容易出现互相客套废话、循环踢皮球、上下文急剧膨胀和不可控的成本与延迟',
          '前端画不出群聊界面',
          '只能跑在本地电脑上'
        ],
        answerIndex: 1,
        explanation: '生产系统需要可预测的成本、延迟和合规路径，因此中心调度（Supervisor）与显式状态图远比自由群聊可靠。'
      }
    ],
    coachPrompt: `我在学习 L66《多 Agent 架构入门》。请你给我 2 个真实场景：1) 研发团队的“需求 → 写代码 → 写单测 → Code Review”；2) 电商的“大额投诉理赔”。让我分别选出最合适的多 Agent 拓扑结构并说明理由，然后你来点评。`
  },
  {
    id: 67,
    code: 'L67',
    chapter: 14,
    phase: 4,
    langTag: 'Python',
    title: '上下文隔离（Context Isolation）：不让子 Agent 被脏信息淹没',
    tinyProblem: '解决多 Agent 间“把 50 轮全量闲聊原封不动转发给所有子 Agent”导致的昂贵 Token 浪费与注意力污染。',
    estimatedMinutes: 70,
    jdMapping: ['多 Agent 架构设计', '上下文窗口优化'],
    concept: {
      summary:
        '新手写多 Agent 最容易犯的错，就是让所有子 Agent 共享同一个巨大的全局 `messages` 列表。结果“风控审查员”被迫读完前 20 轮顾客唠家常和 10 个无关工具输出，又贵又容易被顾客情绪带偏！**上下文隔离（Scoped Context）**是顶级多 Agent 系统（包括 Claude Code 的 Subagent 机制）的核心秘诀。',
      keyPoints: [
        '**按需喂食（Need-to-know）**：Supervisor 派活给子 Agent 时，只传一份**高度提纯的任务简报（Task Brief）+ 必要事实证据**，不传无关闲聊！',
        '**结果摘要回传**：子 Agent 内部可能折腾了 6 步工具调用才查出结论，汇报给 Supervisor 时**只回传干净的结构化结论（100 字）**，把它内部的 6 步脏草稿留在子 Agent 沙箱里销毁。',
        '双重红利：既防止情绪/噪声污染判断，又把全局主上下文的 Token 消耗压低 70% 以上！'
      ],
      diagramSteps: [
        { label: 'Supervisor 提炼简报', detail: '只摘取订单号、拟赔方案与政策证据', type: 'llm' },
        { label: '子 Agent 隔离沙箱', detail: '独立 messages 列表，不受顾客情绪干扰', type: 'guard' },
        { label: '内部多步核查', detail: '草稿留在局部，绝不污染主会话', type: 'tool' },
        { label: '精炼结论回传', detail: '只向主流程返回结构化 Verdict JSON', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/multi_agent/context_isolation.py',
        language: 'py',
        caption: '只把“提纯事实包”交给风控 Agent，彻底隔离顾客情绪与无关历史',
        code: `from pydantic import BaseModel

class RiskReviewInput(BaseModel):
    """风控审查员的隔离视野：不含顾客情绪化原话，只看客观证据与拟执行方案"""
    order_id: str
    paid_amount: float
    delivered_days: int
    policy_summary: str
    proposed_action: str
    proposed_amount: float

# Supervisor 组装精简数据包，不把完整 30 轮 chat_history 塞给风控！`
      },
      pitfallWarning: '把顾客骂人、哭诉、软磨硬泡的 10 轮原始聊天记录全喂给风控 Agent，风控模型很容易产生同理心偏移而违规放行——隔离原始情绪只给客观证据，风控准确率会立竿见影地上升！'
    },
    tasks: [
      { id: 't1', text: '在「多 Agent 演示台」中展开每个 Agent 的“独立上下文视图”，对比 Supervisor、执行者、风控员分别看到了什么' },
      { id: 't2', text: '用 Pydantic（或 TS 接口）为你的售后执行者和风控审查员分别设计最小化的隔离输入结构' },
      { id: 't3', text: '计算一下：相比共享全量历史，子 Agent 只返回结构化摘要能省下多少主上下文 Token？' }
    ],
    acceptanceCriteria: [
      '子 Agent 内部的中间探索轨迹不会污染主对话历史',
      '风控审查员只接收客观事实与拟定方案，不受用户话术诱导'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么顶级 Coding Agent（如 Claude Code / Antigravity）的 Subagent 以及企业级多 Agent 都要强调“上下文隔离”？',
        options: [
          '因为列表不能传给函数',
          '把子任务的大量中间检索噪声锁在局部沙箱内，主代理只收精炼结论，既省巨量 Token 又防止上下文腐化（Context Rot）和情绪/指令污染',
          '为了不让子 Agent 干活',
          '隔离后可以不连网络'
        ],
        answerIndex: 1,
        explanation: '隔离中间草稿 + 精炼汇报结论，是多 Agent 能够支撑超长复杂任务而不失智的核心机制。'
      },
      {
        id: 'q2',
        question: '给风控审查 Agent 传入数据时，故意剥离顾客大段情绪化哀求话术、只保留订单事实与拟执行方案，主要好处是？',
        options: [
          '减少字体渲染',
          '既降低被用户 Prompt 注入或情感操控的概率，又显著节省输入 Token，让风控决策严格基于客观规则',
          '让风控员无法工作',
          '完全没有区别'
        ],
        answerIndex: 1,
        explanation: '最小信息暴露原则对 AI 同样适用：不相关的主观噪声只会拉低专业角色判断精度。'
      }
    ],
    coachPrompt: `我在学习 L67《多 Agent 上下文隔离》。如果某次子 Agent 汇报的 100 字精炼结论太简略，导致 Supervisor 漏掉了某个关键细节（比如商品序列号），工程上怎么在“隔离防膨胀”和“不丢关键信息”之间做平衡？请给我 2 条实用技巧。`
  },
  {
    id: 68,
    code: 'L68',
    chapter: 14,
    phase: 4,
    langTag: 'Python',
    title: '多 Agent 强类型通信协议（告别自然语言传话失真）',
    tinyProblem: '像设计微服务 Protobuf/OpenAPI 一样，为 Agent 之间设计强类型消息信封与交接协议，杜绝“传话游戏”走样。',
    estimatedMinutes: 70,
    jdMapping: ['通信协议', '多 Agent 架构设计'],
    concept: {
      summary:
        '人类玩“传话游戏”传 3 个人意思就全变了，Agent 之间如果纯靠自然语言互相写小作文传话，不仅啰嗦烧钱，还会把金额、状态和否决原因传丢！生产级多 Agent 通信一律采用 **Pydantic / Zod 强类型消息信封（Typed Envelope）**。',
      keyPoints: [
        '统一消息信封包含：`trace_id`、`from_agent`、`to_agent`、`intent`、`payload`（强类型结构体）、`confidence`（置信度）与 `hop_count`（已流转跳数，防踢皮球死循环！）。',
        '例如风控 Agent 回复给执行 Agent 的不是一段散文，而是严格结构：`{ approved: false, risk_level: "high", violations: ["超7天无理由期限"], suggested_alternative: "可发20元体验补偿券" }`。',
        '通信协议强类型化后，节点间流转可以直接用确定性 `if verdict.approved:` 路由，省掉再调一次 LLM 去猜“它刚才到底同意没同意”！'
      ],
      diagramSteps: [
        { label: '封装 Typed Envelope', detail: 'from / to / hop_count / payload', type: 'user' },
        { label: 'Pydantic 严格反序列化', detail: '字段缺失立刻在边界拦截修复', type: 'guard' },
        { label: '确定性路由分发', detail: 'if verdict.approved 直接跳下一步零 LLM 开销', type: 'tool' },
        { label: '可审计通信流水', detail: '每条 Agent 间交接均可回放与统计', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/multi_agent/protocol.py',
        language: 'py',
        caption: '强类型 Agent 间通信信封与风控裁决结构',
        code: `from typing import Literal
from pydantic import BaseModel, Field

class CriticVerdict(BaseModel):
    approved: bool
    risk_level: Literal["low", "medium", "high"]
    violations: list[str] = Field(default_factory=list)
    required_changes: str = ""
    escalate_to_human: bool = False

class AgentEnvelope(BaseModel):
    trace_id: str
    from_agent: str
    to_agent: str
    hop_count: int = Field(le=6, description="最大跳数硬上限，防互相踢皮球死循环")
    payload: dict`
      },
      pitfallWarning: '千万别忘了在通信信封里加 **`hop_count`（跳数计数器）**——在多 Agent 系统里，A 派给 B、B 觉得不行退回 A、A 又派回 B 的“乒乓死循环”比单 Agent 死循环隐蔽得多！'
    },
    tasks: [
      { id: 't1', text: '定义你的多 Agent 通信协议：`TaskAssignment`（派单）、`ExecutionProposal`（执行提案）、`CriticVerdict`（审查裁决）' },
      { id: 't2', text: '在协议信封里加入 `hop_count <= 6` 硬上限校验，防止角色间无限踢皮球' },
      { id: 't3', text: '体会强类型返回如何让 Supervisor 用纯代码 `if/else` 路由，省掉额外的 LLM 判断' }
    ],
    acceptanceCriteria: [
      'Agent 间关键交接全部通过结构化强类型对象，无自由散文解析',
      '具备显式 `hop_count` 跳数熔断机制'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '相比 Agent 间用大段自然语言互相“聊天传话”，采用强类型结构化通信协议（如 Pydantic 模型）的最大工程收益是？',
        options: [
          '看起来像后端代码',
          '消除信息传话失真、大幅节省 Token、且允许路由层用确定性代码（如 `if verdict.approved:`）精准分发与审计',
          '可以让模型不需要 API Key',
          '能把延迟变成 0'
        ],
        answerIndex: 1,
        explanation: '结构化契约把“口头沟通”升级为“可靠接口调用”，是多 Agent 从玩具走向生产的关键分水岭。'
      },
      {
        id: 'q2',
        question: '多 Agent 消息信封里的 `hop_count`（流转跳数限制）专门用来防止什么故障？',
        options: [
          '防止用户打字太快',
          '防止多个 Agent 之间互相推诿、反复打回形成“乒乓死循环”，在跳数超限时强制熔断收敛或转人工',
          '统计鼠标点击次数',
          '计算数据库行数'
        ],
        answerIndex: 1,
        explanation: '多 Agent 协作最怕隐蔽的跨角色死循环，信封自带 TTL/hop_count 是借鉴网络数据包防环路的经典设计。'
      }
    ],
    coachPrompt: `我在学习 L68《多 Agent 强类型通信协议》。请你帮我把“网络 IP 数据包的 TTL 防环路思想”和微服务里的 \`Correlation ID\` 映射到我们的多 Agent 通信信封里，顺便看看我的信封还缺哪 1 个对线上排障特别有用的字段。`
  },
  {
    id: 69,
    code: 'L69',
    chapter: 14,
    phase: 4,
    langTag: 'Python',
    title: '任务调度与冲突解决：当两个 Agent 意见打架时怎么办？',
    tinyProblem: '处理多 Agent 实战最棘手难题——售后专员主张赔付、风控审查员坚持拒赔时，如何通过修订轮次、优先级仲裁和升级人工体面收场。',
    estimatedMinutes: 75,
    jdMapping: ['任务调度', '冲突解决', '多 Agent 架构设计'],
    concept: {
      summary:
        '腾讯 JD 明确提到了**“任务调度、冲突解决”**。在多 Agent 系统里，不同角色目标天然存在张力（例如售后专员想快速满足顾客，风控专员死守资损底线）。如果没设计好冲突仲裁规则，两个 Agent 就会僵持不下。工程上成熟的冲突解决有四把钥匙。',
      keyPoints: [
        '**1. 有限修订协商（Bounded Negotiation）**：风控驳回时必须给出具体 `violations` 和 `suggested_alternative`，执行者据此修正方案（最多协商 **2 轮**）。',
        '**2. 确定性权威层级（Precedence）**：明确规则优先级——**法律/合规红线 > 确定性业务硬规则 > 客户满意度软目标**（风控对红线拥有一票否决权）。',
        '**3. 确定性仲裁器（Rule Arbitrator）**：若两轮修订后仍存在分歧，不再让大模型继续辩论，直接交由 Supervisor 按预设兜底策略裁决或**无缝升级 HITL 人工坐席**（附带双方完整争议摘要，人看一眼 5 秒就能拍板！）。',
        '**4. 任务调度超时隔离**：并发派发给多个专员时，给每个子任务设独立超时，避免慢子任务拖垮全局。'
      ],
      diagramSteps: [
        { label: '执行者提交提案 v1', detail: '建议全额退款 399 元', type: 'llm' },
        { label: '风控官否决并给替代', detail: '超期违规！建议改发 30 元补偿券', type: 'guard' },
        { label: '有限修订（≤2 轮）', detail: '执行者吸收意见产出合规提案 v2', type: 'tool' },
        { label: '仍冲突 → 仲裁/转人工', detail: '附双方争议摘要交人类 5 秒拍板', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/multi_agent/arbiter.py',
        language: 'py',
        caption: '有限协商 + 确定性优先级仲裁 + 超限升级人工的冲突解决器',
        code: `MAX_NEGOTIATION_ROUNDS = 2

async def resolve_with_critic(task_brief: dict) -> dict:
    proposal = await ops_agent.propose(task_brief)

    for round_num in range(1, MAX_NEGOTIATION_ROUNDS + 1):
        verdict = await risk_agent.review(task_brief, proposal)
        if verdict.approved:
            return {"status": "approved", "proposal": proposal, "rounds": round_num}
        if verdict.escalate_to_human:
            return {"status": "escalated", "proposal": proposal, "verdict": verdict}
        # 带着具体违规定点和替代建议，让执行者修订下一版提案
        proposal = await ops_agent.revise(task_brief, proposal, verdict)

    # 超过 2 轮仍未达成一致：立即熔断，附双方争议摘要转人工！
    return {"status": "conflict_escalated", "proposal": proposal, "reason": "多轮协商未达一致，需人工仲裁"}`
      },
      pitfallWarning: '绝对不要靠“多加第 4 个辩论裁判 Agent 再聊 5 轮”去解决僵局——超过 2 轮意见仍不统一，说明该案子本就处于政策灰色地带，**立刻汇总争议点交给人拍板**才是最高效、最负责的工程解！'
    },
    tasks: [
      { id: 't1', text: '在本地多 Agent 练习脚本中构造“超期大额争议触发风控打回 & 升级人工”场景，观察并打印完整仲裁过程' },
      { id: 't2', text: '分析上面的 `resolve_with_critic`，思考为什么“转人工时附上双方争议摘要”能把客服人工处理效率提升 3 倍' },
      { id: 't3', text: '为你的业务场景写下 3 条清晰的角色权威优先级规则' }
    ],
    acceptanceCriteria: [
      '冲突协商严格限制在 2 轮以内，杜绝无限争论',
      '升级人工时自动打包双方立场与核心证据摘要'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当“售后执行 Agent”和“风控审查 Agent”连续协商 2 轮后仍无法达成一致意见时，最合理的生产级处理策略是？',
        options: [
          '把最大协商轮次改成 20 轮直到一方妥协',
          '随机抛硬币选一个方案执行',
          '立即熔断协商，将双方观点、查证事实和分歧点整理成结构化摘要升级给人工（HITL）最终拍板',
          '悄悄忽略风控意见直接退款'
        ],
        answerIndex: 2,
        explanation: '超出规则边界的灰色纠纷本就该由人裁决，多 Agent 帮人做好事实搜集与分歧提炼，人只需最后 5 秒拍板，这是最实用的人机协同。'
      },
      {
        id: 'q2',
        question: '风控审查 Agent 驳回执行提案时，为什么要求它不仅返回 `approved: false`，还要附带 `violations` 和 `suggested_alternative`？',
        options: [
          '增加字数凑版面',
          '给执行 Agent 提供可操作的明确修改方向，大幅提高下一轮修订一次通过的概率，避免盲目猜错',
          'Python 语法规定必须返回 3 个字段',
          '为了延长耗时'
        ],
        answerIndex: 1,
        explanation: '可执行的建设性反馈（Actionable Feedback）是 Actor-Critic 快速收敛的核心前提。'
      }
    ],
    coachPrompt: `我在学习 L69《多 Agent 任务调度与冲突解决》。请你给我设计一个并发任务调度场景：Supervisor 需要同时派发给“物流查询专员”和“优惠券专员”，但优惠券专员必须在 3 秒内返回，超时就走无券兜底。请帮我用 Python \`asyncio.wait_for\` 写出调度骨架思路。`
  },
  {
    id: 70,
    code: 'L70',
    chapter: 14,
    phase: 4,
    langTag: 'Python',
    title: '用 Python LangGraph 串联完整多 Agent 协作图',
    tinyProblem: '把第 14 章的 Supervisor、上下文隔离、强类型通信与冲突仲裁，落地到一张清晰的 Python LangGraph 状态图里。',
    estimatedMinutes: 85,
    jdMapping: ['LangGraph', '多 Agent 架构设计', 'Python 为主'],
    concept: {
      summary:
        '你第 7 章已经用 TypeScript 写过 LangGraph.js 了，今天看 Python 版 LangGraph 会觉得极其眼熟——几乎只是把 `Annotation.Root` 换成 `TypedDict`，其余 `StateGraph / add_node / add_conditional_edges / compile(checkpointer=...)` 一模一样！',
      keyPoints: [
        '用 `TypedDict` 定义跨角色共享的极简全局图状态（只放 `task_brief`、`proposal`、`verdict`、`rounds`、`final_status`——不把各角色内部乱糟糟的临时聊天堆在全局！）。',
        '3 个节点各司其职：`ops_node`（隔离执行出提案）→ `risk_node`（隔离审查出裁决）→ 条件边按 `verdict.approved` 与 `rounds < 2` 决定走向 `finalize_node` / 回流 `ops_node` / `human_escalation_node`。',
        '配合 `SqliteSaver / PostgresSaver`，多 Agent 图同样免费获得跨请求持久化与 HITL 断点恢复！'
      ],
      diagramSteps: [
        { label: 'supervisor_node', detail: '提炼纯净 task_brief 派发', type: 'user' },
        { label: 'ops_agent_node', detail: '局部隔离执行，输出强类型 proposal', type: 'tool' },
        { label: 'risk_critic_node', detail: '独立审查，输出 CriticVerdict', type: 'guard' },
        { label: '条件边精准路由', detail: '通过→完结 / 可改→返工 / 冲突→转人工', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/multi_agent/graph.py',
        language: 'py',
        caption: 'Python LangGraph 多 Agent 协作与冲突仲裁状态图（与 JS 版心智 100% 相通）',
        code: `from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END

class MultiAgentState(TypedDict):
    task_brief: dict
    proposal: dict | None
    verdict: dict | None
    rounds: int
    final_answer: str

def route_after_risk(state: MultiAgentState) -> Literal["finalize", "ops", "escalate"]:
    verdict = state["verdict"] or {}
    if verdict.get("approved"):
        return "finalize"
    if verdict.get("escalate_to_human") or state["rounds"] >= 2:
        return "escalate"
    return "ops"

builder = StateGraph(MultiAgentState)
builder.add_node("ops", ops_agent_node)
builder.add_node("risk", risk_critic_node)
builder.add_node("finalize", finalize_node)
builder.add_node("escalate", escalate_node)
builder.add_edge(START, "ops")
builder.add_edge("ops", "risk")
builder.add_conditional_edges("risk", route_after_risk)
builder.add_edge("finalize", END)
builder.add_edge("escalate", END)
multi_agent_app = builder.compile()`
      },
      pitfallWarning: '给多 Agent 画图时，最忌把节点连成网状蜘蛛网——保持有向、清晰的主干 + 最多 1~2 条带严格次数上限的回退边，系统才经得起长期维护。'
    },
    tasks: [
      { id: 't1', text: '把上面的 Python `StateGraph` 与你第 7 章写的 `LangGraph.js` 对照阅读，验证自己是否 100% 看懂每一行' },
      { id: 't2', text: '重点检查 `route_after_risk` 条件边，确认 3 条出口（通过 / 返工 / 升级人工）完备无死角' },
      { id: 't3', text: '记录第 14 章复盘：总结单 Agent 与多 Agent 在状态设计上的最大差异' }
    ],
    acceptanceCriteria: [
      '能流畅阅读并定制 Python 版 LangGraph 多 Agent 状态图',
      '确保所有回环边都有明确的次数上限与兜底出口'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在上面的 `MultiAgentState` 中，为什么只存 `task_brief`、`proposal`、`verdict` 等结构化字段，而不把 `ops` 和 `risk` 内部所有的临时对话全塞进同一个全局 `messages` 列表？',
        options: [
          'LangGraph 不支持 messages 字段',
          '保持上下文隔离：各子角色只在节点内部使用局部临时对话完成工作，仅把结构化产出写回全局状态，大幅省 Token 并防噪声污染',
          'Python 列表有长度限制',
          '为了少写 2 行代码'
        ],
        answerIndex: 1,
        explanation: '局部临时对话 + 全局结构化状态，是把 LangGraph 多 Agent 写得干净高效的最佳实践。'
      },
      {
        id: 'q2',
        question: '检查多 Agent 状态图是否存在死循环风险时，最核心的审查点是什么？',
        options: [
          '节点名字是不是英文',
          '每一条形成环路的回退条件边（如 `risk -> ops`）是否都绑定了单调递增计数器与硬上限退出分支（如 `rounds >= 2 -> escalate`）',
          '是否用了最新版 Python',
          '图里节点数是不是偶数'
        ],
        answerIndex: 1,
        explanation: '图论基本功：有环必有单调收敛条件与硬上限出口，否则生产环境必现死循环事故。'
      }
    ],
    coachPrompt: `我完成了第 14 章的多 Agent 架构专题！请给我出一道综合设计题：如果在这个电商售后多 Agent 图中，我还要加入一个“财务退款执行专员”（专门负责调用真实退款 API 与 HITL 审批），应该挂在 \`finalize\` 之前还是之后？状态字段和边怎么改最优雅？`
  },
  {
    id: 71,
    code: 'L71',
    chapter: 15,
    phase: 4,
    langTag: 'Python',
    title: '生产级状态持久化：从内存对象升级到 Redis / PostgreSQL',
    tinyProblem: '解决多实例负载均衡部署下“第一次请求打到机器 A，人工审批恢复打到机器 B 找不到内存状态”的经典分布式坑。',
    estimatedMinutes: 70,
    jdMapping: ['工程化落地', 'Docker/K8s 部署准备'],
    concept: {
      summary:
        '本地单机开发时，用 `MemorySaver` 或全局 `Map` 存会话与 HITL 断点一切正常；但一上线启动 2 个容器副本（K8s `replicas: 2`），用户的请求 1 落到 Pod-A，3 分钟后审批请求落到 Pod-B——如果状态还在 Pod-A 内存里，立刻报错“找不到会话”！**生产级 Agent 服务必须是无状态（Stateless）计算节点 + 外置共享存储（Redis / PostgreSQL）。**',
      keyPoints: [
        '**热状态放 Redis（带 TTL）**：活跃会话锁、短时限流计数、高频读取的会话缓存、SSE 临时状态（设置 24h 自动过期防爆内存）。',
        '**持久化状态放 PostgreSQL**：LangGraph Checkpoints（`AsyncPostgresSaver`）、用户长期记忆、完整 Trace/审计表、HITL 审批工单表（支持 SQL 检索与事务一致）。',
        '**防并发竞态锁**：同一个 `session_id` 如果用户手快连发 2 条消息，用 Redis 分布式锁（`SET NX EX`）排队或提示“上一条正在处理中”，防止会话状态写花！'
      ],
      diagramSteps: [
        { label: '多副本无状态 API', detail: 'Pod-A / Pod-B 任意路由，不存进程内存态', type: 'user' },
        { label: 'Redis 分布式锁与热缓存', detail: '防同一会话并发写乱 + 限流计数', type: 'guard' },
        { label: 'PostgreSQL 持久层', detail: 'Checkpoint 快照 + 记忆 + 审批工单落盘', type: 'tool' },
        { label: '随时扩缩容不丢单', detail: '重启发版零中断，跨小时 HITL 稳如磐石', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/storage/session_lock.py',
        language: 'py',
        caption: '用 Redis 轻量会话锁防止同一用户连发消息把 Agent 状态写花',
        code: `async def acquire_session_lock(redis_client, session_id: str, ttl_sec: int = 60) -> bool:
    # SET key value NX EX：原子加锁，60 秒自动兜底过期防死锁
    return bool(await redis_client.set(f"agent:lock:{session_id}", "1", nx=True, ex=ttl_sec))

async def release_session_lock(redis_client, session_id: str) -> None:
    await redis_client.delete(f"agent:lock:{session_id}")`
      },
      pitfallWarning: '忘给 Redis 锁设置过期时间（`ex=60`）是经典事故：万一机器中途宕机没来得及 `delete`，该用户的会话就会被永久锁死再也发不了消息！'
    },
    tasks: [
      { id: 't1', text: '盘点你现有项目中哪些变量还存在进程内存里（如 `Map`、全局数组），逐一标出上线多副本时应迁往 Redis 还是 Postgres' },
      { id: 't2', text: '理解为什么同一 `session_id` 并发到达两条消息必须加会话锁或前端排队' },
      { id: 't3', text: '了解 LangGraph 官方的 `AsyncPostgresSaver` 如何与代码零改造替换 `MemorySaver`' }
    ],
    acceptanceCriteria: [
      '彻底理解“计算节点无状态 + 外部共享存储”是水平扩容的前提',
      '知道如何用带 TTL 的 Redis 锁防止会话并发状态污染'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '你的 Agent 服务在线上 K8s 部署了 3 个副本，若仍然使用内存 `MemorySaver` 存 HITL 挂起断点，最可能出现什么故障？',
        options: [
          '速度变快 3 倍',
          '首次请求落在副本 1 内存里，用户点批准时负载均衡转发到副本 2，找不到挂起断点直接报错失败',
          '数据库变慢',
          '前端样式错乱'
        ],
        answerIndex: 1,
        explanation: '多副本负载均衡环境下，任何跨请求状态（会话、Checkpoint、HITL 断点）必须外置到共享存储（Postgres/Redis）。'
      },
      {
        id: 'q2',
        question: '使用 Redis 给同一个 `session_id` 加并发防重锁时，为什么要必须带上 `EX`（过期时间 TTL）？',
        options: [
          '节省 Redis 费用',
          '防止持有锁的进程异常崩溃未释放锁，导致该用户会话被永久死锁无法再发消息',
          'Redis 不支持无过期时间的 key',
          '加快解锁速度'
        ],
        answerIndex: 1,
        explanation: '带 TTL 的租约锁是分布式系统防死锁的基本常识。'
      }
    ],
    coachPrompt: `我在学习 L71《生产级状态持久化》。如果我目前只是做一个中小流量（日活几千）的个人或内部 Agent 工具，不想同时运维 Redis + Postgres 两个中间件，只用单个 SQLite（WAL 模式）或单个 Postgres 能不能同时扛下会话状态、记忆和简单锁？请帮我权衡一下。`
  },
  {
    id: 72,
    code: 'L72',
    chapter: 15,
    phase: 4,
    langTag: 'Python',
    title: '高并发稳定性：限流、熔断与多模型厂商自动降级（Fallback）',
    tinyProblem: '当主力大模型 API 突然限流 429 或抖动 503 时，自动平滑切换备用模型或友好降级，绝不让全站雪崩。',
    estimatedMinutes: 70,
    jdMapping: ['工程化落地', '系统高可用'],
    concept: {
      summary:
        '传统数据库很稳，但大模型厂商 API 经常在高峰期突然抽风（429 限流、503 服务不可用、或者平时 2 秒突然变成 25 秒）。生产级 Agent 必须自带 **LLM 网关容错层**：用户级限流防刷爆账单 + 熔断保护 + 主备模型自动 Fallback！',
      keyPoints: [
        '**用户级限流（Rate Limiting）**：按 `userId` 限制每分钟请求数与每日 Token 预算，防止一个恶意脚本或死循环前端一夜刷光你几万块 API 额度！',
        '**主备模型自动降级（Model Fallback）**：首选模型超时或连续 5xx 时，自动切到兼容的备用模型/备用渠道（例如主通道 DeepSeek → 备用通道 Qwen / 同厂商备用接入点）。',
        '**并发信号量（Semaphore）**：用 `asyncio.Semaphore(20)` 控住后端同时发往上游大模型的最大并发数，宁可排队 1 秒也别把上游打崩触发全站 429。'
      ],
      diagramSteps: [
        { label: '入口用户限流', detail: '防单用户刷爆 Token 预算', type: 'guard' },
        { label: '调用主力模型', detail: '带硬超时（如 20s）+ 信号量控并发', type: 'llm' },
        { label: '遇 429/5xx/超时', detail: '自动无感切换备用模型提供商', type: 'tool' },
        { label: '全挂时优雅兜底', detail: '提示当前繁忙并保留工单入口，不崩页', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/llm/fallback_gateway.py',
        language: 'py',
        caption: '简洁高效的主备模型自动降级网关（配合并发信号量）',
        code: `import asyncio

LLM_SEMAPHORE = asyncio.Semaphore(20)

async def call_with_fallback(messages: list[dict], tools: list[dict], providers: list[dict]):
    last_error = None
    async with LLM_SEMAPHORE:
        for provider in providers:
            try:
                return await asyncio.wait_for(
                    call_openai_compat(provider, messages, tools),
                    timeout=provider.get("timeout", 20.0),
                )
            except Exception as err:
                last_error = err
                continue  # 自动平滑切到下一个备用提供商
    raise RuntimeError(f"所有模型通道均不可用: {last_error}")`
      },
      pitfallWarning: '设置备用模型（Fallback）时，务必确认备用模型同样支持你依赖的能力（例如 Function Calling / JSON Mode），并且提前在评测集上跑过验证！'
    },
    tasks: [
      { id: 't1', text: '为你的模型调用层规划“主模型 + 备用模型”两级配置，并加上每用户每日 Token 上限保护' },
      { id: 't2', text: '理解 `asyncio.Semaphore`（信号量）如何保护上游 API 不被瞬间峰值打穿' },
      { id: 't3', text: '思考：如果所有外部模型同时断网，你的电商售后页面应该给顾客展示什么降级体验？' }
    ],
    acceptanceCriteria: [
      '明确具备防刷账单的限流与 Token 预算意识',
      '理解主备模型 Fallback 与并发信号量保护的实现原理'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么对外公开的 AI Agent 服务必须加上“按用户粒度的请求限流 + 每日 Token 预算上限”？',
        options: [
          '防止用户学太快',
          'LLM 推理按量计费且成本远高于普通 CRUD 接口，缺乏限流会被恶意脚本或异常死循环在几小时内刷爆巨额账单',
          'HTTP 协议要求',
          '为了节省 CSS 体积'
        ],
        answerIndex: 1,
        explanation: 'AI 服务的“钱包拒绝服务攻击（Denial of Wallet）”非常真实，入口配额护栏是上线必备。'
      },
      {
        id: 'q2',
        question: '给 Agent 配置主备模型自动降级（Fallback）时，以下哪项提前验证最容易被遗漏？',
        options: [
          '备用模型的名字好不好听',
          '备用模型是否完整支持相同的 Function Calling / Structured Output 协议且在评测集上工具准确率达标',
          '备用模型是不是同一个字母开头',
          '备用模型图标颜色'
        ],
        answerIndex: 1,
        explanation: '如果备用模型不支持并行 tool_calls 或工具遵循极差，故障切换瞬间反而会引发更隐蔽的业务乱操作。'
      }
    ],
    coachPrompt: `我在学习 L72《限流、熔断与多模型降级》。业内开源网关（如 LiteLLM / One API）常用来统一做多厂商路由、限流和成本统计。请你帮我分析：小团队起步时，是在自己代码里写 30 行 Fallback 网关好，还是直接前置一个 LiteLLM 代理服务好？`
  },
  {
    id: 73,
    code: 'L73',
    chapter: 15,
    phase: 4,
    langTag: 'Python',
    title: '把 Python Agent 封装为标准化微服务与内部 SDK',
    tinyProblem: '设计清晰的 Python 项目分层结构（`api / agent / tools / storage / evals`），让上层业务方零成本接入。',
    estimatedMinutes: 65,
    jdMapping: ['封装为可复用的服务或 SDK', '支撑上层业务快速接入'],
    concept: {
      summary:
        '回头看腾讯 JD 最后一条岗位职责：“**将 Agent 能力封装为可复用的服务或 SDK，支撑上层业务场景快速接入**”。无论是 JS 还是 Python，好服务的核心特征只有一个：**清晰的边界分层 + 配置驱动扩展 + 完备的健康检查与版本接口**。',
      keyPoints: [
        '经典 5 层目录：`api/`（FastAPI 路由与 SSE）→ `core/`（Agent 图/循环与护栏）→ `tools/`（MCP/本地工具适配）→ `infra/`（LLM 网关、Redis/PG 存储、Tracing）→ `evals/`（离线评测套件）。',
        '对外暴露 4 个标准端点：`POST /v1/runs/stream`（流式运行）、`POST /v1/runs/{id}/resume`（HITL 审批恢复）、`GET /v1/runs/{id}`（查态/Trace）、`GET /healthz`（探针健康检查）。',
        '提供薄客户端 SDK（TS 版给前端/Node 用，Python 版给后端用），把鉴权头、重试、SSE 解包全封装掉，接入方 5 行代码跑通！'
      ],
      diagramSteps: [
        { label: '统一 /v1 HTTP+SSE 契约', detail: 'run / stream / resume / healthz', type: 'user' },
        { label: '多语言薄 SDK', detail: 'TS SDK 给前端，Py SDK 给业务后端', type: 'tool' },
        { label: '声明式 Agent 配置', detail: '换一套 Prompt+Tools 即可孵化新业务 Agent', type: 'llm' },
        { label: '中台化快速复用', detail: '一套稳健底座支撑 10 个上层业务场景', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/api/health.py',
        language: 'py',
        caption: '生产微服务必备的活性（liveness）与就绪（readiness）探针接口',
        code: `@app.get("/healthz")
async def liveness():
    return {"code": 200, "data": {"status": "alive"}, "message": "ok"}

@app.get("/readyz")
async def readiness():
    # 检查核心依赖（数据库/配置）是否就绪，供 K8s 流量摘除判断
    db_ok = await check_storage_ready()
    if not db_ok:
        return JSONResponse(status_code=503, content={"code": 503, "data": None, "message": "storage not ready"})
    return {"code": 200, "data": {"status": "ready"}, "message": "ok"}`
      },
      pitfallWarning: '千万别在 `/healthz` 健康检查接口里去调用一次大模型 API！K8s 每 10 秒探一次活，那样不仅白烧巨额 Token，而且大模型偶发抖动还会导致 K8s 误杀你所有容器！'
    },
    tasks: [
      { id: 't1', text: '把上面的 5 层目录与 4 个标准端点整理成你的“标准 Agent 服务脚手架模板”' },
      { id: 't2', text: '理解 `/healthz`（进程活着吗）与 `/readyz`（依赖就绪可接流量了吗）的区别' },
      { id: 't3', text: '思考如果你给公司其他前端团队提供一份 TS 版 Agent Client SDK，哪 3 个方法最贴心好用？' }
    ],
    acceptanceCriteria: [
      '清楚如何区分活性探针与就绪探针，绝不在探针中调用 LLM',
      '能设计出一套支撑多业务接入的标准 Agent 服务接口契约'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么绝对不能在 K8s 的 `/healthz` 健康检查探针接口里去真实调用一次大模型 API 来检测连通性？',
        options: [
          '健康检查不支持异步函数',
          '探针每几秒就会高频触发，会造成持续烧钱，更致命的是上游 LLM 短暂抖动会触发 K8s 疯狂重启全部容器引发雪崩',
          '大模型不能回答 healthz',
          'JSON 返回体太大'
        ],
        answerIndex: 1,
        explanation: '探针必须极快、零外部强依赖、低开销，绝不能把上游不可控外部 API 的可用性绑定到自身容器存活上。'
      },
      {
        id: 'q2',
        question: '要让一个 Agent 中台底座同时支撑“电商售后”、“研发排障”、“内部报销”三个业务场景，最关键的架构抽象是？',
        options: [
          '复制粘贴 3 份一模一样的代码库分别改',
          '将“通用能力（循环/状态图/流式/HITL/限流/观测/评测）”沉淀为统一底座，将“Prompt、工具集/MCP、业务规则”抽成可插拔的业务配置包',
          '把所有 3 个业务的 40 个工具全塞进同一个 Agent 里',
          '取消所有测试'
        ],
        answerIndex: 1,
        explanation: '通用运行时底座 + 可插拔业务能力包，正是腾讯 JD 提到的“可复用服务/SDK 支撑上层业务快速接入”的核心解法。'
      }
    ],
    coachPrompt: `我在学习 L73《标准化微服务与 SDK 封装》。如果我要把一个 Agent 服务从 v1 升级到 v2（比如改了 SSE 事件字段结构），怎么做好 API 版本兼容（\`/v1/\` vs \`/v2/\`）和平滑灰度，确保正在使用的旧前端页面不会瞬间白屏报错？`
  },
  {
    id: 74,
    code: 'L74',
    chapter: 15,
    phase: 4,
    langTag: 'Python',
    title: '深度合规与安全审计：让法务与安全团队放心盖章上线',
    tinyProblem: '补齐企业级上线前安全审查必问的 3 件事：审计日志留痕、敏感词/越权网关、数据隐私合规边界。',
    estimatedMinutes: 65,
    jdMapping: ['复杂业务系统操作', '生产级工程落地'],
    concept: {
      summary:
        '在大厂做业务 Agent，技术跑通只是 80%，剩下 20% 往往卡在安全与合规评审：“谁在什么时间通过 Agent 退了哪笔款？审批人是谁？用户手机号有没有发给外部境外模型？如果被恶意问敏感政治/违法内容怎么拦？”今天把这最后一道企业门禁补全。',
      keyPoints: [
        '**全量写操作审计日志（Audit Log）**：每次写工具执行与 HITL 审批，单独落不可篡改审计表：`timestamp / trace_id / user_id / approver_id / tool_name / args / before_state / after_state`。',
        '**出入双层内容安全网关（Guardrails）**：输入进模型前先过一层极速安全分类/敏感词过滤；输出吐给用户前再过一层 PII 脱敏与违规内容拦截。',
        '**数据出境与隐私分级**：核心隐私字段（身份证、银行卡、完整手机号）在发给外部商业大模型 API 之前先做占位符假名化（如替换成 `<PHONE_1>`），模型处理完回传后再在本地还原！'
      ],
      diagramSteps: [
        { label: '输入假名化 + 安全检', detail: '替换敏感 PII 为占位符，拦截恶意内容', type: 'guard' },
        { label: 'LLM 与工具推理', detail: '模型全程看不到真实敏感隐私明文', type: 'llm' },
        { label: '写操作不可篡改审计', detail: '记录触发人、审批人、变更前后快照', type: 'tool' },
        { label: '输出还原 + 合规放行', detail: '满足企业安全与数据合规审查', type: 'output' }
      ],
      codeSnippet: {
        filename: 'app/security/pii_vault.py',
        language: 'py',
        caption: '发往外部大模型前自动假名化 PII，回复后按需还原',
        code: `import re

def mask_pii_before_llm(text: str) -> tuple[str, dict[str, str]]:
    vault: dict[str, str] = {}
    def repl(match: re.Match) -> str:
        token = f"<PHONE_{len(vault) + 1}>"
        vault[token] = match.group(0)
        return token
    masked = re.sub(r"1[3-9]\\d{9}", repl, text)
    return masked, vault`
      },
      pitfallWarning: '安全审计日志千万别和普通 `debug.log` 混在一起 7 天自动清理掉——资金与写操作审计表需要独立持久化保留并支持按订单号/用户号秒级溯源。'
    },
    tasks: [
      { id: 't1', text: '把 `mask_pii_before_llm` 的假名化思路与 L59 的输出脱敏对比，体会两者各自的适用场景' },
      { id: 't2', text: '设计一张包含 8 个核心字段的 `agent_audit_logs` 审计表结构' },
      { id: 't3', text: '梳理一份 5 项“上线前安全自查表”，存入你的个人手册' }
    ],
    acceptanceCriteria: [
      '能清晰讲出“假名化隔离发往外部模型”的隐私保护方案',
      '具备完整的写操作审计留痕意识（可追溯谁触发、谁审批、改了什么）'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '当企业合规要求“绝不允许把客户真实手机号、身份证号发往外部商业大模型 API”时，既不影响 Agent 正常对话又能满足合规的做法是？',
        options: [
          '直接删掉所有包含数字的消息',
          '在发给外部 LLM 前用服务端正则/NER 将敏感信息替换为占位符（如 `<PHONE_1>`）并保存在本次请求局部映射表中，模型看不到明文',
          '只在前端隐藏显示',
          '把手机号倒序发给大模型'
        ],
        answerIndex: 1,
        explanation: 'PII 假名化网关（Pseudonymization Vault）是金融、医疗、大厂接入外部模型时的标准数据隐私保护实践。'
      },
      {
        id: 'q2',
        question: '一次大额退款经由 Agent 触发、运营人员 HITL 审批通过后最终执行，审计日志里**最不能缺少**哪一组追溯字段？',
        options: [
          '前端浏览器字体大小',
          'trace_id、发起用户、人工审批人 ID、工具名、最终确认参数与业务变更前后状态',
          '模型的温度值',
          '网页标题'
        ],
        answerIndex: 1,
        explanation: '出现客诉或财务对账争议时，完整的“触发 → 审批 → 执行”因果链是定责与回溯的唯一铁证。'
      }
    ],
    coachPrompt: `我在学习 L74《深度合规与安全审计》。请扮演公司信息安全评审官，围绕我这个“迷你电商售后 Agent”，提 3 个上线安全评审会上最常问的犀利问题，等我逐一作答后你给我评分和补充建议。`
  },
  {
    id: 75,
    code: 'L75',
    chapter: 15,
    phase: 4,
    langTag: 'Python',
    title: '第 15 章复盘：用评测验证你的 Python 多 Agent 服务',
    tinyProblem: '把第 9~10 章的 12~30 条 Golden Dataset 对准你的多 Agent 服务跑一遍，直观比较“单 Agent vs 多 Agent”的收益与代价。',
    estimatedMinutes: 75,
    jdMapping: ['Agent 评测与优化', '多 Agent 架构设计'],
    concept: {
      summary:
        '任何架构升级如果不跑评测，都只是自我感动！今天把同一批电商售后测试题，分别跑在“单 Agent（Phase 3）”和“多 Agent + 风控审查（Phase 4）”上——你会亲眼看到一条极其真实的工程曲线：**合规与复杂纠纷完成率明显上升，但简单题的平均延迟与费用也随之变高**。于是自然引出终极生产架构：**入口路由把简单题留给单 Agent，只把高危/复杂争议送进多 Agent！**',
      keyPoints: [
        '评测多 Agent 时新增两项专属观测指标：**协商打回率（Critic Rejection Rate）**与**人工升级率（Human Escalation Rate）**。',
        '如果风控打回率高达 70%，说明不是风控太严，而是执行 Agent 的 Prompt/规则没写清楚，一直在做无用功返工！',
        '用数据验证“路由 + 单 Agent + 局部多 Agent”的组合拳，才是真正的生产最优解。'
      ],
      diagramSteps: [
        { label: '同套 Golden Dataset', detail: '保证单 Agent 与多 Agent 公平同台竞技', type: 'user' },
        { label: '新增多 Agent 专属指标', detail: '统计风控打回率、跳数分布与人工升级率', type: 'guard' },
        { label: '对比四维成绩单', detail: '高危合规↑ vs 简单题延迟/成本↑', type: 'tool' },
        { label: '定型终极混合架构', detail: '简单走单 Agent，高危争议走多 Agent', type: 'output' }
      ],
      codeSnippet: {
        filename: 'evals/compare_single_vs_multi.py',
        language: 'py',
        caption: '多 Agent 专项观测指标：盯住无效返工率与人工升级率',
        code: `def summarize_multi_agent_health(runs: list[dict]) -> dict:
    total = max(len(runs), 1)
    rejected_once = sum(1 for r in runs if r["rounds"] > 1)
    escalated = sum(1 for r in runs if r["status"].endswith("escalated"))
    return {
        "critic_rejection_rate_pct": round(rejected_once / total * 100, 1),
        "human_escalation_rate_pct": round(escalated / total * 100, 1),
        "avg_hops": round(sum(r["hops"] for r in runs) / total, 2),
    }`
      },
      pitfallWarning: '发现风控打回率很高时，不要沾沾自喜觉得“我的风控 Agent 真厉害”——高频返工意味着双倍延迟和成本，应该把高频驳回原因反哺进执行 Agent 的规则里，把打回率压到 10%~15% 的健康区间！'
    },
    tasks: [
      { id: 't1', text: '把“风控打回率”和“人工升级率”补充到你的评测指标体系中' },
      { id: 't2', text: '对比单 Agent 与多 Agent 的取舍，画出你心目中最完美的“路由 + 单/多 Agent 混合架构图”' },
      { id: 't3', text: '准备好进入最后 1 章（第 16 章）：容器化部署与线上运维全收官！' }
    ],
    acceptanceCriteria: [
      '理解多 Agent 的专属健康指标（打回率、跳数、人工升级率）',
      '懂得如何用“入口路由”兼得单 Agent 的速度与多 Agent 的风控精度'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '线上监控发现，你的多 Agent 售后系统中“风控 Agent 打回执行 Agent 重做”的比例高达 65%，最优先的优化方向是？',
        options: [
          '把风控 Agent 删掉省事',
          '分析这 65% 被打回的高频原因，补强执行 Agent 的工具守卫与规则说明，从源头减少无效返工与延迟浪费',
          '把最大协商轮数增加到 10 轮',
          '说明系统非常完美不用管'
        ],
        answerIndex: 1,
        explanation: '审查 Agent 是最后防线，不是帮执行 Agent 擦屁股的常态流程；源头治理才能同时降延迟、降成本。'
      },
      {
        id: 'q2',
        question: '评测证明多 Agent 显著提升了高危大额纠纷的合规率，但也让所有普通查单慢了 3 秒。最合理的架构演进是？',
        options: [
          '全量保持多 Agent，让所有用户多等 3 秒',
          '用入口轻量路由分流：普通查单走单 Agent 快速返回，仅高危/争议/复杂复合单进入多 Agent 审查图',
          '彻底放弃多 Agent',
          '关掉日志记录'
        ],
        answerIndex: 1,
        explanation: '分层按需升维是所有大型生产 AI 系统的终极形态。'
      }
    ],
    coachPrompt: `我在学习 L75《用评测验证多 Agent 架构》。请你帮我设计一个“从风控打回日志自动提取规则反哺执行 Agent”的离线复盘闭环流程，用 4 个简短步骤概括出来。`
  },
  {
    id: 76,
    code: 'L76',
    chapter: 16,
    phase: 4,
    langTag: '架构通用',
    title: 'Docker 容器化实战：给前后端 Agent 写出生产级 Dockerfile',
    tinyProblem: '用多阶段构建（Multi-stage Build）分别打包前端静态产物与后端服务，做到镜像小、构建快、环境零差异。',
    estimatedMinutes: 70,
    jdMapping: ['了解 Docker/K8s 部署', '工程化落地'],
    concept: {
      summary:
        '告别“在我电脑上好好的，上服务器就缺包报错”！对前端和全栈来说，掌握 **Dockerfile 多阶段构建** 和 **`.dockerignore`** 就已经打通了容器化 80% 的核心技能——一层装依赖构建，一层只拷贝运行产物，镜像体积轻松瘦身 70%。',
      keyPoints: [
        '**先拷贝锁文件装依赖，再拷贝业务源码**：利用 Docker 层缓存（Layer Cache），改业务代码重新打包只需 3 秒，不用每次重装 `node_modules` 或 Python 包！',
        '**多阶段构建（Multi-stage）**：前端用 `node:22-alpine` 执行 `npm run build` 产出 `dist/`，再把 `dist/` 拷进极小的 `nginx:alpine`（最终镜像不到 40MB）。',
        '**非 root 用户运行 + 禁止把 `.env` / API Key 打进镜像**：敏感密钥一律在容器启动时通过环境变量注入！'
      ],
      diagramSteps: [
        { label: 'Stage 1: Builder', detail: '缓存锁文件 → 装依赖 → 编译前端/后端', type: 'tool' },
        { label: 'Stage 2: Runtime', detail: '仅拷产物进 slim/alpine 极简运行镜像', type: 'guard' },
        { label: '运行时注入 ENV', detail: 'LLM_API_KEY 绝不写死在镜像层中', type: 'user' },
        { label: '任意环境一致运行', detail: '本地、测试、生产 100% 行为统一', type: 'output' }
      ],
      codeSnippet: {
        filename: 'Dockerfile.backend',
        language: 'yaml',
        caption: '利用缓存层与 uv 的精简 Python FastAPI 生产 Dockerfile',
        code: `FROM python:3.12-slim AS runtime
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv
WORKDIR /app

# 1. 先拷贝锁文件利用构建缓存
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

# 2. 再拷贝业务源码
COPY app ./app
EXPOSE 8000
CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`
      },
      pitfallWarning: '忘记写 `.dockerignore`（排除 `node_modules`、`.venv`、`.git`、`data/settings.json`）不仅会让构建慢十倍，还会把你本地的 API Key 意外打进 Docker 镜像造成密钥泄露！'
    },
    tasks: [
      { id: 't1', text: '写出 `.dockerignore` 清单，确认已屏蔽 `node_modules`、`.venv`、`.env`、`data/settings.json`' },
      { id: 't2', text: '阅读上面的 Dockerfile，理解“为什么先 COPY 锁文件、后 COPY 源码”能提速 10 倍' },
      { id: 't3', text: '给你的 Node 或 Python Agent 服务写出一份可用的 `Dockerfile`' }
    ],
    acceptanceCriteria: [
      '掌握多阶段构建、层缓存顺序与 `.dockerignore` 防密钥泄露三条核心原则',
      '镜像中不包含任何硬编码 API Key'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '写 Dockerfile 时，为什么几乎所有最佳实践都要求先把 `package.json / uv.lock` 拷贝进去安装依赖，之后再 `COPY . .` 拷贝业务源码？',
        options: [
          'Docker 语法规定只能先拷配置文件',
          '充分利用 Docker 分层缓存：只要依赖没变，修改业务代码重构建时会直接命中依赖缓存层，构建速度从几分钟缩到几秒',
          '为了减小源码字数',
          '防止文件重名'
        ],
        answerIndex: 1,
        explanation: 'Docker 按行缓存每一层镜像，把变化频率低的操作放前面、变化频率高的源码放后面是构建提速黄金法则。'
      },
      {
        id: 'q2',
        question: '关于在 Docker 镜像里处理 `LLM_API_KEY`，以下哪种做法是绝对安全的？',
        options: [
          '直接用 `ENV LLM_API_KEY=sk-xxx` 写进 Dockerfile',
          '把 `.env` 打包进镜像再删掉',
          '严禁打进镜像层，改为容器运行时通过 `-e` / `docker-compose` / K8s Secret 动态注入环境变量',
          '写死在前端 JS 文件里'
        ],
        answerIndex: 2,
        explanation: '任何打进镜像层的密钥都可以通过 `docker history` 或镜像解包轻松还原，必须走运行时注入。'
      }
    ],
    coachPrompt: `我在学习 L76《Docker 容器化实战》。请帮我写一份针对 Vue 3 + Vite 前端的两阶段 Dockerfile（Builder 用 node:22-alpine，Runtime 用 nginx:alpine），并且配一份开启 \`X-Accel-Buffering: no\` 支持后端 SSE 流式代理的精简 \`nginx.conf\`。`
  },
  {
    id: 77,
    code: 'L77',
    chapter: 16,
    phase: 4,
    langTag: '架构通用',
    title: 'Docker Compose 一键编排：前端 + Agent + MCP + Redis 全栈拉起',
    tinyProblem: '用一份 `docker-compose.yml` 把整套多服务 AI Agent 架构串成内部虚拟网络，一条 `docker compose up` 一键启动。',
    estimatedMinutes: 65,
    jdMapping: ['Docker/K8s 部署', '工程化落地'],
    concept: {
      summary:
        '真实 Agent 系统往往不止一个进程：前端 Web、Agent 后端、远程 MCP Server、Redis/Postgres、甚至自托管的 Langfuse。用 **`docker-compose.yml`** 把它们编排在一起，服务之间直接通过服务名互相访问（如 `http://mcp-ecommerce:4000`、`redis://redis:6379`），新同事入职 1 条命令跑起整套环境！',
      keyPoints: [
        '服务发现极简：在同一个 Compose 网络内，直接用服务名当域名通信，不用硬编码 `127.0.0.1`（注意：在容器内部 `localhost` 指的是容器自己，不是宿主机！）。',
        '用 `depends_on` + `healthcheck` 确保 Redis/Postgres 就绪后再启动 Agent 服务。',
        '用 `volumes` 挂载持久化数据目录，容器删掉重建数据依然完好无损。'
      ],
      diagramSteps: [
        { label: 'Nginx 前端入口 :80', detail: '托管 Vue 静态页 + 反代 /api SSE 流', type: 'user' },
        { label: 'Agent 服务 :8000', detail: '连接内部 mcp-server 与 redis', type: 'llm' },
        { label: 'MCP Server :4000', detail: '内网隔离暴露标准业务工具，不对外暴露端口', type: 'tool' },
        { label: 'Redis / Postgres', detail: '挂载 Volume 持久化状态与记忆', type: 'output' }
      ],
      codeSnippet: {
        filename: 'docker-compose.yml',
        language: 'yaml',
        caption: '一键拉起完整 AI Agent 全栈体系的 Compose 编排模板',
        code: `services:
  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s

  agent-api:
    build: { context: ., dockerfile: Dockerfile.backend }
    ports: ["8000:8000"]
    env_file: [".env"]
    environment:
      REDIS_URL: redis://redis:6379/0
      MCP_URL: http://mcp-server:4000/mcp
    depends_on:
      redis: { condition: service_healthy }

  web:
    build: { context: ., dockerfile: Dockerfile.frontend }
    ports: ["8080:80"]
    depends_on: [agent-api]`
      },
      pitfallWarning: '容器化第一大新手坑：在 `agent-api` 容器里连 Redis 写了 `redis://localhost:6379` 一直报 Connection Refused——容器内 `localhost` 是它自己，必须写 Compose 服务名 `redis://redis:6379`！'
    },
    tasks: [
      { id: 't1', text: '对照上面的 `docker-compose.yml`，理解为什么 `mcp-server` 和 `redis` 不需要映射 `ports` 到宿主机公网（内网安全隔离）' },
      { id: 't2', text: '检查你项目里所有 URL 配置是否都已支持环境变量覆盖，彻底清除写死的 `localhost`' },
      { id: 't3', text: '为你的全栈练习项目写出完整的 `docker-compose.yml` 与 `.env.example`' }
    ],
    acceptanceCriteria: [
      '明白容器内网服务名通信原理，不会再把 `localhost` 写死在跨容器配置里',
      '通过 `.env.example` 让任何人在 2 分钟内看懂需要配置哪些环境变量'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '在 `docker-compose.yml` 同时运行 `agent-api` 和 `redis` 两个容器时，`agent-api` 代码里应该用什么地址连接 Redis？',
        options: [
          'redis://localhost:6379',
          'redis://redis:6379（直接使用 Compose 中定义的服务名作为内网主机名）',
          'redis://0.0.0.0:6379',
          '只能写死局域网 IP'
        ],
        answerIndex: 1,
        explanation: 'Docker Compose 自动创建内网 DNS，容器间直接以服务名互访，解耦具体 IP。'
      },
      {
        id: 'q2',
        question: '在生产编排中，为什么通常只把网关/前端端口暴露到宿主机，而**不**把内部的 `redis` 和 `mcp-server` 端口直接暴露到公网？',
        options: [
          'Docker 最多只能暴露 1 个端口',
          '缩小公网攻击面（网络隔离），只允许经过鉴权网关的 Agent 服务通过内网访问存储和业务工具服务',
          '暴露端口会降低网速',
          'Redis 不支持端口映射'
        ],
        answerIndex: 1,
        explanation: '内网最小暴露面原则能直接挡掉大量针对数据库和内部工具接口的直接扫描攻击。'
      }
    ],
    coachPrompt: `我在学习 L77《Docker Compose 全栈编排》。如果我想在 \`docker-compose.yml\` 里再把开源可观测平台 Langfuse 也配进去做本地开发调试，或者只保留一个 \`--profile observability\` 可选开关，Compose 的 \`profiles\` 特性应该怎么写？`
  },
  {
    id: 78,
    code: 'L78',
    chapter: 16,
    phase: 4,
    langTag: '架构通用',
    title: 'K8s 核心概念 30 分钟速览：满足 JD“了解 K8s 部署”的精准深度',
    tinyProblem: '不陷进运维深坑，精准掌握 Agent 服务上 K8s 必须懂的 5 个核心对象与 SSE 长连接坑点。',
    estimatedMinutes: 60,
    jdMapping: ['了解 Docker/K8s 部署相关技术'],
    concept: {
      summary:
        '注意腾讯 JD 的措辞非常精准：对 Python/FastAPI 是“熟悉”，对 Docker/K8s 是“**了解**”。作为应用/Agent 开发者，你不需要去考 CKA 运维证书，但必须懂 **Pod、Deployment、Service、ConfigMap/Secret、Ingress** 这 5 个对象，以及 **AI SSE 长连接在 K8s 里的 2 个专属坑点**！',
      keyPoints: [
        '**5 个核心对象一句话速通**：`Pod`（最小运行单元，通常装 1 个容器）→ `Deployment`（管几个副本、滚动发版不中断）→ `Service`（稳定内网域名与负载均衡）→ `ConfigMap / Secret`（非敏感配置 / API Key 加密注入）→ `Ingress`（对外统一 HTTPS 入口路由）。',
        '**AI 服务上 K8s 专属坑点 ①（长连接超时）**：普通 HTTP 接口 5 秒返回，但复杂 Agent SSE 流可能持续 60~120 秒！Ingress 必须显式调大 `proxy-read-timeout` 并关闭 `proxy-buffering`。',
        '**AI 服务上 K8s 专属坑点 ②（优雅停机 Graceful Shutdown）**：滚动发版旧 Pod 下线时，设置合理的 `terminationGracePeriodSeconds: 60`，让正在吐字的 SSE 流体面推完再关闭进程，别一刀切断用户体验！'
      ],
      diagramSteps: [
        { label: 'Ingress 入口网关', detail: '关 buffering + 调大 read-timeout 保 SSE', type: 'user' },
        { label: 'Service 负载均衡', detail: '将请求均匀分发到健康 Pod', type: 'tool' },
        { label: 'Deployment (Replicas:3)', detail: '配合 /healthz /readyz 零中断滚动更新', type: 'llm' },
        { label: 'Secret + 优雅停机', detail: '安全注入 Key，发版不硬断正在进行的流', type: 'output' }
      ],
      codeSnippet: {
        filename: 'k8s/deployment.yaml',
        language: 'yaml',
        caption: '读懂这份 25 行 K8s Deployment，你就已经超过 90% 只会写 Demo 的候选人',
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: agent-api
spec:
  replicas: 2
  selector: { matchLabels: { app: agent-api } }
  template:
    metadata: { labels: { app: agent-api } }
    spec:
      terminationGracePeriodSeconds: 60  # 发版优雅等待正在推流的 SSE 完成
      containers:
        - name: agent-api
          image: my-registry/agent-api:v1.0.0
          ports: [{ containerPort: 8000 }]
          envFrom:
            - secretRef: { name: agent-llm-secrets }
          readinessProbe:
            httpGet: { path: /readyz, port: 8000 }
            periodSeconds: 10`
      },
      pitfallWarning: '如果你用 CPU 使用率（默认 HPA）去给 AI Agent 服务做自动扩缩容，往往扩不出来——因为 Agent 是重度 **IO 密集型**（95% 时间在等外部大模型 API 吐流），CPU 才 15% 时并发连接数可能早就满了！应基于**并发请求数 / 队列长度**扩容。'
    },
    tasks: [
      { id: 't1', text: '把 5 个 K8s 核心对象（Pod / Deployment / Service / Secret / Ingress）逐一对应到你熟悉的部署流程中' },
      { id: 't2', text: '牢记 AI Agent 上 K8s 的 3 个特色细节：Ingress 关缓冲调大超时、优雅停机不断流、按并发而非 CPU 扩容' },
      { id: 't3', text: '读通上面那份 25 行 `deployment.yaml`，确认每一行你都能解释清楚它的作用' }
    ],
    acceptanceCriteria: [
      '能清晰说明 Pod、Deployment、Service、Secret、Ingress 的分工',
      '能一针见血指出 AI SSE 服务部署到 K8s 时最容易踩的 3 个坑'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '为什么 AI Agent API 服务在 K8s 中如果只按“CPU 利用率 > 70%”配置自动扩容（HPA），高峰期经常无法及时扩容？',
        options: [
          'K8s 不支持扩容 Python',
          'Agent 服务属于极度 IO 密集型（绝大部分时间在异步等待上游 LLM 流式响应），即使并发连接已打满，CPU 占用率依然很低',
          '大模型占用了全部 CPU',
          '因为用了 SSE'
        ],
        answerIndex: 1,
        explanation: '识别应用是 IO 密集还是 CPU 密集，从而选用正确的扩容指标（如 QPS / 活跃连接数），是非常加分的线上工程直觉。'
      },
      {
        id: 'q2',
        question: '在 K8s 滚动发布新版 Agent 服务时，设置 `terminationGracePeriodSeconds: 60` 的主要作用是？',
        options: [
          '让容器启动慢 60 秒',
          '给旧 Pod 最多 60 秒的宽限期，拒绝新流量但让正在进行的 SSE 长流式对话体面推完后再关闭进程',
          '把 API Key 延长 60 秒',
          '每 60 秒重启一次'
        ],
        answerIndex: 1,
        explanation: '优雅停机保证发版期间正在跟 Agent 聊天的用户不会突然被硬生生掐断回复。'
      }
    ],
    coachPrompt: `我在学习 L78《K8s 核心概念速览》。请帮我解释一下：当运维同事给我发来一条 K8s 线上报错说我的 Agent Pod 处于 \`CrashLoopBackOff\` 或 \`OOMKilled\` 状态，作为应用开发我应该用哪 3 条 \`kubectl\` 命令快速自查日志和原因？`
  },
  {
    id: 79,
    code: 'L79',
    chapter: 16,
    phase: 4,
    langTag: '架构通用',
    title: '线上可观测与故障排查手册：从告警到定位的 5 分钟 SOP',
    tinyProblem: '建立上线后的“值班应急雷达”，梳理 Token 突增、准确率骤降、延迟飙升三大线上事故的快速排查 SOP。',
    estimatedMinutes: 60,
    jdMapping: ['Agent 评测与优化', '线上运维排障'],
    concept: {
      summary:
        '代码上线不是终点，真正考验工程师成色的是**“凌晨线上报警了，你 5 分钟内能不能精准止血”**。AI Agent 线上最常见的三类告警分别是：**费用突增、延迟飙升、客诉/点踩暴涨**。今天为你配齐一份现成的线上排障 SOP。',
      keyPoints: [
        '**核心监控大盘 5 条曲线**：① 实时 QPS 与成功率；② P95 端到端延迟；③ 每小时 Token 费用（设异常突增阈值告警！）；④ 工具报错率与死循环熔断次数；⑤ 用户点踩率 / 人工接管率。',
        '**事故 1：费用突然飙升 5 倍** → 立刻查是否出现**死循环调用**、**缓存前缀失效**（谁改了 System Prompt 开头加了时间戳？）、或**单用户恶意刷接口**。',
        '**事故 2：准确率突然大跌** → 立刻查是不是**上游模型厂商静默更新了版本**（生产环境尽量钉死快照版本号如 `gpt-4o-2024-11-20` 而非漂移的 `latest`！）、还是某业务工具 API 返回结构悄悄变了。',
        '**止血开关（Feature Flags）**：上线前预留降级开关——一键关闭多 Agent 退回稳健单 Agent、一键切换备用模型厂商、一键开启全量人工接管。'
      ],
      diagramSteps: [
        { label: '5 大核心指标告警', detail: '延迟 / 费用 / 工具报错 / 熔断 / 点踩', type: 'guard' },
        { label: '按 Trace 5 分钟定因', detail: '区分模型抖动、工具坏掉还是 Prompt 回归', type: 'tool' },
        { label: '一键开关快速止血', detail: '切备用模型 / 回滚 Prompt 版本 / 降级直通', type: 'llm' },
        { label: 'Bad Case 反哺评测', detail: '把线上事故永久锁进回归集防止二犯', type: 'output' }
      ],
      codeSnippet: {
        filename: 'notes/oncall-runbook.ts',
        language: 'ts',
        caption: '上线必备三大紧急止血开关（无需重发代码秒级生效）',
        code: `export interface EmergencyFeatureFlags {
  activePromptVersion: string;       // 秒级回滚上一版稳定 Prompt
  forceFallbackProvider: boolean;    // 主力模型抽风时一键切备用厂商
  disableMultiAgentCritic: boolean;  // 高峰期延迟飙升时临时降级为轻量单 Agent
  maxDailyCostUsdCircuitBreaker: number; // 日账单触顶自动熔断保护钱包
}`
      },
      pitfallWarning: '生产环境直接填漂移别名（如 `model-latest`）是一大隐雷——厂商半夜静默更新权重可能让你的 Tool Calling 格式一夜飘移；有条件务必锁定具体快照版本，升级前先跑一遍 Golden Dataset！'
    },
    tasks: [
      { id: 't1', text: '把上面的 3 类高频线上事故排查路径与 4 个应急止血开关整理进你的运维 SOP 笔记' },
      { id: 't2', text: '检查你的模型配置，养成记录具体模型版本号与 Prompt 版本号的习惯' },
      { id: 't3', text: '把全课最经典的 5 个踩坑教训贴上清晰标签，准备迎接第 80 课毕业总复盘！' }
    ],
    acceptanceCriteria: [
      '面对费用突增、延迟飙升、效果骤降三大线上事故，都能在 1 分钟内说出排查顺序与止血手段',
      '具备“钉死模型快照版本 + 应急 Feature Flag”的生产级运维意识'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '昨晚没人发过任何代码，但今天早上线上 Agent 的工具调用准确率突然从 93% 跌到了 72%，以下哪两个排查方向最应排在最前面？',
        options: [
          '重装操作系统和更换网线',
          '检查是否使用了厂商漂移模型别名导致静默更新，以及检查下游业务 API 返回字段结构或权限是否发生变更',
          '把前端背景色改浅一点',
          '把 maxSteps 改成 100'
        ],
        answerIndex: 1,
        explanation: '外部依赖静默漂移（模型版本漂移 + 下游接口字段变更）是 AI 系统“没改代码却突然变笨”的两大头号元凶。'
      },
      {
        id: 'q2',
        question: '为什么推荐给生产 Agent 配置一个 `dailyCostCircuitBreaker`（日费用熔断阈值）与实时费用突增告警？',
        options: [
          '为了炫耀预算多',
          '在发生未知死循环 Bug 或遭受刷量攻击时第一时间自动止血，避免睡一觉起来产生天价模型账单',
          '大模型强制要求设置',
          '能让单价打折'
        ],
        answerIndex: 1,
        explanation: '财务熔断机制是所有按 Token 计费的线上 AI 系统最底线的“保险丝”。'
      }
    ],
    coachPrompt: `我在学习 L79《线上可观测与 5 分钟排障 SOP》。请给我模拟一次真实的线上突发告警演练：你发一条模拟告警（比如“过去 15 分钟 P95 延迟从 2.5s 暴涨到 19s，同时 Token 消耗翻了 3 倍，但 QPS 没变”），由我一步步向你提问要 Trace 和指标数据，看我能不能在 3 轮内锁定真凶！`
  },
  {
    id: 80,
    code: 'L80',
    chapter: 16,
    phase: 4,
    langTag: '架构通用',
    title: '毕业总复盘：从 JS 前端到生产级 AI Agent 工程师的完整蜕变',
    tinyProblem: '回看腾讯 AI Agent JD 的每一行要求，逐项核验你的 80 课实战地图、导出个人《Agent 踩坑手册》并规划下一步精进方向。',
    estimatedMinutes: 90,
    jdMapping: ['全栈 AI Agent 工程能力完整闭环'],
    concept: {
      summary:
        '恭喜你走完了全部 **16 章 · 80 节微课**！回头再看最初让你驻足的那张腾讯 AI Agent 开发工程师 JD 截图：从 ReAct / Plan-and-Execute / Reflexion / ToT 核心范式，到 Tool Use / Zod / MCP 生态，到 LangGraph / 多 Agent 架构 / 冲突解决，再到 Golden Dataset 四维评测、前端 SSE/生成式 UI/HITL，最后到 Python/FastAPI/Docker/K8s——**每一行要求都不再是陌生焦虑的术语，而是你亲手拆过、练过、踩过坑的真实工程能力！**',
      keyPoints: [
        '**你的独特复合壁垒**：你既有原生 **JS/TS 前端交互王牌**（流式状态机、生成式 UI、人机协同审批），又具备**端到端 Agent 架构与评测能力**，还能读懂并驾驭 **Python/FastAPI/多 Agent** 生态——这是未来 5 年极度稀缺的 AI 全栈工程画像。',
        '**带走三样最值钱的资产**：① 一套随时可复用的迷你电商 Agent 全栈代码脚手架；② 一份有真实数据的评测优化对比报告；③ 导出保存你 80 课亲手写下的《个人 Agent 踩坑手册》。',
        '**毕业后的下一步方向（按兴趣任选）**：把这套体系立刻用到你日常工作流或做一个解决真实痛点的独立产品；持续关注前沿演进（如更强的长程记忆、Computer Use、RL for Agent），但永远牢记核心不变的工程铁律：**可控状态 + 强类型边界 + 数据评测驱动**！'
      ],
      diagramSteps: [
        { label: 'Phase 1 · 零框架内核', detail: 'ReAct / ToolRegistry / 故障自愈 / 压缩', type: 'tool' },
        { label: 'Phase 2 · 协议与范式', detail: 'MCP / 多范式路由 / LangGraph / 三层记忆', type: 'llm' },
        { label: 'Phase 3 · 评测与前端', detail: 'Golden Set / A/B 提效 / SSE / HITL', type: 'guard' },
        { label: 'Phase 4 · 生产与多 Agent', detail: 'FastAPI / 风控仲裁 / Docker / K8s', type: 'output' }
      ],
      codeSnippet: {
        filename: 'graduation/jd-mastery-map.ts',
        language: 'ts',
        caption: '对照最初的 JD，你的 8 大核心能力已全部点亮',
        code: `export const MASTERED_PILLARS = [
  '1. 核心系统：规划(Planning) / 工具(Tool Use) / 记忆(Memory) / 反思(Reflection)',
  '2. 核心范式：Workflow / ReAct / Plan-and-Execute / Reflexion / Best-of-N 精准选型',
  '3. 工具生态：Zod/Pydantic 强校验、依赖守卫、幂等护栏、故障自愈与 MCP 协议',
  '4. 主流框架：纯手写 vs LangGraph vs AutoGen/CrewAI vs Dify/Coze 清晰边界',
  '5. 评测体系：Golden Dataset + 确定性断言 + 二值 Judge + 四维指标 A/B 迭代',
  '6. 前端王牌：结构化 SSE 状态机 + 生成式 UI + 参数可编辑 HITL 审批闭环',
  '7. 多 Agent：Supervisor 调度 + 上下文隔离 + 强类型通信 + 有限协商与人工仲裁',
  '8. 工程落地：FastAPI 异步服务 + Redis/PG 持久化 + 限流降级 + Docker/K8s 部署'
];`
      },
      pitfallWarning: '学完 80 课最大的敌人是“束之高阁”——趁热打铁，立刻用这套方法论在你的工作或生活里选 1 个真实重复痛点，亲手做一个每天自己都在用的真 Agent！'
    },
    tasks: [
      { id: 't1', text: '打开本网站「个人 Agent 踩坑手册」，点击「一键导出 Markdown」，把你 80 课积累的完整笔记永久存档' },
      { id: 't2', text: '把本地 `ai-agent-practice` 中的核心实战模块（ReAct+HITL / 上下文治理 / 评测 A/B / 多 Agent）完整复盘并整理成 README 架构图' },
      { id: 't3', text: '在今天的最终复盘框里，写下你准备用这套能力亲手打造的第一个真实项目想法！' }
    ],
    acceptanceCriteria: [
      '完整走完 4 大阶段核心知识闭环并导出个人《Agent 踩坑手册》',
      '确立了毕业后第一个真实落地的小项目目标'
    ],
    quizzes: [
      {
        id: 'q1',
        question: '如果用一句话浓缩这 80 课最核心的“生产级 AI Agent 工程第一性原理”，以下哪一句最贴切？',
        options: [
          '永远追逐最新最复杂的框架和最长的提示词',
          '把不确定性留给模型处理复杂意图，把安全/流程红线焊死在确定性代码里，并始终用可复现的评测数据驱动迭代',
          '只要换成最贵的旗舰大模型，所有工程问题都会自动消失',
          '能用 10 个多 Agent 解决的绝不用 1 个'
        ],
        answerIndex: 1,
        explanation: '确定性工程护栏 + 概率性智能推理 + 数据驱动评测，是不管底层模型如何换代都永恒有效的第一性原理！'
      },
      {
        id: 'q2',
        question: '回顾全课程，在 Coding Agent（AGY / Claude Code / Codex）如此强大的时代，你作为工程师最核心、最不可替代的成长是什么？',
        options: [
          '背出了更多冷门语法细节',
          '建立了完整的 Agent 系统架构观、排障直觉、成本/延迟敏感度与评测把关能力，能驾驭 AI 端到端交付真正稳定可靠的产品',
          '手敲代码的速度变快了 10%',
          '认识了 20 个框架图标'
        ],
        answerIndex: 1,
        explanation: '恭喜你完成蜕变！工具与框架每年都在变，但你已经把最底层的架构思维与工程把控力真正装进了自己脑子里。'
      }
    ],
    coachPrompt: `我完成了全部 16 章 80 节 AI Agent 实战微课！现在我想把学到的能力落地到一个解决我真实痛点的个人/工作项目里。请你用 3 个问题帮我收束想法，帮我规划出一个 2 周就能做出 MVP 上线的个人实战项目蓝图！`
  }
];
