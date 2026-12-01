# 环境变量

本地复制 `.env.example` 为 `.env` 后填写。`.env` 已被 `.gitignore` 排除，**真实的值只放在 `.env` 或服务器上，不要写进任何会提交的文件**（包括这份文档）。

## 现在在用

| 变量 | 用在哪 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 服务端 | SQLite 文件路径，默认 `data/app.db` |
| `PUBLIC_MEDIA_BASE_URL` | 浏览器 + 脚本 | 图片/音乐的访问域名，如 `https://image.minvitation.site`（只填域名）。数据库存 COS 对象键，渲染时由 `$lib/media` 拼成网址；`npm run db:import` 也用它检查文件是否存在 |
| `PUBLIC_AMAP_KEY` | 浏览器 | 高德 Web 端（JS API）Key。新人版模板用它显示内嵌地图；不填就只显示场地卡片和导航按钮 |
| `PUBLIC_AMAP_SECURITY_CODE` | 浏览器 | 与上面 Key 配对的安全密钥（JS API 2.0 要求） |

`PUBLIC_` 开头的变量会出现在网页里，任何人都能看到，这是高德 JS API 的正常用法。防止被别人盗用要靠高德控制台里的**域名白名单**：上线前把正式域名（以及本地调试用的 `localhost`）加进去。

部署时还需要（见 AGENTS.md「部署备忘」）：`ORIGIN=https://你的域名`。

## 以后接腾讯云 COS 时要加的（暂未使用）

来自旧项目 min-shining-star 的配置，做「照片上传 / 按 slug 列相册」时再加进 `.env`：

| 变量 | 说明 |
| --- | --- |
| `GALLERY_SOURCE` | 相册来源：`database` 用数据库里的照片；`cos` 按 `usersphotos/{slug}/` 动态列出图片 |
| `COS_SECRET_ID` | 腾讯云 API 密钥 ID。**只能在服务端使用**，绝不能用 `PUBLIC_` 前缀 |
| `COS_SECRET_KEY` | 腾讯云 API 密钥。同上，只放服务端 |
| `COS_BUCKET` | 存储桶名，形如 `名称-APPID`（旧项目用的是广州地域的桶） |
| `COS_REGION` | 地域，如 `ap-guangzhou` |

旧项目里实际的路径约定：照片在 `myphotos/`、用户相册在 `usersphotos/{slug}/`，音频目录名是 **`auido/`**（拼写就是这样，不是 audio）。

建议：浏览器直传用 STS 临时密钥（服务端用上面的永久密钥换取，只授权上传到指定前缀），不要把永久密钥下发给前端。
