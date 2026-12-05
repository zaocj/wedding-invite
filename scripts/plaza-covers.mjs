// 给模板广场截封面：打开 /templates/<id>（示例数据），截开屏画面，存成 static/plaza/<id>.webp。
// 新增模板、或者改了模板的开屏样式后跑一次，截图要提交到 git。
//
// 用法：先 npm run dev（默认 http://localhost:5173），再
//   node scripts/plaza-covers.mjs                 截所有模板
//   node scripts/plaza-covers.mjs envelope        只截某几个
//   PLAZA_BASE=http://localhost:5199 node scripts/plaza-covers.mjs
// 需要本机装了 Google Chrome（macOS 默认路径，别的路径用 CHROME=… 指定）。
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const BASE = process.env.PLAZA_BASE || 'http://localhost:5173';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9335;
// 开屏没点开前几乎是空白的模板：先点一下，截「开花」后的画面
const TAP_FIRST = new Set(['watercolor']);
// 开屏是一段较长动画的模板：多等一会，截动画播完后的画面（毫秒）
const WAIT = { bloom: 5400, vinyl: 4300, cinema: 5600, boarding: 5600, sunflower: 5000, popup: 4400, papercut: 7000, 'black-tie': 4400 };

// 不 import registry.ts（它引用 .svelte）：从源码里读出模板 id
const ids =
	process.argv.slice(2).length > 0
		? process.argv.slice(2)
		: [...readFileSync('src/lib/templates/registry.ts', 'utf8').matchAll(/^\t\tid: '([a-z0-9-]+)'/gm)].map((m) => m[1]);

mkdirSync('static/plaza', { recursive: true });
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/plaza-covers-chrome', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
	let targets;
	for (let i = 0; i < 40 && !targets; i++) {
		try {
			targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
		} catch {
			await sleep(250);
		}
	}
	if (!targets) throw new Error('Chrome 没启动起来，检查 CHROME 路径');
	const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
	await new Promise((r) => (ws.onopen = r));
	let seq = 0;
	const pending = new Map();
	ws.onmessage = (m) => {
		const d = JSON.parse(m.data);
		if (d.id && pending.has(d.id)) {
			pending.get(d.id)(d);
			pending.delete(d.id);
		}
	};
	const send = (method, params = {}) =>
		new Promise((r) => {
			const id = ++seq;
			pending.set(id, r);
			ws.send(JSON.stringify({ id, method, params }));
		});

	// iPhone 14 尺寸，2 倍图
	await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
	for (const id of ids) {
		await send('Page.navigate', { url: `${BASE}/templates/${id}` });
		await sleep(WAIT[id] ?? 3000); // 等字体和开屏动画
		if (TAP_FIRST.has(id)) {
			await send('Runtime.evaluate', { expression: "document.querySelector('[data-cover]').click()" });
			await sleep(4200);
		}
		const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 80 });
		if (!shot.result) throw new Error(`截图失败：${id} ${JSON.stringify(shot.error)}`);
		const buf = Buffer.from(shot.result.data, 'base64');
		writeFileSync(`static/plaza/${id}.webp`, buf);
		console.log(`✓ static/plaza/${id}.webp  ${(buf.length / 1024).toFixed(0)} KB`);
	}
	ws.close();
} finally {
	chrome.kill();
}
