# 婚礼请帖网站 · 开发约定

新人选模板 → 填信息、传照片音乐 → 生成 `域名/slug` 专属链接，宾客在微信里打开。

## 技术栈（不要换）
- SvelteKit 2 + **Svelte 5，只用 runes** + TypeScript
- SQLite（better-sqlite3，WAL）+ Drizzle ORM
- 图片/音频：腾讯云 COS + CDN（浏览器直传，文件不经过服务器）
- 部署：adapter-node + pm2 + Caddy（反代 + HTTPS），2 核 2G。**不在服务器上 build**，在本地或 GitHub Actions 构建后上传 `build/`

## Svelte 5 语法规则（强制）
`svelte.config.js` 里开了 `compilerOptions.runes = true`，写旧语法会直接编译失败。
- ✅ `let { a, b = 1 }: Props = $props()`、`$state`、`$derived` / `$derived.by`、`$effect`
- ✅ 事件用属性：`onclick={...}`、`onsubmit={...}`
- ✅ 插槽用 `{#snippet}` / `{@render}`，子内容用 `children` prop
- ✅ 动态 class 用 `class={['a', cond && 'b']}`
- ❌ 禁止：`export let`、`$:`、`on:click`、`<slot>`、`createEventDispatcher`、`$app/stores`（用 `$app/state`）

## 目录
```
src/lib/templates/      每个模板 = 一个 Svelte 组件，代表整张请帖页面
  types.ts              InvitationData：所有模板共用的数据结构（= invitations.data）
  format.ts             日期文案、高德导航链接、占位色
  registry.ts           模板清单：id / 名称 / 组件 / 用到的字段 / 照片数量
  rules.ts              每个模板支持的发帖视角（audiences）和必填字段 + 发布前校验 validateInvitation()
  Polaroid.svelte  Envelope.svelte  GardenLight.svelte
  CoupleClassic.svelte  ParentsClassic.svelte   中式红新人版 / 父母版（迁移自 ../min-shining-star）
  icons.ts              模板共用的线性图标
src/lib/server/db/      schema.ts（三张表）、client.ts（建连接+pragma）、index.ts（应用内单例）
src/lib/server/slug.ts  slug 格式和保留词
src/routes/[slug]/      请帖页（SSR，csr=false）
src/routes/api/rsvp/    出席回执
static/js/              请帖页用的原生 JS（invite.js 公共 + 每个模板一个开屏脚本）
drizzle/                迁移 SQL（drizzle-kit 生成，要提交到 git）
scripts/                migrate.js（纯 JS，服务器可直接跑）、seed.ts（本地测试数据）
```

## 模板约定
- 模板 props 统一为 `TemplateProps`：`{ data: InvitationData; invitationId?: string; preview?: boolean }`。
  组件里先 `normalize(data)` 补默认值。所有文字、照片、日期都来自 data，不许写死。
- `preview = true`（编辑器实时预览）时：不渲染开屏和音乐按钮、不加载 static JS、内容直接可见。
- 模板根元素是 `<div class="root">`，原稿里 `:root` / `body` 上的样式放到 `.root` 上，避免在编辑器里污染页面。
- **JS 运行时才加上的 class**（`in`、`go`、`open`、`shown`、`lock`、`on`、`has`…）在 CSS 里必须写 `:global(...)`，
  例如 `.rv:global(.in)`、`#cv:global(.go) .bk`、`:global(body.shown) .mb:global(.has)`，否则 Svelte 会把选择器当成没用到而删掉。
  JS 动态创建的元素（如花瓣 `.pt`）样式和 keyframes 都要全局：`:global(.pt)`、`@keyframes -global-xxx`。
- 照片用 `<img loading="lazy">`（首屏图 eager），空 URL 显示占位渐变 + "PHOTO"。
- 新增模板：写组件 → 在 `rules.ts` 写视角和必填字段 → 在 `registry.ts` 登记 → 需要 JS 的话在 `static/js/<id>.js` 写开屏脚本 → `scripts/seed.ts` 的模板列表加上 id。
- 新增数据字段：在 `types.ts` 里加成可选字段，并在 `normalize()` 给默认值，不需要数据库迁移。

## 请帖页 `/[slug]`
- `csr = false`：输出纯 HTML + CSS，不带 Svelte 运行时。交互只能靠 `static/js/` 里的原生 JS。
- 只返回 `status = 'published'` 的请帖；成功时响应头 `Cache-Control: public, max-age=0, s-maxage=604800`（CDN 缓存 7 天）。
  404 不设缓存头。内容修改/发布后要调腾讯云 CDN 刷新接口刷新该 URL。
- `static/js/invite.js` 通过 data 属性工作，不认识具体模板：
  - `[data-cover]` 有开屏时锁滚动；开屏脚本点击时调 `Invite.tap()`（播音乐，必须在点击回调里同步调用），动画结束调 `Invite.show()`
  - `#mb[data-src]` 音乐按钮；`.rv` 滚动出现
  - `[data-countdown=ISO]` 内的 `[data-cd=d|h|m|s]`、`[data-cd-text]`、`[data-cd-cells]`
  - `[data-copy=文本]` 复制；`[data-pick=字段名]` 单选按钮组
  - `form[data-rsvp]`：`data-ok`（成功提示元素 id）、`data-ok-yes` / `data-ok-no`（`{name}` 占位）、`data-stamp-delay`
  - `[data-carousel]` 相册轮播：`[data-track]`（scroll-snap 容器）、`[data-prev]` / `[data-next]`、`[data-dot]`、`[data-index]`、`[data-toggle]`、`data-autoplay=毫秒`
  - `[data-amap=Key]` 高德内嵌地图：`data-amap-sec`、`data-keyword`、`data-city`，Key 来自 `PUBLIC_AMAP_KEY`（见 docs/ENV.md）
- 改了 static/js 后注意 CDN 缓存（以后给文件名加版本号或 `?v=`）。

## 数据库
- 表：`users`、`invitations`（id, userId, slug, templateId, data JSON, status draft/published, paidAt, createdAt, updatedAt）、`rsvps`（invitationId, name, attending, guests, message, createdAt）
- id 用 `crypto.randomUUID()`；时间存 Unix 秒。
- 连接时开 `journal_mode=WAL`、`synchronous=NORMAL`、`foreign_keys=ON`、`busy_timeout=5000`（见 `client.ts`）。
- 改表流程：改 `schema.ts` → `npm run db:generate` → 检查 `drizzle/` 里新 SQL → `npm run db:migrate`。不要用 `drizzle-kit push`。

## slug
小写字母/数字/`-`，2–40 位。保留词见 `src/lib/server/slug.ts`（editor、api、admin、login 等），新增顶级路由时要同步加进去。

## CDN 规则
`/editor*`、`/api*`、`/admin*`、`/login*` 不缓存；其余（请帖页、`/js`、`/_app`）缓存。

## 部署备忘
- adapter-node 在 Caddy 后面：设置 `ORIGIN=https://你的域名`（否则表单 POST 会被 CSRF 检查拒绝），`DATABASE_URL` 指向数据目录；再设 `ADDRESS_HEADER=X-Forwarded-For`、`XFF_DEPTH=1`，否则回执限流拿到的 IP 全是 127.0.0.1。
- 回执限流计数在进程内存里，所以 pm2 只能跑**单实例**（fork 模式），不要开 cluster。
- 服务器上只需 `npm ci --omit=dev` + `node scripts/migrate.js` + `pm2 start build/index.js`。

## 还没做（以后再做）
登录、支付、微信分享卡片、编辑器 `/editor/[id]`、上传 `/api/upload-url`、发布与 CDN 刷新、后台 `/admin/[id]`。
字体目前从 Google Fonts 加载，国内/微信里可能很慢或加载不了，上线前改成自托管或国内镜像。
