# AGENTS.md · 婚礼请帖网站开发约定

> 给所有 AI 编码助手（Claude Code、Codex、Cursor、Copilot 等）和人看的统一说明。CLAUDE.md 只是引用本文件，**改约定只改这里**。

新人选模板 → 填信息、传照片音乐 → 生成 `域名/slug` 专属链接，宾客在微信里打开。

## 技术栈（不要换）
- SvelteKit 2 + **Svelte 5，只用 runes** + TypeScript
- SQLite（better-sqlite3，WAL）+ Drizzle ORM
- 图片/音频：腾讯云 COS + CDN（浏览器直传，文件不经过服务器）
- 部署：adapter-node，腾讯云服务器上用 Docker 官方 Node 镜像挂载 `build/` 运行，前面是 Nginx（HTTPS 反代）。**不在服务器上 build**，本机构建后 `scripts/deploy.sh` 上传。详见 [docs/DEPLOY.md](docs/DEPLOY.md)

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
  registry.ts           模板清单：id / 名称 / 组件 / 用到的字段 / 照片数量 / 模板广场信息（plaza：排序、卡片底色、卖点标签）
  samples.ts            示例请帖数据（模板预览页和 seed.ts 共用）
  rules.ts              每个模板支持的发帖视角（audiences）和必填字段 + 发布前校验 validateInvitation()（不依赖 .svelte，脚本也能用）
  Polaroid.svelte  Envelope.svelte  GardenLight.svelte
  CoupleClassic.svelte  ParentsClassic.svelte   中式红新人版 / 父母版（迁移自 ../min-shining-star）
  Watercolor.svelte  SweetEnvelope.svelte  ForestNatural.svelte   水彩花园 / 信封甜心 / 森系自然（jack 给的静态 HTML 原稿移植；插画在 watercolor-art.ts / sweet-art.ts / forest-art.ts 里服务端生成）
  icons.ts              模板共用的线性图标
  Album.svelte          相册的新样式（时间轴故事 / 卡片堆叠 / 滚动视差 / 瀑布流 / 胶片条），所有模板共用；轮播仍由各模板自己画
src/lib/server/db/      schema.ts（三张表）、client.ts（建连接+pragma）、index.ts（应用内单例）
src/lib/server/slug.ts  slug 格式和保留词
src/lib/server/cos.ts   COS 客户端（cos-nodejs-sdk-v5）+ 预签名上传 presignPut()，只在服务端用
src/routes/api/upload-url/  申请上传地址（要登录，且 editKey 对应的请帖是自己的）
src/routes/admin/            用户管理（只有 users.role = admin）；admin/[key] 是回执查看页
src/routes/login|register|logout/  账号密码登录（src/lib/server/auth.ts，hooks.server.ts 放 locals.user）；/register 只显示微信二维码，自助注册已关闭
src/routes/me/          我的请帖
src/routes/+page.*      首页 = 模板广场（csr=false，筛选用 ?for=couple|parents）
src/routes/templates/[id]/ 模板预览：用 samples.ts 的示例数据渲染整张请帖，不读数据库，回执走演示模式
src/routes/edit/        编辑器：new/ 建草稿，[key]/ 编辑页（左表单右 iframe 预览）+ PUT 自动保存，[key]/frame/ 预览 iframe，[key]/preview/ 完整预览
src/lib/server/drafts.ts 草稿、编辑密钥、访客用户
src/lib/templates/editable.ts 编辑器能改哪些字段、保存时怎么清洗（applyEdits / fitTemplate）
src/lib/editor/        编辑页的上传组件：upload.ts（浏览器压缩 + 直传）、PhotoSlot、GalleryEditor、MusicPicker
src/lib/server/music.ts  公共曲库（数据库 music_library 表）；管理用 scripts/music.js：往 COS music/library/ 传歌后跑 `node scripts/music.js sync` 登记，另有改名 / 排序 / 上下架，改完立即生效不用发布
src/lib/ui/Select.svelte 自绘下拉框（全站不用原生 <select>）
src/routes/[slug]/      请帖页（SSR，csr=false）
src/routes/api/rsvp/    出席回执
src/routes/admin/[key]/ 回执查看页（一份请帖一个链接，只读）；纯函数在 src/lib/rsvp-view.ts
src/lib/scripts/        请帖页用的原生 JS（invite.js 公共 + 每个模板一个开屏脚本，通过 `?url&no-inline` 引入，构建期自动带内容 hash）
drizzle/                迁移 SQL（drizzle-kit 生成，要提交到 git）
scripts/                migrate.js（纯 JS，服务器可直接跑）、seed.ts（本地测试数据）、import-invitation.ts（导入真实请帖 JSON）、fetch-google-fonts.ts（拉取字体切片）；rsvp-link.js（生成 / 重置回执查看链接，纯 JS）；create-user.js（站长建账号 / 重设密码，纯 JS）；均会自动读取 `.env`
src/lib/media.ts        COS 对象键 → 网址（mediaUrl / withMedia / fontCssUrls），依赖 $env，脚本里不能 import
src/lib/site.ts         站点级公开配置（`PUBLIC_SITE_URL` 正式网址、`PUBLIC_ICP_NUMBER` 备案号），依赖 $env，脚本里不能 import
src/lib/ShareHead.svelte 请帖页的标题、描述和分享 meta（og / twitter / canonical / theme-color），所有模板共用，由 routes/[slug] 渲染
```

## 模板约定
- 模板 props 统一为 `TemplateProps`：`{ data: InvitationData; invitationId?: string; preview?: boolean }`。
  组件里先 `normalize(data)` 补默认值。所有文字、照片、日期都来自 data，不许写死。
- `preview = true`（编辑器实时预览）时：不渲染开屏和音乐按钮、不加载交互脚本、内容直接可见。
- 模板根元素是 `<div class="root">`，原稿里 `:root` / `body` 上的样式放到 `.root` 上，避免在编辑器里污染页面。
- **JS 运行时才加上的 class**（`in`、`go`、`open`、`shown`、`lock`、`on`、`has`…）在 CSS 里必须写 `:global(...)`，
  例如 `.rv:global(.in)`、`#cv:global(.go) .bk`、`:global(body.shown) .mb:global(.has)`，否则 Svelte 会把选择器当成没用到而删掉。
  JS 动态创建的元素（如花瓣 `.pt`）样式和 keyframes 都要全局：`:global(.pt)`、`@keyframes -global-xxx`。**引用时不带前缀**：`animation: xxx 1s`（写成 `animation: -global-xxx` 浏览器找不到关键帧，动画不会动）。
  `{@html}` 输出的插画里的 class 也要全局，并加模板前缀（如 `.wc-pp`、`.fn-lf`），否则会被别的模板的同名全局样式影响（打包后所有模板的 CSS 在一起）。
- **电脑端限宽**（jack 2026-12-03）：每个模板末尾有 `@media (min-width: 560px)` 一段，正文和开屏（fixed 的 `[data-cover]`）都收成 480px 一列居中（`left:0;right:0;max-width:480px;margin:0 auto`），`.root` 换稍深的两边底色；不做宽屏专用布局。开屏和正文里按 `vw` 算的尺寸要在这段里换成 480px 时的值。新模板照做。
- 照片用 `<img loading="lazy">`（首屏图 eager），空 URL 显示占位渐变 + "PHOTO"。
- 新增模板：写组件 → 在 `rules.ts` 写视角和必填字段 → 在 `registry.ts` 登记 → 需要 JS 的话在 `src/lib/scripts/<id>.js` 写开屏脚本（顶部加 `// @ts-nocheck`，模板里用 `?url&no-inline` 引入）→ `scripts/seed.ts` 的模板列表加上 id → registry 里填 `plaza` → `npm run dev` 后跑 `node scripts/plaza-covers.mjs <id>` 生成模板广场封面 `static/plaza/<id>.webp` 并提交。
- 新增数据字段：在 `types.ts` 里加成可选字段，并在 `normalize()` 给默认值，不需要数据库迁移。
- 同一个字段在不同模板里叫法不同时（如 `seal` 在信封里是「蜡封上的字」、在水墨东方里是「朱印上的字」；`tagline` 在杂志大片里是「封面大标题」），在 registry 的 `labels` 里写编辑器显示的名字和占位提示，不要新增字段。

## 请帖页 `/[slug]`
- `csr = false`：输出纯 HTML + CSS，不带 Svelte 运行时。交互只能靠 `src/lib/scripts/` 里的原生 JS（用 Vite `?url&no-inline` 引入，生产构建输出到 `/_app/immutable/assets/<name>.<hash>.js`，带 1 年 immutable 缓存头）。
- 只返回 `status = 'published'` 的请帖；成功时响应头 `Cache-Control: public, max-age=0, s-maxage=604800`（CDN 缓存 7 天）。
  404 不设缓存头。内容修改/发布后要调腾讯云 CDN 刷新接口刷新该 URL。
- `src/lib/scripts/invite.js` 通过 data 属性工作，不认识具体模板：
  - `[data-cover]` 有开屏时锁滚动；开屏脚本点击时调 `Invite.tap()`（播音乐，必须在点击回调里同步调用），动画结束调 `Invite.show()`
  - `#mb[data-src]` 音乐按钮；`.rv` 滚动出现
  - `[data-countdown=ISO]` 内的 `[data-cd=d|h|m|s]`、`[data-cd-text]`、`[data-cd-cells]`
  - `[data-copy=文本]` 复制；`[data-pick=字段名]` 单选按钮组
  - `form[data-rsvp]`（表单里 `invitationId` 为空 = 模板预览页的演示模式，不提交，直接显示成功）：`data-ok`（成功提示元素 id）、`data-ok-yes` / `data-ok-no`（`{name}` 占位）、`data-stamp-delay`
  - `[data-carousel]` 相册轮播：`[data-track]`（scroll-snap 容器）、`[data-prev]` / `[data-next]`、`[data-dot]`、`[data-index]`、`[data-toggle]`、`data-autoplay=毫秒`
  - `[data-stack]` 相册卡片堆叠：`[data-deck]`（`touch-action: pan-y`）、`[data-card]`、`[data-st-prev]` / `[data-st-next]`、`[data-index]`、`[data-replay]`、`data-autoplay=毫秒`、`data-loop`
  - `[data-parallax=强度]` 相册滚动视差：每个 `[data-px]` 随滚动在父元素（外框）里错位移动
  - `[data-filmstrip]` 相册胶片条：`[data-fs-strip]`（横向滚动容器）、`[data-clone]`（无缝循环用的第二份）、`data-speed=px/秒`
  - `[data-lightbox]` 灯箱：里面的 `[data-lb=序号]`（`data-lb-cap` 说明）点开全屏大图；灯箱 DOM 和样式由 invite.js 动态创建，返回键先关灯箱
  - `[data-autoscroll=px/s]` 页面自动滚动（由 `data.autoScroll` 控制，默认开启 80px/s，`false` 时关闭；开屏后 1.5s 启动，轻触即停，滚到底部自动停止）
  - `[data-amap=Key]` 高德内嵌地图：`data-amap-sec`、`data-keyword`、`data-city`，Key 来自 `PUBLIC_AMAP_KEY`（见 docs/ENV.md）
- 改了 `src/lib/scripts/` 后重新构建会自动换文件名 hash，部署后刷新对应请帖页 HTML 的 CDN 缓存即可。

## 分享 meta
- 请帖页 `<head>` 里的标题、描述、分享图统一由 `src/lib/ShareHead.svelte` 输出，**模板里不要再写 `<title>` 和 description**。
- 文案来自请帖数据：`shareTitle` / `shareDescription` 有值就用，没有就按 `audience` 自动生成（新人：「我们结婚啦！A与B诚邀您于…莅临…，HH:MM迎宾，HH:MM开席。」；父母版：「谨定于…为儿子A、儿媳B举行婚礼…」）。
- 分享图用 `shareImage`，没有就用 `coverPhoto`，经 `mediaUrl(key, 'share')` 裁成 600×600 JPG。`theme-color` 取 `registry.ts` 里模板的 `themeColor`。
- 没接微信 JS-SDK：微信里转发链接通常只显示标题，这些 meta 主要给 QQ、浏览器和其它 App 用。

## 底部署名（`data.credit`）
- 每个模板页脚、备案号上面有一行推广署名「请帖由 M · 喜帖 制作 · 我也做一份 →」，点了去模板广场 `/`。组件 `src/lib/templates/Credit.svelte`，颜色跟随所在页脚。
- **默认开**；请帖 JSON 写 `"credit": false` 关掉。只能改 JSON / 数据库，编辑器没有开关，`applyEdits()` 也不接受这个字段（新人不能自己关）。
- 新模板：在页脚 `{#if !preview && icp}` 前面放 `<Credit show={data.credit} {preview} />`。编辑器预览里显示但不能点。

## 相册交互（`data.album`）
照片仍放在 `gallery` 数组里（顺序 = 显示顺序，`url` 只存 COS 对象键），交互样式和参数放在同级的 `album` 对象里，全部可选；
**不写 `album` = 各模板原来的轮播（1500ms 自动播放、模板自带上限），已导入的请帖不受影响**。类型和默认值见 `types.ts` 的 `AlbumConfig` / `albumOptions()`，格式校验在 `rules.ts`。
```jsonc
"gallery": [
  { "url": "inv/<请帖id>/photos/k3f9x2.webp", "date": "2019.05.20", "title": "初见", "caption": "图书馆靠窗的位置", "width": 1080, "height": 1440 }
],
"album": {
  "style": "timeline",   // carousel 轮播（默认）| timeline 时间轴故事 | stack 卡片堆叠 | parallax 滚动视差 | masonry 瀑布流 | filmstrip 胶片条
  "max": 12,             // 最多显示几张；默认 = 模板上限。轮播不超过模板上限，其它样式最多 30
  "autoplay": 3000,      // 轮播 / 堆叠：true 默认间隔（轮播 1500、堆叠 3000）、false 关闭、数字 = 毫秒（800–20000）；胶片条 false = 不自动滚动
  "loop": true,          // 堆叠：滑完最后一张后叠回去继续；false 时显示「再看一遍」
  "captions": true,      // 是否显示照片的 date / title / caption
  "parallax": 0.25,      // 视差强度 0–0.6，0 = 关闭
  "columns": 2,          // 瀑布流列数 2 或 3
  "lightbox": true,      // 点照片全屏看大图：瀑布流、胶片条默认开；时间轴、视差默认关；轮播、堆叠不支持
  "speed": 30,           // 胶片条自动滚动速度，px/秒（10–120）
  "hint": true           // 是否显示相册下方的操作提示（看大图 / 滑动胶片 / 翻看下一张），默认 true
}
```
- `date` 是给人看的文字，按原样显示（`2019.05.20`、`2021 年秋` 都行），不做日期解析。
- 模板接入方式：`const album = $derived(albumOptions(data.album, 模板上限))`，照片 `data.gallery.slice(0, album.max)`；
  `album.style === 'carousel'` 时渲染模板自己的轮播（`data-autoplay={album.autoplay}`），否则渲染 `<Album photos options theme label />`。
  `theme` 用 CSS 变量把模板配色传进去：`--al-ink`、`--al-muted`、`--al-accent`、`--al-card`、`--al-card-ink`、`--al-card-accent`、`--al-font`、`--al-gutter`（左右留白）。
- 新增一种样式：`types.ts` 的 `ALBUM_STYLES` 加 id → `Album.svelte` 加分支 → 需要交互的话在 `invite.js` 加 `[data-xxx]` 段落 → 这里和 `rules.ts` 同步。
- 微信手机端：堆叠只接管横向拖动，竖向滑动照常滚动页面；视差只更新屏幕附近的图片、只改 `transform`；`prefers-reduced-motion` 时都关闭动画。

## 数据库
- 表：`users`、`invitations`（id, userId, slug, templateId, data JSON, status draft/published, paidAt, adminKey, createdAt, updatedAt）、`rsvps`（invitationId, name, attending, guests, message, createdAt）
- id 用 `crypto.randomUUID()`；时间存 Unix 秒。
- 连接时开 `journal_mode=WAL`、`synchronous=NORMAL`、`foreign_keys=ON`、`busy_timeout=5000`（见 `client.ts`）。
- 改表流程：改 `schema.ts` → `npm run db:generate` → 检查 `drizzle/` 里新 SQL → `npm run db:migrate`。不要用 `drizzle-kit push`。

## 图片 / 音乐 / 字体存储（腾讯云 COS）
> 实现在 `src/lib/media.ts`：`mediaUrl(key, preset?)`、`withMedia(data)` 和 `fontCssUrls(fonts)`。

- **数据库只存 COS 对象键，不存完整网址**。例：`usersphotos/100003/photos/3f9c…e1.webp`，不要写 `https://image.xxx.com/...`。
  页面渲染时由 `mediaUrl(key, preset?)` 拼上 `PUBLIC_MEDIA_BASE_URL` 和缩图参数（腾讯云数据万象 `?imageMogr2/...`），`preset` 取 `cover` / `gallery` / `avatar`。
  模板里不许手拼网址：组件开头写 `const data = $derived(withMedia(normalize(raw)))`，之后 data 里的媒体字段就是网址；新增媒体字段要同时加进 `withMedia()`。值以 `https://` 开头时当旧数据的完整网址原样返回。
- **照片归账号，不归请帖**（jack 2026-12-03）：照片存在账号的「我的照片」里，请帖 data 只引用对象键，同一张照片可以被多张请帖用。
  音乐仍是一份请帖一个目录，用请帖 id 命名，不用 slug（slug 是链接，新人会改；id 不变）：
  ```
  usersphotos/<uid>/photos/<原图 SHA-256 前 32 位>.webp   账号的照片（数字 uid，不是账号名）
  inv/<请帖id>/music/<随机名>.mp3     新人自己上传的音乐，只给这份请帖用
  inv/<请帖id>/photos/<随机名>.webp   照片归账号之前上传的照片，保留不挪
  music/library/<文件名>.mp3          公共曲库，所有请帖共用，只读
  fonts/<slug>.css + fonts/<slug>/*.woff2  Google Fonts 按 unicode-range 切片托管，只读
  assets/flowers/<名字>.webp          模板装饰图（透明底鲜花等），所有请帖共用，只读，站长上传
  ```
- **模板装饰图放 COS `assets/`**，不放 static/：模板里用 `decorUrl('flowers/rose-red.webp')` 拿网址（`src/lib/media.ts`）。
  现有鲜花是 Redouté《玫瑰图谱》（1817–1824，公有领域 / CC0）抠的透明 webp，源图和清单见 docs/DECOR.md。新加的图同样要确认可商用。
- **新人上传的歌不进 `music/library/`**：曲库只由管理员维护，`/api/upload-url` 只会签 `inv/<请帖id>/` 下的对象键，浏览器没法写 `music/library/`。
  原因：曲库是给所有新人选的公开列表，不能混进别人的私人歌曲；用户能写曲库就能覆盖、删除公共的歌；版权和内容不受控。
  觉得某首用户上传的歌好，由管理员复制一份到 `music/library/`。
  曲库清单在数据库 `music_library` 表（歌名、署名、排序、上下架），不在代码里；线上在 /srv/wedding-invite 里 `sudo docker compose exec -T app node scripts/music.js sync`。
- **「我的照片」**（表 `user_photos`，逻辑在 `src/lib/server/photos.ts`，接口 `src/routes/api/photos/`，页面 `/me/photos`）：
  - 秒传：浏览器先算**原图**（压缩前）的 SHA-256 问 `POST /api/photos/upload { hash }`，这个账号传过就直接用原来那张，不压缩不上传；没传过再压缩、签名、PUT、`POST /api/photos` 登记（服务端 HEAD 确认文件真的在）。指纹按原图算，因为压缩后的 webp 不同手机算出来可能不一样。
  - 只在同一个账号里去重，不同账号同一张图各存各的（别人探测不到你传过什么）。
  - 编辑器里每个照片位都有「从我的照片选」（`src/lib/editor/PhotoPicker.svelte`，单选 / 多选），保存时照片字段接受这个账号照片库里的任何键。
  - 删请帖不删照片。在「我的照片」里删：有请帖在用先提示（409），确认后只从库里去掉、文件保留，请帖照常显示；没有请帖在用的新照片连 COS 文件一起删。
  - 老请帖的照片由迁移 0006 登记进主人的照片库（只加记录，文件不动，hash 为空，所以秒传认不出它们，但能直接选）。`scripts/assign-owner.js` 转请帖时，照片也登记给新主人。
  - 照片一律压成长边 1600（头像也是，显示时由数据万象缩到 400）。
- **音乐文件名用随机名**（如 `crypto.randomUUID()` 截短），不用原文件名：同名不覆盖、别人猜不到地址。
- **相册顺序存在数据库**（`gallery` 数组的顺序），不靠文件名排序；照片同时存 `width` / `height`，页面提前占位。
- 浏览器上传用**预签名 URL + 原生 `fetch` PUT**，前端不装 COS SDK：音乐先 POST `/api/upload-url`（`{ editKey, kind: 'music', contentType, size }`，要登录且是自己的请帖），照片走上面「我的照片」的流程；
  服务端校验类型/大小、生成对象键，用 `src/lib/server/cos.ts` 的 `presignPut()` 签一个 10 分钟有效、只能写这一个键的地址（Content-Type 和 Content-Length 都签进去）；
  浏览器 `fetch(url, { method: 'PUT', headers, body: file })` 成功后，把返回的 `key` 写进请帖 data。存储桶要配 CORS 允许本站域名 PUT。
  永久 SecretId/SecretKey 只放服务器 `.env`（`$env/dynamic/private`），COS SDK 只能在 `src/lib/server/` 里用，不能进代码、文档或前端。
- **前端上传统一这样写**（不要在前端装 `cos-js-sdk-v5`，也不要把文件 POST 到本站服务器中转）。照片直接用 `upload.ts` 的 `uploadPhoto(file)`，下面是音乐的写法：
  ```ts
  // 1. 向本站申请上传地址
  const r = await fetch('/api/upload-url', {
  	method: 'POST',
  	headers: { 'content-type': 'application/json' },
  	body: JSON.stringify({ editKey, kind: 'music', contentType: file.type, size: file.size })
  });
  if (!r.ok) throw new Error((await r.json()).message); // 400 类型不对 / 404 编辑链接无效 / 413 太大 / 429 太频繁
  const { key, url, headers } = await r.json();
  // 2. 浏览器直接 PUT 到 COS；headers 原样带上，body 必须就是申请时那个 file（大小变了签名就失效，返回 403）
  const put = await fetch(url, { method: 'PUT', headers, body: file });
  if (!put.ok) throw new Error('上传失败');
  // 3. 把 key（对象键，不是 url）存进请帖 data，例如 data.music = key
  ```
  - 照片先在前端压缩/转 webp 再上传，`size` 和 `contentType` 用压缩后的 Blob 的值；允许的类型和大小上限见 `src/lib/server/photos.ts`（照片）和 `src/routes/api/upload-url/+server.ts` 的 `KINDS`（音乐）。
  - 编辑器里已经封装好：`src/lib/editor/upload.ts` 的 `uploadPhoto()`（秒传 + 压缩 + 上传 + 登记）、`compressImage()`（长边 1600，转 webp，老 Safari 退回 jpeg）和 `upload()`（音乐，XHR 带进度），新代码直接用。
  - COS 返回 403 AccessDenied（不是 SignatureDoesNotMatch）= 这把密钥的 CAM 策略没有这个目录的 PutObject 权限（照片要 `usersphotos/*` 的 PutObject + DeleteObject，音乐要 `inv/*` 的 PutObject），去访问管理里给子账号加。
  - 签名 10 分钟有效，每个文件单独申请一次，不要复用 `url`。要显示进度就把第 2 步换成 `XMLHttpRequest`（`upload.onprogress`），请求方法和请求头不变。
- 旧项目（min-shining-star）留下的 `myphotos/`、`usersphotos/<slug>/`、`auido/`（拼写就是这样）原样保留不挪，导入旧数据时直接引用这些对象键（`usersphotos/<slug>/` 和新的 `usersphotos/<数字 uid>/` 不会撞：slug 是字母数字混合）。
- 环境变量见 `docs/ENV.md`。

## 回执查看页 `/admin/<adminKey>`
- **一份请帖一个链接，只显示这一份的回执，不同请帖（新人版 / 男方父母版 / 女方父母版）不合并。**
- 密钥存 `invitations.admin_key`（32 位随机串，唯一）。不用登录，有链接就能看，所以链接只发给新人和对应的父母。
- 生成 / 查看 / 重置：`npm run rsvp:link`（列出全部）、`npm run rsvp:link -- <slug>`（没有就生成）、`npm run rsvp:link -- <slug> --rotate`（换新，旧链接立刻失效）。线上见 docs/DEPLOY.md。
- 页面：预计到场人数（出席回执的人数之和）、按每桌 10 人估桌数、出席 / 不出席 / 回复份数；名单可搜索、按出席 / 不出席 / 有留言筛选，相似名字（如「张三」和「张三一家」）标「可能重复」；祝福标签页；「复制表格」（制表符分隔，粘贴到 Excel 自动分列，微信里也能用）和「下载 CSV」（微信内置浏览器不能下载，会提示）。
- 响应头 `Cache-Control: private, no-store`、`X-Robots-Tag: noindex`、`Referrer-Policy: same-origin`（不能用 no-referrer：整页带这个响应头后，站内客户端跳转到别的页面再提交表单，Origin 会变成 null，被 SvelteKit 当成跨站提交拦掉）。CDN 不能缓存 `/admin*`。
- 只读：删回执、改回执直接改数据库。

## 编辑器 `/edit/<editKey>`
- **不用浏览器原生 `<select>`**（jack 2026-12-03 定的，以后所有下拉框都一样）：用 `$lib/ui/Select.svelte`（`options` / `value` / `onchange` / `label`，顶栏用 `size="compact"`）。它需要 JS，所以只能用在 CSR 页面；请帖页（csr=false）里的回执人数下拉框要换的话得在 invite.js 里另做。
- **要登录，只能编辑自己的请帖**：模板广场「用这套做请帖」表单 POST `/edit/new`（默认 action，每个账号 1 小时 30 份）→ 建一份 `status = 'draft'` 的草稿，`userId` = 当前用户 → 303 跳到 `/edit/<editKey>`。没登录先去 `/login?next=/edit/new?t=<模板>`，登录后在 `/edit/new?t=` 页面点一下确认再建（GET 不建草稿）。
- 编辑页、预览、iframe、自动保存、上传地址都走 `drafts.ts` 的 `draftForPage()` / `draftForApi()`：没登录 → 页面跳登录 / 接口 401；别人的请帖 → 403；登录功能上线前建的访客草稿（`GUEST_USER_ID`）→ 第一个用编辑链接打开的登录用户自动认领。
- 新草稿 = `samples.ts` 的示例数据，名字、时间、地点等个人信息清空（`blankDraft()`）。
- 编辑页左边按 registry 的 `fields` 显示表单，右边 iframe 加载 `/edit/<key>/frame`（模板 `preview` 模式），编辑页每次改动用 `postMessage({ type: 'draft', templateId, draft })` 推过去。**用 iframe 是因为模板里大量用 vw / vh，直接嵌在编辑页里尺寸会错。**
- 自动保存：停止输入 1.5 秒后 `PUT /edit/<key>`（`{ templateId, data }`），服务端用 `applyEdits()` 清洗：只认 `TEXT_FIELDS` 和 letter / announcement / schedule / hosts / rsvp / autoScroll / audience / album（`sanitizeAlbum()`，不合法的参数去掉 = 用默认值），照片（coverPhoto / endPhoto / groomAvatar / brideAvatar / gallery）**只接受：空、请帖主人「我的照片」里的键、本请帖目录下以前上传的键、数据库里原有的值**；音乐（music）只接受空、本请帖目录下 upload-url 格式的键（`inv/<id>/music/<12 位十六进制>.<扩展名>`）、原有的值、曲库里的 key；外部网址、别人的文件丢掉。不检查必填，必填到发布时用 `validateInvitation()` 查。
- 编辑页「相册展示」分组改的是 `data.album`（6 种样式和各自参数，表单显示值来自 `albumOptions()`）。实时预览不跑 invite.js，相册是静止的，交互要看完整预览。
- 换模板保留已填内容，`fitTemplate()` 处理视角（父母版 ↔ 新人版）。
- `/edit*` 全部 `private, no-store` + `noindex`。注意 `/edit/<key>` 同目录有 `+server.ts`（PUT），不带 `Accept: text/html` 的 GET（如 curl）会得到 405，浏览器正常。
- 照片：在浏览器里压缩再直传 COS（不经过本站），进账号的「我的照片」，单张照片（封面、结尾、头像）用 `PhotoSlot`，相册用 `GalleryEditor`（都可以「从我的照片选」；多选、并发 3、拖动 / 上下箭头排序、日期 / 小标题 / 说明，最多 30 张）。表单顺序是「封面与头像 → 相册展示 → 相册照片」，先定展示方式再传照片。音乐用 `MusicPicker`，两行：系统音乐（弹窗下拉选曲库、完整试听）和自己上传（按钮显示歌名 `data.musicTitle`、试听、右上角 × 删除）；`data.music` 只有一个值，两行同时只有一行生效。照片转 webp 靠浏览器 canvas，iPhone Safari 不支持编码 webp，会退回 jpeg 上传（宾客看到的仍是数据万象转出来的 webp）。从请帖里删掉的照片还留在「我的照片」里。
- 内容审核（数据万象）还没接，正式开放给陌生用户前要接。
- 还没做：发布（第三阶段：校验、选 slug、生成正式链接和回执链接、刷新 CDN）、付款（第四阶段）。

## 登录 `/login` `/register`（第一版：账号 + 密码）
- **自助注册已关闭**（2026-12-04，jack）：顶栏「注册」和登录页「注册一个」用 `$lib/ui/RegisterLink.svelte`，点了弹出站长微信二维码（`ContactQr.svelte`，图片 `static/contact/wechat-qr.png`，换微信直接换图）；没 JS 时去 `/register`，页面也只显示二维码，没有表单动作（POST 405）。
- **角色**：`users.role` 是 `user`（默认）或 `admin`（迁移 0008 把 zhaojie 设成 admin；以后改角色直接改数据库）。`locals.user.role`、`viewer.admin` 可用；管理员页面用 `requireAdmin(locals.user, url)`（没登录跳登录页，不是管理员 404）。
- **用户管理 `/admin`**（只有管理员）：用户列表（按账号 / 姓名 / UID 搜索，显示角色、请帖数），「新增用户」和「重置密码」（密码可不填自动生成；重置会踢掉该账号所有会话，重置自己时当前设备保持登录）。新密码只在结果弹窗里显示一次，带「复制账号和密码」。入口在管理员的头像菜单「用户管理」。逻辑在 auth.ts 的 `createUser` / `setPassword` / `generatePassword`。`/admin/<key>` 仍是各请帖的回执查看页，两者无关。
- **访问统计**（表 `stats_events`，迁移 0009）：请帖页、模板广场、模板预览页引入 `src/lib/scripts/stats.js`（`<script data-page=…>`），用 sendBeacon 报到 `/api/hit`。请帖页 CDN 可缓存，所以只能在前端计数，不要改成在 load 里计。访客 ID 是 localStorage 随机串，不存 IP；署名链接点击时改成 `/?from=credit`，24 小时内广场 / 预览 / 「用这套」事件带 `source=credit`。管理员和请帖主人自己打开不记，去重规则在 `/api/hit`。查询在 `src/lib/server/stats.ts`：后台 `/admin/stats`（漏斗 + 每份请帖，入口在头像菜单和 /admin 顶部标签），`/me` 卡片显示「N 人看过 · 打开 M 次」。广场只在整页打开时计一次，站内跳回广场不计。
- 备用的命令行建账号：`node scripts/create-user.js <账号> [<密码>] [--name 姓名]`（不给密码就随机生成并打印）；重设密码加 `--reset`（同时踢掉该账号所有会话）。线上在容器里跑：`sudo docker compose exec -T app node scripts/create-user.js …`。
- 账号：小写字母 / 数字 / 下划线 3–20 位，大小写不敏感（存小写，`users.username` 唯一）；密码至少 6 位、最多 64 位，`node:crypto` scrypt 加盐哈希存 `users.password_hash`。
- 会话：随机 token 放 httpOnly cookie `wi_session`（生产 Secure、SameSite=Lax），`sessions` 表只存 token 的 SHA-256，30 天有效，剩不到 15 天自动续期。
- **只在私有路径写 cookie**（hooks.server.ts 的 `PRIVATE_PATHS`：/me /edit /api /login /register /logout /admin）：请帖页的响应会被 CDN 缓存，带 Set-Cookie 会把一个人的登录状态缓存给所有人。首页（模板广场）只读会话不写 cookie，因为顶栏要显示姓名，响应是 `private, no-cache`，CDN 不能缓存 `/`。
- 限流：登录按 IP 10 分钟 30 次 + 按账号 10 分钟 10 次；注册按 IP 1 小时 10 个（注册已关闭，这条暂时用不到）。账号不存在时也算一次哈希（`burnTime`），防止试出哪些账号存在。
- `next` 参数只接受站内路径（`safeNext()`）。退出只接受 POST。
- 新页面要登录：`requireUser(locals.user, url)`；页面外壳用 `$lib/ui/PaperPage.svelte`。
- 每个用户有数字 `users.uid`（从 100001 递增，`nextUid()` 分配，迁移 0005 给老用户补号），对外展示用 uid；`username` 只是登录用的账号。姓名存 `users.nickname`（注册时默认等于账号），用户菜单「编辑资料」里改（`PATCH /api/me {name}`，1–20 字）。
- 全站顶栏 `$lib/ui/SiteHeader.svelte`（sticky）：模板广场、登录后的「我的请帖」、没登录「登录 / 注册」/ 登录后头像 + 姓名的用户菜单 `UserMenu.svelte`。页面 load 返回 `viewer: viewerOf(locals.user)` 传进去；用它的页面要开 CSR、不能被 CDN 公共缓存。
- 把旧请帖（脚本导入的、种子用户的）转给某个账号：`node scripts/assign-owner.js <账号> <slug|id> [--editable]`（线上在容器里跑，见 docs/DEPLOY.md 的写法）；`--editable` 顺便生成编辑页地址，已发布的请帖在编辑器里改动会直接生效。
- 「我的请帖」`/me`：卡片上只有「预览」，其余在右上角「⋯」菜单（`src/routes/me/InviteMenu.svelte`）：编辑（`?/edit`，没有 editKey 当场生成）、复制邀请链接（已发布才能复制）、查看回执（`?/rsvp`，没有 adminKey 当场生成）、删除（`?/delete`，**真删除**数据库行，回执随外键 cascade 一起删；COS 上的照片音乐不删，照片还留在「我的照片」里）。顶部「我的照片」进 `/me/photos`。所有动作都校验请帖属于当前账号，不是就 404。
- 还没做：找回密码、改密码、手机号 / 微信登录。

## slug
小写字母/数字/`-`，2–40 位。保留词见 `src/lib/server/slug.ts`（editor、api、admin、login 等），新增顶级路由时要同步加进去。

## CDN 规则
`/`（首页，顶栏因人而异）、`/me*`、`/editor*`、`/edit*`、`/api*`、`/admin*`、`/login*`、`/register*` 不缓存；其余（请帖页、`/_app`）缓存。

## 部署
**部署相关的一切（服务器、目录、环境变量、数据库、排查、踩过的坑）都在 [docs/DEPLOY.md](docs/DEPLOY.md)，动部署前先读它。** 要点：
- 发布：本机项目根目录 `scripts/deploy.sh`（检查 → 构建 → 上传 → 装依赖 → 备份并迁移数据库 → 切换 → 健康检查）；回退 `scripts/deploy.sh rollback`。
- 服务器 `ubuntu@124.222.10.61`，用 SSH 密钥登录，**不要向用户要服务器密码**，也不要把任何密钥写进文档、聊天或记忆。
- 线上数据库 `/var/lib/wedding-invite/app.db` 是正式数据（含宾客回执），**不和本地 `data/app.db` 同步**，绝不能用本地库覆盖线上库。
- 部署文件：`deploy/compose.yaml`、`deploy/nginx/`、`deploy/env.production.example`。Nginx 配置不会被 `deploy.sh` 自动更新。
- 只能跑单实例（回执限流计数在进程内存里）；`ORIGIN`、`ADDRESS_HEADER` 已在 compose 里配好。
- 改了生产服务器上的东西（Nginx、删文件、停容器）属于不可撤销操作，先征得用户同意。

## 常用命令
```bash
npm install          # 安装依赖（Node 20.19+ / 22）
npm run db:migrate   # 应用 drizzle/ 下的迁移（生成 data/app.db）
npm run db:seed      # 写入测试请帖（5 套模板，父母版含男方/女方两视角，另有 demo-album-timeline / stack / parallax / masonry / filmstrip 五种相册样式）
npm run db:import -- data/invitations/<id>.json [--dry-run]   # 导入真实请帖（先校验、查 COS、备份数据库）
npm run fonts:fetch  # 拉取 Google Fonts 切片到 data/fonts/（上传到 COS fonts/ 用）
npm run dev          # http://localhost:5173
npm run check        # svelte-check 类型检查，必须 0 错误 0 警告
npm run build        # 生产构建到 build/，node build 运行（默认端口 3000）
npm run db:generate  # 改了 schema.ts 之后生成新迁移
npm run db:studio    # 可视化查看数据库
```

## 改完代码后怎么自检
1. `npm run check` 0 错误 0 警告（出现 css_unused_selector 警告，通常是动态 class 没写 `:global(...)`）。
2. `npm run dev` 后打开各模板 demo 请帖：开屏能点开、倒计时在走、滚动出现动画正常、回执能提交（5 套模板均已接入 `form[data-rsvp]`）。
3. 请帖页的 HTML 里除了 `/_app/immutable/assets/*.js`（交互脚本）不应出现其它 `<script>`（即没有 Svelte 运行时），响应头带 `s-maxage=604800`。
4. 改了模板样式时，用手机宽度（390px）对比修改前后的截图。

## 容易踩的坑
- 不要在请帖页里写 `onclick` 之类的 Svelte 事件或 `$effect`：`csr = false`，它们在浏览器里根本不会执行。交互写进 `src/lib/scripts/`。
- 不要升级到 SvelteKit 3 / Vite 8，项目约定是 SvelteKit 2。
- `scripts/migrate.js` 必须保持纯 JS（服务器不装 tsx）。`scripts/seed.ts` 不能 import `.svelte` 文件。
- 模板里不要写死新人姓名、日期、地点等任何文案，一律从 `data` 读取；默认文案写成「`data.xxx` 为空时的回退值」。
- 同一页面里只会渲染一个模板，但编辑器预览会和编辑器 UI 同屏：不要给 `html`/`body` 加样式（`body.lock`、`body.shown` 这两个状态 class 例外）。
- 不要提交 `data/*.db`、`data/fonts/`、`.env`。

## 还没做（以后再做）
支付、手机号 / 微信登录、找回密码、微信 JS-SDK 分享卡片、CDN 回源、编辑器 `/editor/[id]`、发布与 CDN 刷新、后台 `/admin/[id]`。
字体已改为自托管 COS 切片（`fonts/<slug>.css` + `unicode-range` 按需加载），注意 COS / CDN 需返回 `Access-Control-Allow-Origin` 响应头，否则浏览器会拦截跨域 `.woff2`。
