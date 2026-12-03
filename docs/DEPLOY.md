# 部署手册

> 给人看，也给后续的 AI 看。改部署方式时请同步更新这份文档。
> 一句话：**本机构建 → `scripts/deploy.sh` 上传到腾讯云服务器 → 官方 Node 镜像容器挂载 build 运行 → 服务器上已有的 Nginx 做 HTTPS 反代。**

## 1. 现状（2026-12-03 上线）

| 项 | 值 |
| --- | --- |
| 服务器 | 腾讯云轻量，Ubuntu 26.04 x86_64，2 核 / 1.9G 内存 / 50G 盘 |
| 登录 | `ssh ubuntu@124.222.10.61`（本机 Mac 用 SSH 密钥登录；`ubuntu` 有免密 sudo，但不在 docker 组，docker 命令都要 `sudo`） |
| 域名 | `minvitation.site`（主域名，已备案）、`minviation.cloud`（同样指向新站） |
| 运行方式 | Docker 容器 `wedding-invite-app-1`，镜像 `mirror.ccs.tencentyun.com/library/node:22-bookworm-slim`，监听 `127.0.0.1:3000` |
| 反代 | Nginx 1.28：`/etc/nginx/sites-enabled/wedding-invite` → `127.0.0.1:3000`，HTTP/2 + gzip，**不做页面缓存** |
| 证书 | 腾讯云免费证书，`/etc/nginx/ssl/<域名>/`，约 2027-02-16 到期，到期前续签替换文件后 `reload` |
| 数据库 | `/var/lib/wedding-invite/app.db`（SQLite，容器里是 `/data/app.db`） |
| 旧站 | 以前的 Astro 版本。2026-12-03 已彻底删除：容器、镜像、`/srv/shining-star`、`/var/lib/invitation`、Nginx 配置和页面缓存都已清掉。删除前的数据和配置打包在 jack Mac 上的 `data/backups/shining-star-final-20261203.tar.gz`（已 gitignore） |

## 2. 日常发布

在本机项目根目录：

```bash
scripts/deploy.sh            # 发布（约 1 分钟）
scripts/deploy.sh rollback   # 代码切回上一个版本（数据库不回滚）
scripts/deploy.sh setup      # 只在全新服务器上跑一次
```

`scripts/deploy.sh` 做的事，按顺序：

1. `npm run check`（必须 0 错误）和 `npm run build`。有未提交改动时会提醒，但照样部署。
2. 打包 `build/ package.json package-lock.json drizzle/ scripts/migrate.js`，上传到 `/srv/wedding-invite/releases/<时间>/`。
3. 覆盖上传 `deploy/compose.yaml` 到 `/srv/wedding-invite/compose.yaml`。
4. 用一次性容器在版本目录里 `npm ci --omit=dev`（npmmirror 源）。
5. 用 `sqlite3 .backup` 备份数据库到 `/var/lib/wedding-invite/backups/app-<时间>.db`（保留最近 10 份）。
6. 用一次性容器跑 `node scripts/migrate.js` 做数据库迁移。
7. `current` 符号链接切到新版本，`docker compose up -d --force-recreate` 重建容器。
8. 30 秒内轮询 `http://127.0.0.1:3000/`，起来了才算成功；最后只保留最近 5 个版本目录。

发布后要做的：改了请帖页 HTML 或交互脚本，且以后接了 CDN 时，刷新对应页面的 CDN 缓存（`/_app/immutable/` 带 hash，不用刷）。

## 3. 服务器上的文件

| 位置 | 内容 | 仓库里的来源 |
| --- | --- | --- |
| `/srv/wedding-invite/compose.yaml` | 容器定义 | `deploy/compose.yaml` |
| `/srv/wedding-invite/.env` | 生产环境变量，权限 600 | 模板 `deploy/env.production.example`；`setup` 时用本机 `.env` 生成 |
| `/srv/wedding-invite/releases/<时间>/` | 一个版本 | `deploy.sh` 上传 |
| `/srv/wedding-invite/current` | → 当前版本，只读挂到容器 `/app` | `deploy.sh` 切换 |
| `/var/lib/wedding-invite/app.db` | 数据库 | 首次是手动上传的（见第 5 节） |
| `/var/lib/wedding-invite/backups/` | 每次迁移前的备份 | `deploy.sh` |
| `/etc/nginx/sites-available/wedding-invite` | 站点配置（已链到 sites-enabled） | `deploy/nginx/wedding-invite.conf` |
| `/etc/nginx/snippets/wedding-invite-proxy.conf` | 两个域名共用的 TLS / gzip / 反代设置 | `deploy/nginx/wedding-invite-proxy.conf` |

Nginx 配置**不会**被 `deploy.sh` 自动更新。改了 `deploy/nginx/` 下的文件后手动同步：

```bash
cat deploy/nginx/wedding-invite-proxy.conf | ssh ubuntu@124.222.10.61 'sudo tee /etc/nginx/snippets/wedding-invite-proxy.conf >/dev/null'
cat deploy/nginx/wedding-invite.conf      | ssh ubuntu@124.222.10.61 'sudo tee /etc/nginx/sites-available/wedding-invite >/dev/null'
ssh ubuntu@124.222.10.61 'sudo nginx -t && sudo systemctl reload nginx'
```

## 4. 环境变量

- 写在 `deploy/compose.yaml` 里（所有环境一样，不用改）：`NODE_ENV`、`HOST`、`PORT=3000`、`DATABASE_URL=/data/app.db`、`ORIGIN=https://minvitation.site`、`ADDRESS_HEADER=X-Real-IP`。
- 写在服务器 `.env` 里（含密钥，不进 git）：`PUBLIC_SITE_URL`、`PUBLIC_MEDIA_BASE_URL`、`PUBLIC_ICP_NUMBER`、`PUBLIC_AMAP_KEY`、`PUBLIC_AMAP_SECURITY_CODE`、`COS_SECRET_ID`、`COS_SECRET_KEY`、`COS_BUCKET`、`COS_REGION`。各变量含义见 `docs/ENV.md`。
- 项目里的环境变量都用 `$env/dynamic/*`，**运行时读取**：改 `.env` 后不用重新构建，只要 `sudo docker compose -f /srv/wedding-invite/compose.yaml up -d --force-recreate`。
- 改服务器 `.env`：`ssh` 上去用编辑器改，或 `sudo nano /srv/wedding-invite/.env`。不要把密钥贴进聊天、文档或 AI 的记忆里。
- 以后在 Nginx 前面加了 CDN：客户端 IP 要从 CDN 带来的头里取，改成 `ADDRESS_HEADER=X-Forwarded-For` + `XFF_DEPTH=2`（或按 CDN 文档取真实 IP 的头），否则回执限流会把所有人当成同一个 IP。

## 5. 数据库

- **线上数据库是正式数据**，不会和本机 `data/app.db` 自动同步。宾客回执只写在线上。本机改了请帖，线上不会跟着变。
- 首次上线（2026-12-03）的线上库是本机 `data/app.db` 的一次性副本，复制前删掉了 `demo-*` 测试请帖和一条测试回执。所以线上访问 demo 页是 404，这是正常的。
- 表结构变更：本地改 `schema.ts` → `npm run db:generate` 生成迁移 → 提交 → `scripts/deploy.sh` 会先备份再迁移。迁移必须向后兼容（rollback 只回滚代码，不回滚数据库）。
- 往线上加一份新请帖（目前还没有编辑器）：在本机用 `npm run db:import` 导入并检查好，再单独把那一行写进线上库。**不要**把整个本地库覆盖到线上，会丢回执。
- 拉一份线上库到本机看：
  ```bash
  ssh ubuntu@124.222.10.61 'sqlite3 /var/lib/wedding-invite/app.db ".backup /tmp/app-prod.db"' && scp ubuntu@124.222.10.61:/tmp/app-prod.db data/app-prod.db
  ```
- 从备份恢复：先停容器，再用备份文件覆盖 `app.db`（同时删掉 `app.db-wal`、`app.db-shm`），再启动。
- **每天自动备份到 COS**（2026-12-03 起）：
  - 服务器 `/etc/cron.d/wedding-invite-backup` 每天北京时间 04:00 在容器里跑 `node scripts/backup-db.js`，日志在 `/var/log/wedding-invite-backup.log`。
  - 脚本做在线备份（不停站）→ 完整性校验 → gzip → 上传到私有桶 `wedding-backup-1496496529`（ap-guangzhou）的 `backups/db/app-<北京时间>.db.gz`；服务器 `/var/lib/wedding-invite/backups/daily-*.db.gz` 也留最近 7 份。
  - 桶的生命周期规则：`backups/db/` 30 天后删除。用的是单独的 CAM 子账号密钥（`BACKUP_COS_SECRET_ID` / `BACKUP_COS_SECRET_KEY`，在服务器 `.env`），只有 `backups/db/*` 的 `PutObject` 权限，不能读也不能删，所以脚本没法列出或清理桶里的旧备份。
  - 手动备份一次：`cd /srv/wedding-invite && sudo docker compose exec -T app node scripts/backup-db.js`。
  - 改了 `.env` 里的备份变量后要重建容器（`sudo docker compose up -d --force-recreate`），`exec` 才能读到新值。
  - 恢复：在 COS 控制台下载 `.db.gz`，`gunzip` 后按下面「从备份恢复」替换。
- **回执查看链接**（每份请帖一个，见 AGENTS.md「回执查看页」）：
  ```bash
  ssh ubuntu@124.222.10.61
  cd /srv/wedding-invite
  sudo docker compose exec -T app node scripts/rsvp-link.js                    # 列出所有请帖、回执数和已有链接
  sudo docker compose exec -T app node scripts/rsvp-link.js <slug>             # 生成（已有就直接打印）
  sudo docker compose exec -T app node scripts/rsvp-link.js <slug> --rotate    # 链接泄露时换新，旧链接立刻失效
  ```
  链接存在线上库里，本地库生成的链接在线上无效。
- 把旧请帖（脚本导入的、种子用户的）转到某个账号名下，账号要先在网站上注册：
  ```bash
  sudo docker compose exec -T app node scripts/assign-owner.js <账号>                    # 列出这个账号名下的请帖
  sudo docker compose exec -T app node scripts/assign-owner.js <账号> <slug> --editable  # 转过去，并生成编辑页地址
  ```

## 6. 排查

```bash
ssh ubuntu@124.222.10.61
cd /srv/wedding-invite
sudo docker compose ps                 # 状态应为 healthy
sudo docker compose logs --tail 100 -f # 应用日志（报错会带 [500]）
curl -I http://127.0.0.1:3000/         # 绕过 Nginx 直接测
readlink current                       # 现在跑的是哪个版本
sudo tail -f /var/log/nginx/access.log /var/log/nginx/error.log
```

- 容器内存上限 384M，正常 25MB 左右；`docker stats --no-stream` 查看。
- 服务器上测 `minviation.cloud` 正常，但本机 Mac 开着代理时访问可能失败（代理问题，不是服务器问题）。
- `/api/rsvp` 收的是表单（`multipart/form-data`），用 JSON 测会返回 500，这不代表接口坏了。

## 7. 首次部署时踩过的坑（换服务器时注意）

- **服务器连不上 Docker Hub**（`registry-1.docker.io` 超时）。镜像要写成 `mirror.ccs.tencentyun.com/library/node:22-bookworm-slim`（腾讯云内网镜像源）。
- **npm 依赖**用 `registry.npmmirror.com`；`better-sqlite3` 是原生模块，slim 镜像里没有编译工具，要让它下载预编译二进制：`npm_config_better_sqlite3_binary_host=https://registry.npmmirror.com/-/binary/better-sqlite3`。
- **macOS 的 tar** 会带上 `com.apple.provenance` 扩展属性，Linux 解压时刷警告；`deploy.sh` 已加 `COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata`。macOS 自带的是 openrsync，不一定支持 `rsync -R`，所以用 tar 管道上传。
- **adapter-node 不读 `.env`**，环境变量由 compose 的 `env_file` 注入。
- **`current` 是符号链接**，Docker 在创建容器时解析它；所以每次切版本都要 `--force-recreate`，只 `restart` 还会跑旧版本。
- **`ORIGIN` 必须设**，否则表单 POST 会被 SvelteKit 的 CSRF 检查拒绝；**`ADDRESS_HEADER` 必须设**，否则回执限流拿到的 IP 全是 Docker 网关。
- **只能跑单实例**：回执限流计数在进程内存里，不要开多个容器或 cluster。
- 容器用 `user: 1000:1000`，和服务器 `ubuntu` 用户同 uid，所以 `/var/lib/wedding-invite` 归 `ubuntu` 所有，备份和 `sqlite3` 都不用 sudo。
- 旧站的 Nginx 配置有 60 秒页面缓存，新站去掉了：改请帖后要马上生效，缓存以后交给 CDN。

## 8. 在新服务器上从零部署

1. 装 Docker、Nginx、`sqlite3`；本机 `ssh-copy-id` 配好密钥；确认登录用户 uid 是 1000（否则改 `compose.yaml` 的 `user` 和 `setup` 里的 `chown`）。
2. 把服务器地址写进环境变量：`export DEPLOY_HOST=ubuntu@新IP`（`deploy.sh` 默认是现在这台）。
3. `scripts/deploy.sh setup`：建目录、拉镜像、用本机 `.env` 生成服务器 `.env`（`PUBLIC_SITE_URL` 固定为正式域名）。
4. 把正式数据库放到 `/var/lib/wedding-invite/app.db`（从旧服务器 `.backup` 出来再传过去；全新站可以跳过，迁移会建空库）。
5. `scripts/deploy.sh`。
6. 上传证书到 `/etc/nginx/ssl/<域名>/`，按第 3 节同步 Nginx 配置，链到 `sites-enabled`，`nginx -t` 后 `reload`。
7. 外网验证：请帖页 200、`http` 跳 `https`、交一份测试回执再删掉。
