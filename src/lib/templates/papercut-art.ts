/**
 * 红囍剪纸模板的剪纸图案：在服务端拼成 SVG 字符串，模板里用 {@html} 放进 <mask>。
 * 坐标系：viewBox -150 -150 300 300，圆心在 (0,0)，图案左右对称（开屏要把它对折、剪、再展开）。
 * mask 里白色 = 留下的红纸，黑色 = 剪掉的镂空。只用 fill 属性，不带 class。
 */

const f = (n: number) => +n.toFixed(2);

function polar(r: number, deg: number): [number, number] {
	const a = (deg * Math.PI) / 180;
	return [f(r * Math.cos(a)), f(r * Math.sin(a))];
}

/** 从正上方开始、等分 n 份的角度 */
const around = (n: number, offset = 0) => Array.from({ length: n }, (_, k) => -90 + offset + (k * 360) / n);

/** 一个「喜」字（左边那个）的笔画，右边的用镜像；上横和中间长横两个字连在一起 */
const XI_SHARED: [number, number, number, number][] = [
	[-50, -52, 100, 6],
	[-84, -5, 168, 6]
];
const XI_WHITE: [number, number, number, number][] = [
	[-33, -60, 6, 20],
	[-46, -42, 32, 5],
	[-46, -33, 32, 16],
	[-46, 6, 32, 24]
];
const XI_BLACK: [number, number, number, number][] = [
	[-41, -28, 22, 6],
	[-41, 11, 22, 14]
];
const XI_TICKS = ['M-43 -14L-38 -14L-35 -7L-40 -7Z', 'M-17 -14L-22 -14L-25 -7L-20 -7Z'];

const mirror = ([x, y, w, h]: [number, number, number, number]): [number, number, number, number] => [-x - w, y, w, h];
const rect = ([x, y, w, h]: [number, number, number, number], c: string) =>
	`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;

/** 双喜字：fg 色画笔画，口字里面挖 bg 色 */
function xi(fg = '#fff', bg = '#000'): string {
	let s = XI_SHARED.map((r) => rect(r, fg)).join('');
	for (const r of XI_WHITE) s += rect(r, fg) + rect(mirror(r), fg);
	for (const d of XI_TICKS) s += `<path d="${d}" fill="${fg}"/><path d="${d}" transform="scale(-1 1)" fill="${fg}"/>`;
	for (const r of XI_BLACK) s += rect(r, bg) + rect(mirror(r), bg);
	return s;
}

/**
 * 团花窗花的 mask 内容。
 * @param inner 中间镂空圆的半径（窗花 80，相框 96）
 * @param withXi 中间是否剪一个双喜
 */
export function cutMask(inner: number, withXi: boolean): string {
	let s = '<rect x="-150" y="-150" width="300" height="300" fill="#000"/>';
	// 外缘一圈花边（32 个圆弧），每个花边里一个小圆孔
	s += '<circle r="137" fill="#fff"/>';
	for (const a of around(32)) {
		const [x, y] = polar(136, a);
		s += `<circle cx="${x}" cy="${y}" r="10.5" fill="#fff"/>`;
	}
	for (const a of around(32)) {
		const [x, y] = polar(141, a);
		s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#000"/>`;
	}
	// 一道细环镂空，16 根小筋连着
	s += '<circle r="127.5" fill="none" stroke="#000" stroke-width="4.5"/>';
	for (const a of around(16)) s += `<rect x="124" y="-2" width="8" height="4" fill="#fff" transform="rotate(${a})"/>`;
	// 中间镂空圆
	s += `<circle r="${inner}" fill="#000"/>`;
	// 锯齿纹：外沿朝里、内沿朝外
	for (const a of around(48)) {
		s += `<path d="M125.5 -3.2L118.5 0L125.5 3.2Z" fill="#000" transform="rotate(${f(a)})"/>`;
		s += `<path d="M${inner - 0.5} -3.2L${inner + 7} 0L${inner - 0.5} 3.2Z" fill="#000" transform="rotate(${f(a)})"/>`;
	}
	// 花带：梅花和叶子交替
	const mid = f((inner + 7 + 118.5) / 2);
	const sc = f(Math.min(1, (118.5 - inner - 7) / 30));
	for (const a of around(8, 22.5)) {
		s += `<g transform="rotate(${a}) translate(${mid} 0) scale(${sc})">`;
		for (let j = 0; j < 5; j++) {
			const [x, y] = polar(6.5, 18 + j * 72);
			s += `<circle cx="${x}" cy="${y}" r="5" fill="#000"/>`;
		}
		s += '<circle r="3.2" fill="#fff"/><circle r="1.4" fill="#000"/></g>';
	}
	for (const a of around(8)) {
		s += `<path d="M-11 0Q0 -6.5 11 0Q0 6.5 -11 0Z" fill="#000" transform="rotate(${a}) translate(${mid} 0) rotate(90) scale(${sc})"/>`;
	}
	if (withXi) s += `<g transform="scale(1.12)">${xi()}</g>`;
	return s;
}

/** 窗花（中间双喜）和相框（中间空着放照片）两个 mask */
export const FLOWER_MASK = cutMask(80, true);
export const RING_MASK = cutMask(96, false);

/**
 * 开屏剪出来的大双喜（单独一个字，不带花边）。
 * XI_MASK：白色 = 字的笔画；XI_SCRAP_MASK：反过来，白色 = 要剪掉的纸（碎片用它挖掉笔画再掉下去）。
 * 长横不伸出去，上横和长横上各剪几个小菱形，像真剪纸。
 */
const BIG = 'translate(0 30) scale(2.4)';
const BIG_SHARED: [number, number, number, number][] = [
	[-50, -52, 100, 6],
	[-54, -5, 108, 6]
];
/** grow > 0 时笔画往外胖一圈、镂空往里缩一圈：垫在碎片下面的字比碎片上挖的洞略大，接缝处不露底色 */
function bigXi(fg: string, bg: string, grow = 0): string {
	const g = grow ? ` stroke="${fg}" stroke-width="${grow * 2}" stroke-linejoin="miter"` : '';
	const R = ([x, y, w, h]: [number, number, number, number]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fg}"${g}/>`;
	const H = ([x, y, w, h]: [number, number, number, number]) =>
		rect([x + grow, y + grow, w - grow * 2, h - grow * 2], bg);
	let s = BIG_SHARED.map(R).join('');
	for (const r of XI_WHITE) s += R(r) + R(mirror(r));
	for (const d of XI_TICKS) s += `<path d="${d}" fill="${fg}"${g}/><path d="${d}" transform="scale(-1 1)" fill="${fg}"${g}/>`;
	for (const r of XI_BLACK) s += H(r) + H(mirror(r));
	const k = 1.8 - grow;
	for (const [x, y] of [[-36, -49], [-20, -49], [20, -49], [36, -49], [-44, -2], [-30, -2], [-6, -2], [6, -2], [30, -2], [44, -2]]) {
		s += `<path d="M${x} ${y - k}L${x + k} ${y}L${x} ${y + k}L${x - k} ${y}Z" fill="${bg}"/>`;
	}
	return s;
}
const box = (c: string) => `<rect x="-150" y="-150" width="300" height="300" fill="${c}"/>`;
export const XI_MASK = box('#000') + `<g transform="${BIG}">${bigXi('#fff', '#000', 0.35)}</g>`;
export const XI_SCRAP_MASK = box('#fff') + `<g transform="${BIG}">${bigXi('#000', '#fff')}</g>`;

/**
 * 折起来的那半张纸（x 0~150）切成 3×4 块不规则碎片，剪刀每剪一下掉一块。
 * 返回每块的 path、剪刀落点（碎片中心）和掉落方向。固定随机种子，服务端每次输出一样。
 */
export interface Scrap {
	d: string;
	x: number;
	y: number;
	dx: number;
	rot: number;
}
export function scraps(): Scrap[] {
	let seed = 7;
	const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
	const xs = [0, 50, 100, 150];
	const ys = [-150, -75, 0, 75, 150];
	const P = ys.map((y, j) =>
		xs.map((x, i) => [
			i === 0 || i === xs.length - 1 ? x : f(x + (rnd() - 0.5) * 26),
			j === 0 || j === ys.length - 1 ? y : f(y + (rnd() - 0.5) * 34)
		])
	);
	const out: Scrap[] = [];
	for (let j = 0; j < ys.length - 1; j++) {
		for (let i = 0; i < xs.length - 1; i++) {
			const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]];
			// 边上剪成锯齿：每条内部边中间加一个折点
			const pts: number[][] = [];
			for (let k = 0; k < 4; k++) {
				const [a, b] = [q[k], q[(k + 1) % 4]];
				pts.push(a);
				const inner = !(
					(a[0] === b[0] && (a[0] === 0 || a[0] === 150)) ||
					(a[1] === b[1] && (a[1] === -150 || a[1] === 150))
				);
				if (inner) {
					// 同一条边两侧的碎片要用同一个折点：按边的端点算偏移，不用随机数
					const [u, v] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a];
					const h = Math.sin(u[0] * 12.9898 + u[1] * 78.233 + v[0] * 37.719 + v[1] * 11.135) * 43758.5453;
					const off = (h - Math.floor(h) - 0.5) * 18;
					const [mx, my] = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
					const len = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
					pts.push([f(mx - ((v[1] - u[1]) / len) * off), f(my + ((v[0] - u[0]) / len) * off)]);
				}
			}
			const cx = f(q.reduce((s, p) => s + p[0], 0) / 4);
			const cy = f(q.reduce((s, p) => s + p[1], 0) / 4);
			out.push({
				d: 'M' + pts.map((p) => p.join(' ')).join('L') + 'Z',
				x: cx,
				y: cy,
				dx: f((rnd() - 0.3) * 160),
				rot: f((rnd() - 0.5) * 140)
			});
		}
	}
	return out;
}
/** 剪刀剪的顺序：左右上下来回跳 */
export const SCRAP_ORDER = [5, 0, 11, 3, 8, 1, 10, 6, 2, 9, 4, 7];
