# 模板装饰图（COS `assets/`）

模板里用 `decorUrl('flowers/<名字>.webp')`（`src/lib/media.ts`）拿网址，文件放在 COS 的 `assets/` 下，所有请帖共用，只由站长上传。
本地副本放在 `data/decor/`（不进 git），上传时保持同样的相对路径：`data/decor/flowers/rose-red.webp` → COS `assets/flowers/rose-red.webp`。

## 鲜花 `assets/flowers/`

### 玫瑰（繁花 bloom）

全部来自 Pierre-Joseph Redouté《玫瑰图谱》（*Les Roses*，1817–1824）的版画。作者 1840 年去世，作品属公有领域；
rose-crimson 用的是克利夫兰艺术博物馆的扫描，标注 CC0。源图取自 Wikimedia Commons，抠成透明底 webp（长边 1000px，quality 80），
抠图时去掉了图版上的拉丁文标题和签名。

| 文件 | 画面 | 用在 | Commons 源文件 |
| --- | --- | --- | --- |
| rose-red.webp | 深红重瓣玫瑰 | 繁花：开屏左上、回执节 | Redoute - Rosa gallica pontiana.jpg |
| rose-white-rambler.webp | 白色蔓生蔷薇 | 繁花：开屏右上、致辞节 | Rosa moschata.jpg |
| rose-pink-cluster.webp | 粉色小花一簇 | 繁花：开屏左下 | Rosa multiflora carnea 001.JPG |
| rose-coral.webp | 珊瑚色大朵 | 繁花：开屏右下 | Redoute - Rosa gallica regalis.jpg |
| rose-blush-spray.webp | 浅粉一枝 | 繁花：开屏左侧 | Rosa indica vulgaris.jpg |
| rose-pink-cabbage.webp | 粉色百叶玫瑰 | 繁花：首屏照片左下 | Redoute - Rosa centifolia foliacea.jpg |
| rose-crimson.webp | 紫红小玫瑰 | 繁花：首屏照片右上 | Henry Joseph Redouté - Provence or French Rose - 1943.139 - Cleveland Museum of Art.jpg（CC0） |
| rose-mauve.webp | 紫红巨型玫瑰 | 繁花：没有封面照时的占位 | Redoute - Rosa gallica flore giganteo.jpg |
| rose-coral-pair.webp | 珊瑚色两朵 | 繁花：吉日节 | Rosa Centifolia Anemonoides 001.JPG |
| rose-pink-moss.webp | 粉色苔蔷薇 | 繁花：相册节 | Rosa muscosa multiplex 001.JPG |
| rose-yellow.webp | 黄玫瑰 | 繁花：地点节 | Rosa sulfurea 001.JPG |
| rose-pink-full.webp | 粉色盛开 | 繁花：页脚花束 | Rosa centifolia 101.JPG |
| rose-pink.webp | 玫红一枝 | 备用 | Redoute-rosa inermis.jpg |
| rose-coral-spray.webp | 珊瑚色带叶 | 备用 | Rosa Damascena aurora 001.JPG |

### 柠檬（地中海柠檬 lemon）与向日葵（向日葵田 sunflower）

19 世纪及更早的植物图谱，Commons 上都标为公有领域。抠图方式同上。

| 文件 | 画面 | 用在 | Commons 源文件 |
| --- | --- | --- | --- |
| lemon-branch.webp | 柠檬花枝（带花和叶，切口朝下） | 柠檬：开屏两侧倒挂、首屏、页脚 | Citrus limonum (Köhler).jpg |
| lemon-fruit.webp | 整颗柠檬 | 柠檬：开屏挂着的果子、滚进来的果子、没有封面照时的占位 | 同上 |
| lemon-half.webp | 切开的半个柠檬 | 柠檬：开屏左下、明信片邮票 | 同上 |
| sunflower-besler.webp | 大向日葵正面（铜版手绘） | 向日葵：开屏右下、页脚 | Unidentified artist - Large Sunflower (Flos Solis Maior), plate 1 from part 5, B. Besler, *Hortus Eystettensis*（1613） |
| sunflower-pair.webp | 两朵向日葵带叶 | 向日葵：开屏左下 | Gc4 helianthus annuus.jpg |
| sunflower-side.webp | 侧面向日葵 | 向日葵：首屏照片右下 | American medicinal plants (Plate 83) (6025414321).jpg |
| sunflower-big.webp | 向日葵一枝带花苞 | 备用（花瓣边上有少量白边） | Helianthus annuus00.jpg |

海岛登机牌（boarding）全部用 CSS / SVG 画，不需要装饰图。

新加装饰图同样要确认可商用（公有领域、CC0 或自己画的），并补进上表。
