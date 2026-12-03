// 用法：npm run fonts:fetch
//
// 把项目里 5 个模板用到的 Google Fonts（CSS + 按 unicode-range 切分好的 woff2 分片）
// 下载到本地 data/fonts/，CSS 里的链接改写为相对路径（./<字体名>/xxx.woff2）。
// 之后把整个 data/fonts/ 目录上传到腾讯云 COS 即可，不管传到桶里哪个路径，相对路径都能直接工作。
//
// 本地如果走了代理访问 Google，请带 NODE_USE_ENV_PROXY=1（package.json 里的 fonts:fetch 已默认带上）。
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT_DIR = 'data/fonts';

/** 现代 Chrome UA：让 Google Fonts 返回 woff2 + 可变字体 + unicode-range 分片 */
const UA =
	'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface FontSpec {
	slug: string;
	url: string;
}

/** 覆盖 5 个模板用到的全部字族和字重；Noto Serif SC 和 Caveat 用可变字体范围，文件数少 3/4 */
const FONTS: FontSpec[] = [
	{
		slug: 'noto-serif-sc',
		url: 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400..900&display=swap'
	},
	{
		slug: 'ma-shan-zheng',
		url: 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&display=swap'
	},
	{
		slug: 'long-cang',
		url: 'https://fonts.googleapis.com/css2?family=Long+Cang&display=swap'
	},
	{
		slug: 'caveat',
		url: 'https://fonts.googleapis.com/css2?family=Caveat:wght@500..700&display=swap'
	},
	{
		slug: 'pinyon-script',
		url: 'https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap'
	},
	{
		slug: 'zcool-kuaile',
		url: 'https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&display=swap'
	},
	{
		slug: 'cormorant-garamond',
		url: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap'
	}
];

async function fetchWithRetry(url: string, headers: Record<string, string> = {}, retries = 3): Promise<Response> {
	let lastErr: unknown;
	for (let attempt = 1; attempt <= retries; attempt++) {
		try {
			const res = await fetch(url, { headers });
			if (res.ok) return res;
			lastErr = new Error(`HTTP ${res.status} ${url}`);
		} catch (err) {
			lastErr = err;
		}
		if (attempt < retries) await new Promise((r) => setTimeout(r, 400 * attempt));
	}
	throw lastErr;
}

async function runPool<T>(items: T[], concurrency: number, worker: (item: T, index: number) => Promise<void>) {
	let next = 0;
	const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
		while (true) {
			const idx = next++;
			if (idx >= items.length) return;
			await worker(items[idx], idx);
		}
	});
	await Promise.all(runners);
}

mkdirSync(OUT_DIR, { recursive: true });

let grandFiles = 0;
let grandBytes = 0;

for (const font of FONTS) {
	const dir = join(OUT_DIR, font.slug);
	mkdirSync(dir, { recursive: true });

	const cssRes = await fetchWithRetry(font.url, { 'User-Agent': UA });
	const rawCss = await cssRes.text();

	// 收集所有唯一的远程字体 URL
	const urlRe = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;
	const uniqueUrls: string[] = [];
	const urlToRel = new Map<string, string>();
	for (const match of rawCss.matchAll(urlRe)) {
		const remote = match[1];
		if (urlToRel.has(remote)) continue;
		const idx = String(uniqueUrls.length).padStart(3, '0');
		const hash = createHash('sha1').update(remote).digest('hex').slice(0, 8);
		const ext = remote.split('.').pop()?.split('?')[0] || 'woff2';
		const filename = `${idx}-${hash}.${ext}`;
		uniqueUrls.push(remote);
		urlToRel.set(remote, `./${font.slug}/${filename}`);
	}

	if (!uniqueUrls.length) {
		throw new Error(`[fonts] ${font.slug} 没有解析到任何字体文件，CSS 可能获取异常`);
	}

	let fontBytes = 0;
	let downloaded = 0;
	await runPool(uniqueUrls, 12, async (remote) => {
		const rel = urlToRel.get(remote)!;
		const localPath = join(OUT_DIR, rel);
		if (existsSync(localPath)) {
			// 已存在时跳过网络请求，重复跑脚本更快
			const { statSync } = await import('node:fs');
			fontBytes += statSync(localPath).size;
			return;
		}
		const res = await fetchWithRetry(remote, { 'User-Agent': UA });
		const buf = Buffer.from(await res.arrayBuffer());
		writeFileSync(localPath, buf);
		fontBytes += buf.byteLength;
		downloaded++;
	});

	const rewrittenCss = rawCss.replace(urlRe, (_, remote: string) => `url(${urlToRel.get(remote)})`);
	const cssPath = join(OUT_DIR, `${font.slug}.css`);
	writeFileSync(cssPath, rewrittenCss, 'utf8');

	grandFiles += uniqueUrls.length + 1;
	grandBytes += fontBytes + Buffer.byteLength(rewrittenCss, 'utf8');
	console.log(
		`✓ ${font.slug.padEnd(20)} ${String(uniqueUrls.length).padStart(3)} 个分片（本次下载 ${downloaded}） · ${(fontBytes / 1024 / 1024).toFixed(2)} MB`
	);
}

console.log(
	`\n完成：共 ${grandFiles} 个文件，合计 ${(grandBytes / 1024 / 1024).toFixed(2)} MB，已保存到 ${OUT_DIR}/`
);
