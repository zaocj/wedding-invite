# 环境变量

本地复制 `.env.example` 为 `.env` 后填写。`.env` 已被 `.gitignore` 排除，**真实的值只放在 `.env` 或服务器上，不要写进任何会提交的文件**（包括这份文档）。

## 现在在用

| 变量 | 用在哪 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 服务端 | SQLite 文件路径，默认 `data/app.db` |
| `PUBLIC_MEDIA_BASE_URL` | 浏览器 + 脚本 | 图片/音乐/字体切片的访问域名，如 `https://image.minvitation.site`（只填域名）。数据库存 COS 对象键，渲染时由 `$lib/media`（`mediaUrl` / `fontCssUrls`）拼成网址；`npm run db:import` 也用它检查文件是否存在 |
| `PUBLIC_AMAP_KEY` | 浏览器 | 高德 Web 端（JS API）Key。新人版模板用它显示内嵌地图；不填就只显示场地卡片和导航按钮 |
| `PUBLIC_AMAP_SECURITY_CODE` | 浏览器 | 与上面 Key 配对的安全密钥（JS API 2.0 要求） |
| `PUBLIC_SITE_URL` | 浏览器 | 站点正式网址，如 `https://minvitation.site`（不带结尾斜杠）。请帖页的分享 meta 用它拼 `og:url` 和 `canonical`；留空则不输出这两项 |
| `PUBLIC_ICP_NUMBER` | 浏览器 | 站点 ICP 备案号（如 `晋ICP备2026016139号-1`）。配置后在首页和各模板页脚显示并链接到工信部备案查询页；留空不显示 |

`PUBLIC_` 开头的变量会出现在网页里，任何人都能看到，这是高德 JS API 的正常用法。防止被别人盗用要靠高德控制台里的**域名白名单**：上线前把正式域名（以及本地调试用的 `localhost`）加进去。

线上的 `ORIGIN`、`ADDRESS_HEADER`、`DATABASE_URL` 等已写在 `deploy/compose.yaml` 里，其余变量在服务器 `/srv/wedding-invite/.env`，见 [DEPLOY.md](DEPLOY.md)。

## 腾讯云 COS（服务端）

来自旧项目 min-shining-star 的配置，做「照片上传 / 按 slug 列相册」时再加进 `.env`：

| 变量 | 说明 |
| --- | --- |
| `GALLERY_SOURCE` | 相册来源：`database` 用数据库里的照片；`cos` 按 `usersphotos/{slug}/` 动态列出图片 |
| `COS_SECRET_ID` | 腾讯云 API 密钥 ID。**只能在服务端使用**，绝不能用 `PUBLIC_` 前缀 |
| `COS_SECRET_KEY` | 腾讯云 API 密钥。同上，只放服务端 |
| `COS_BUCKET` | 存储桶名，形如 `名称-APPID`（旧项目用的是广州地域的桶） |
| `COS_REGION` | 地域，如 `ap-guangzhou` |

旧项目里实际的路径约定：照片在 `myphotos/`、用户相册在 `usersphotos/{slug}/`，音频目录名是 **`auido/`**（拼写就是这样，不是 audio）。

上传方案：浏览器直传用**预签名 URL**（`/api/upload-url` 用上面的永久密钥给单个对象键签 PUT 地址，见 `src/lib/server/cos.ts`），永久密钥不下发给前端。`COS_SECRET_ID` / `COS_SECRET_KEY` / `COS_BUCKET` / `COS_REGION` 现在已被 `/api/upload-url` 使用，没配时接口返回 503。

建议给这对密钥用 CAM 子账号，只授权这个存储桶的 `PutObject`（以后做删除再加 `DeleteObject`、`GetBucket`），不要用主账号密钥。

存储桶 CORS（COS 控制台 → 安全管理 → 跨域访问 CORS 设置）：来源填正式域名和 `http://localhost:5173`，方法勾 `GET`、`HEAD`、`PUT`（`GET/HEAD` 给跨域 `.woff2` 字体用，`PUT` 给浏览器直传用），Allow-Headers 填 `*`，Expose-Headers 填 `ETag`。若走了 CDN，还需在 CDN 响应头里配 `Access-Control-Allow-Origin`。
