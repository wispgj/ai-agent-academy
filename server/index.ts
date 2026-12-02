import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiRouter } from './routes/api';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3456);
const HOST = process.env.HOST ?? '0.0.0.0';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', createApiRouter());

  // 生产构建产物静态托管（执行 npm run build && npm start 时直接单端口访问）
  const distDir = path.resolve(__dirname, '../dist/client');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`[AgentCraft Server] running on http://${HOST}:${PORT}`);
  });
}
