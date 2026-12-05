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

/** 双喜字：白色笔画，口字里面挖黑 */
function xi(): string {
	let s = XI_SHARED.map((r) => rect(r, '#fff')).join('');
	for (const r of XI_WHITE) s += rect(r, '#fff') + rect(mirror(r), '#fff');
	for (const d of XI_TICKS) s += `<path d="${d}" fill="#fff"/><path d="${d}" transform="scale(-1 1)" fill="#fff"/>`;
	for (const r of XI_BLACK) s += rect(r, '#000') + rect(mirror(r), '#000');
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
