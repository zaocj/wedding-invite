# 婚礼请帖网站

开发约定见 [CLAUDE.md](./CLAUDE.md)，环境变量见 [docs/ENV.md](./docs/ENV.md)（先 `cp .env.example .env`），上线计划和实现顺序见 [docs/PLAN.md](./docs/PLAN.md)。

```bash
npm install          # 安装依赖（需要 Node 20.19+ 或 22+）
npm run db:migrate   # 建表（生成 data/app.db）
npm run db:seed      # 写入三份测试请帖
npm run dev          # 打开 http://localhost:5173
```

测试请帖：`/demo-polaroid`、`/demo-envelope`、`/demo-garden-light`

其它命令：`npm run check`（类型 + Svelte 检查）、`npm run build && node build`（生产构建并运行，默认端口 3000）、`npm run db:studio`（可视化看数据库）。
