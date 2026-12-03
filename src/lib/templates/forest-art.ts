/**
 * 森系自然模板开屏的花环和飘落的叶子，移植自原稿「森系自然 · 婚礼请柬.html」里的生成脚本。
 * 原稿在浏览器里拼 SVG，这里在服务端拼好（叶子位置用固定种子的伪随机，每次一样）。
 * 花环里的 .fn-lf / .fn-fl 带生长动画，样式在模板里写成 :global(...)。
 */
const R = 105;
const GR = ['#6b7a3a', '#7f8f47', '#8fa05a', '#5a6a30'];
const FC = ['#e0b9a5', '#d9a08a', '#f1e3c8', '#e8c4b0'];

/** 花环（放进 <svg viewBox="-150 -150 300 300">） */
export function wreathSvg(): string {
	let h = '';
	let f = '';
	let i = 0;
	let j = 0;
	const P = (a: number): [number, number] => [R * Math.cos((a * Math.PI) / 180), R * Math.sin((a * Math.PI) / 180)];
	const T = (p: [number, number]) => `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`;
	const leaf = (p: [number, number], th: number, s: number) => {
		const k = i++;
		h += `<g transform="${T(p)} rotate(${th}) scale(${s})"><path class="fn-lf" style="--i:${k}" fill="${GR[i % 4]}" d="M0 0C-8 -9 -8 -22 0 -32C8 -22 8 -9 0 0Z"/></g>`;
	};
	const flo = (p: [number, number], s: number, c: string) => {
		let q = '';
		for (let k = 0; k < 6; k++) q += `<ellipse cx="0" cy="-9" rx="4.5" ry="9" transform="rotate(${k * 60})"/>`;
		f += `<g transform="${T(p)} scale(${s})"><g class="fn-fl" style="--i:${j++}"><g fill="${c}" stroke="#c98f7a" stroke-width="1">${q}</g><circle r="4.5" fill="#8a5a3a"/></g></g>`;
	};
	for (let k = 0; k <= 14; k++) {
		for (const sd of [1, -1]) {
			const a = 90 - sd * k * 12;
			const t = sd > 0 ? a : a + 180;
			const p = P(a);
			leaf(p, t + sd * 40, 1);
			leaf(p, t - sd * 40, 0.75);
			if (k === 3 || k === 8 || k === 14) flo(p, k === 14 ? 0.7 : 1, FC[(k + (sd > 0 ? 0 : 1)) % 4]);
		}
	}
	flo(P(90), 1.5, FC[0]);
	return h + f;
}

/** 开屏背景里缓缓飘落的 10 片叶子：位置、横向偏移、时长、延迟 */
export function fallingLeaves(): { left: number; x: number; dur: number; delay: number; dry: boolean }[] {
	let a = 20271016;
	const rand = () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	return Array.from({ length: 10 }, (_, n) => ({
		left: Math.round(rand() * 100),
		x: Math.round((rand() - 0.5) * 120),
		dur: +(8 + rand() * 6).toFixed(1),
		delay: +(rand() * 10).toFixed(1),
		dry: n % 2 === 1
	}));
}
