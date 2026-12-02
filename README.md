# AgentCraft Academy · AI Agent 16 章实战学习工作台

专为 JS/TS 前端开发者设计的 **AI Agent 工程化微课三步走学习工作台**。

## 核心特点

- **16 章 · 80 节工程微课（`L01 ~ L80`）**：前 12 章（60 课）纯 JS/TS 吃透 ReAct、Tool Use、Zod 自愈、MCP、LangGraph、评测体系与前端流式/HITL；后 4 章（20 课）按 JS 概念映射速通 Python / FastAPI / 多 Agent 协作与 Docker/K8s 部署。
- **单课三步走闭环（跨设备步骤记忆）**：
  1. **原理讲解与动手编码**：通俗原理解析 + 执行链路 + 参考代码 + `ai-agent-practice` 本地实操指引，二次确认完成本地敲码后进入下一步；
  2. **趁热打铁刷题**：提交批阅即时出分与详细答案解析，支持重新刷题巩固，批阅后解锁第 3 步；
  3. **Coding Agent 陪练与笔记**：自动注入当前章节、课号、练习文件路径与刷题错题诊断的动态 Prompt（适配 AGY / Claude Code / Codex），内置自动保存笔记本、一键按章汇总 Markdown 与无校验完成标记；进入第 3 步后重开默认停留第 3 步方便随时复盘。
- **个人《Agent 踩坑手册》**：笔记自动落盘到本地 `data/notes.json`，支持全文检索、标签筛选、一键复制汇总与按章导出 Markdown。
- **登录鉴权 & 护眼双主题**：HMAC-SHA256 签名 `HttpOnly` Cookie 保护接口，支持浅色 / 暗黑双主题。

## 快速启动

```bash
npm install
npm run dev
```

启动后访问：**http://localhost:5173**（Node 后端默认运行在 `http://localhost:3456`）。

生产单端口运行：

```bash
npm run build
npm start
# 访问 http://localhost:3456
```

## 校验与测试

```bash
npm run typecheck
npm test
npm run build
```
