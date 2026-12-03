/**
 * 水彩花园模板的花草插画（SVG 字符串），移植自原稿 wedding-watercolor-v2.html 里的生成脚本。
 * 原稿在浏览器里用 Math.random() 现画；这里改成固定种子的伪随机，服务端渲染一次，结果每次一样，
 * 请帖页（csr = false）不需要额外的 JS。
 * 带动画的部件（class="wc-pp" / "wc-sm" / "wc-bd"）由模板里的 :global(.wc-pp) 等控制：开屏点击后才「开花」。
 */

const G = ['#8fb996', '#a8c8a0', '#7fa889'];
const PK = ['#f6bfce', '#f0a4bb', '#f9d6e0'];
const LV = ['#d3c4ee', '#bda8e4', '#e4dbf6'];
const EP = '#e07a98';
const EL = '#9378c9';
const EG = '#5f8f70';

type Pal = string[];
type Kind = 'big' | 'dai';

/** mulberry32：固定种子的伪随机数 */
function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function painter(seed: number) {
	const rand = rng(seed);
	const R = (a: number, b: number) => a + rand() * (b - a);
	const dl = (d: number) => ` class="wc-pp" style="--d:${d.toFixed(2)}s"`;

	function pet(r: number, w: number, fill: string, edge: string, d: number, an: boolean, rot: number) {
		const f = (n: number) => n.toFixed(1);
		return (
			`<g transform="rotate(${(rot + R(-5, 5)).toFixed(0)})"><path${an ? dl(d) : ''} d="M0 0C${f(-w * r)} ${f(-0.3 * r)} ${f(-w * 0.9 * r)} ${f(-0.95 * r)} 0 ${f(-r)}` +
			`C${f(w * 0.9 * r)} ${f(-0.95 * r)} ${f(w * r)} ${f(-0.3 * r)} 0 0Z" fill="${fill}" fill-opacity=".78" stroke="${edge}" stroke-opacity=".5" stroke-width=".8"/></g>`
		);
	}
	function flower(x: number, y: number, r: number, type: Kind, pal: Pal, edge: string, d: number, an: boolean) {
		let s = `<g transform="translate(${x} ${y})">`;
		if (type === 'big') {
			(
				[
					[5, 1, 0],
					[5, 0.74, 36],
					[4, 0.46, 18]
				] as const
			).forEach((g, ri) => {
				for (let i = 0; i < g[0]; i++)
					s += pet(r * g[1], 0.55, pal[(i + ri) % pal.length], edge, d + ri * 0.2 + i * 0.05, an, (i * 360) / g[0] + g[2]);
			});
		} else {
			for (let i = 0; i < 10; i++) s += pet(r, 0.2, pal[i % pal.length], edge, d + i * 0.04, an, i * 36);
		}
		return s + `<circle r="${(r * 0.1).toFixed(1)}" fill="#f6dfaa"${an ? dl(d + 0.5) : ''}/></g>`;
	}
	function leaf(x: number, y: number, rot: number, len: number, d: number, an: boolean) {
		return (
			`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${(len / 34).toFixed(2)})"><path${an ? dl(d) : ''} d="M0 0C-9 -8 -9 -24 0 -34C9 -24 9 -8 0 0Z" ` +
			`fill="${G[Math.floor(R(0, 3))]}" fill-opacity=".85" stroke="${EG}" stroke-opacity=".6" stroke-width="1"/></g>`
		);
	}
	function stem(d: string, an: boolean) {
		return `<path${an ? ' class="wc-sm"' : ''} d="${d}" fill="none" stroke="${EG}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`;
	}
	function sprig(p: [number, number][], d: number, an: boolean) {
		let s = stem('M' + p.map((q) => q.join(' ')).join('L'), an);
		p.forEach((q, i) => {
			[-4, 4].forEach((o, j) => {
				s += `<g transform="translate(${q[0] + o} ${q[1] + j * 3}) rotate(${o * 5})"><ellipse${an ? dl(d + i * 0.08 + j * 0.04) : ''} rx="3.2" ry="6.5" fill="${LV[(i + j) % 3]}" fill-opacity=".85" stroke="${EL}" stroke-opacity=".5" stroke-width=".6"/></g>`;
			});
		});
		return s;
	}
	function bouquet(an: boolean, lite: boolean, d0: number) {
		let s = '';
		s += stem('M-10 30C50 40 100 80 140 140', an) + stem('M30 -10C60 50 80 110 88 180', an);
		if (!lite) s += stem('M-10 100C40 105 80 130 110 170', an);
		(
			[
				[48, 44, 40, 36],
				[84, 76, 62, 34],
				[66, 132, 70, 34],
				[100, 60, 95, 28],
				[36, 92, 10, 30],
				[112, 116, 25, 30]
			] as const
		)
			.slice(0, lite ? 3 : 6)
			.forEach((l, i) => {
				s += leaf(l[0], l[1], l[2], l[3], d0 + i * 0.08, an);
			});
		if (!lite)
			s += sprig(
				[
					[150, 10],
					[160, 40],
					[176, 72],
					[190, 104]
				],
				d0 + 0.3,
				an
			);
		s += flower(138, 138, lite ? 34 : 44, 'big', PK, EP, d0 + 0.2, an);
		if (!lite) s += flower(86, 182, 34, 'big', LV, EL, d0 + 0.5, an);
		s += flower(30, 38, lite ? 22 : 30, 'dai', PK, EP, d0 + 0.7, an);
		if (!lite) s += flower(118, 70, 22, 'dai', LV, EL, d0 + 0.9, an) + flower(24, 118, 22, 'big', PK, EP, d0 + 1, an);
		return s;
	}
	function bud() {
		let bp = '';
		(
			[
				[-20, 0.9],
				[20, 0.9],
				[0, 1]
			] as const
		).forEach((b) => {
			bp += `<g transform="rotate(${b[0]}) scale(${b[1]})"><path d="M0 0C-12 -9 -12 -30 0 -44C12 -30 12 -9 0 0Z" fill="#f3aac0" fill-opacity=".88" stroke="#e07a98" stroke-opacity=".6" stroke-width=".9"/></g>`;
		});
		return (
			stem('M0 66C-4 40 4 14 0 -4', false) +
			leaf(0, 48, -58, 30, 0, false) +
			leaf(0, 34, 58, 28, 0, false) +
			`<g class="wc-bd" transform="translate(0 -4)">${bp}${leaf(0, 0, -38, 16, 0, false)}${leaf(0, 0, 38, 16, 0, false)}</g>` +
			flower(0, -28, 40, 'big', PK, EP, 0.15, true)
		);
	}
	/** 相册占位：一枝花（第 i 格） */
	function frame(i: number) {
		const F: [Kind, Pal, string][] = [
			['big', PK, EP],
			['big', LV, EL],
			['dai', PK, EP],
			['dai', LV, EL],
			['big', PK, EP],
			['dai', PK, EP]
		];
		const f = F[i % F.length];
		return (
			stem('M50 92C48 78 52 66 50 56', false) +
			leaf(50, 84, -50, 26, 0, false) +
			leaf(50, 76, 52, 24, 0, false) +
			flower(50, 46, f[0] === 'big' ? 27 : 24, f[0], f[1], f[2], 0, false)
		);
	}
	return { bouquet, bud, frame };
}

/** 相册占位格的底色（原稿 w1 / w2 / w3 循环） */
export const FRAME_TONES = ['w1', 'w2', 'w3', 'w1', 'w2', 'w3'];

/** 蝴蝶绕花飞的关键帧（原稿运行时生成，这里算好），名字是全局的 wc-orb / wc-orb2 */
function orbit(name: string, rx: number, ry: number, cy: number, dir: number, ph: number) {
	const N = 24;
	let k = '';
	let prev: number | null = null;
	const P = (t: number) => [rx * Math.cos(t), cy + dir * ry * Math.sin(t) + 10 * Math.sin(3 * t)];
	for (let i = 0; i <= N; i++) {
		const t = (i / N) * 2 * Math.PI;
		const a = P(t);
		const b = P(t + 0.01);
		let h = (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
		if (prev !== null) {
			while (h - prev > 180) h -= 360;
			while (h - prev < -180) h += 360;
		}
		prev = h;
		k += `${((i / N) * 100).toFixed(2)}%{transform:translate(${a[0].toFixed(1)}px,${a[1].toFixed(1)}px) rotate(${h.toFixed(1)}deg) scale(${(1 + 0.12 * Math.sin(t + ph)).toFixed(2)})}`;
	}
	return `@keyframes ${name}{${k}}`;
}

/** 整套插画：固定种子，每次渲染都一样 */
export function watercolorArt() {
	const p = painter(20270529);
	return {
		/** 开屏四角的花束（带开花动画） */
		q1: p.bouquet(true, false, 0.8),
		q2: p.bouquet(true, false, 1.1),
		q3: p.bouquet(true, true, 1.3),
		q4: p.bouquet(true, true, 1.5),
		/** 开屏中间的花苞 */
		bud: p.bud(),
		/** 首屏两角的花束（静态） */
		h1: p.bouquet(false, false, 0),
		h2: p.bouquet(false, false, 0),
		/** 相册占位的 6 枝花 */
		frames: [0, 1, 2, 3, 4, 5].map((i) => p.frame(i)),
		orbitCss: orbit('wc-orb', 108, 72, -26, 1, 0) + orbit('wc-orb2', 92, 62, -8, -1, Math.PI)
	};
}
