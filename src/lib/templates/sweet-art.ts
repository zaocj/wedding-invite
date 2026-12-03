/**
 * 信封甜心模板的占位插画（新人小人儿），移植自原稿「子墨 & 念安 · 婚礼请柬.html」。
 * 原稿在浏览器里拼 SVG，这里在服务端拼好用 {@html} 输出；没传照片时显示。
 * 0 = 首屏拱门，1–6 = 照片墙 6 格（7 张图循环）。
 */
const SK = '#F3CDB5';
const HR = '#4A3330';
const IV = '#FFFBF5';
const BL = '#8296B3';

function bg(a: string, b: string, i: number) {
	const id = `se-g${i}`;
	return `<defs><linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='300' height='400' fill='url(#${id})'/><circle cx='150' cy='150' r='130' fill='#fff' opacity='.28'/>`;
}
function hd(x: number, y: number, r: number, f: boolean) {
	return `<circle cx='${x}' cy='${y - r * 0.12}' r='${r * 1.08}' fill='${HR}'/>` + (f ? `<circle cx='${x}' cy='${y + r * 0.1}' r='${r * 0.92}' fill='${SK}'/>` : '');
}
function nk(x: number, y: number, r: number) {
	return `<rect x='${x - r * 0.3}' y='${y + r * 0.6}' width='${r * 0.6}' height='${r * 0.9}' fill='${SK}'/>`;
}
function man(x: number, y: number, r: number, w: number, c: string, bk = false) {
	return (
		nk(x, y, r) +
		`<path d='M${x - w} 400V${y + r * 2.1}Q${x - w} ${y + r * 1.3} ${x} ${y + r * 1.3}Q${x + w} ${y + r * 1.3} ${x + w} ${y + r * 2.1}V400Z' fill='${c}'/>` +
		(bk ? '' : `<path d='M${x - r * 0.5} ${y + r * 1.3}L${x} ${y + r * 2.7}L${x + r * 0.5} ${y + r * 1.3}Z' fill='${IV}'/>`) +
		hd(x, y, r, !bk)
	);
}
function lady(x: number, y: number, r: number, w: number, vl: boolean, bk = false) {
	return (
		(vl ? `<path d='M${x} ${y - r * 1.3}Q${x - r * 3.2} ${y + r * 1.6} ${x - r * 3} 400H${x + r * 3}Q${x + r * 3.2} ${y + r * 1.6} ${x} ${y - r * 1.3}Z' fill='#fff' opacity='.5'/>` : '') +
		nk(x, y, r) +
		`<path d='M${x - w} 400V${y + r * 2.1}Q${x - w} ${y + r * 1.4} ${x - r * 0.8} ${y + r * 1.35}Q${x} ${y + r * 2} ${x + r * 0.8} ${y + r * 1.35}Q${x + w} ${y + r * 1.4} ${x + w} ${y + r * 2.1}V400Z' fill='${IV}'/>` +
		hd(x, y, r, !bk) +
		(bk ? `<circle cx='${x}' cy='${y - r * 1.05}' r='${r * 0.42}' fill='${HR}'/>` : '')
	);
}
function fig(x: number, y: number, s: number, c: string, dr = false) {
	return (
		(dr
			? `<path d='M${x} ${y - s * 4.3}L${x - s * 1.8} ${y}H${x + s * 1.8}Z' fill='${IV}'/>`
			: `<rect x='${x - s * 0.9}' y='${y - s * 4.3}' width='${s * 1.8}' height='${s * 4.3}' rx='${s * 0.4}' fill='${c}'/>`) +
		hd(x, y - s * 5.2, s * 0.7, true)
	);
}

/** SVG 内部内容（外层 <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"> 由模板写） */
export const SWEET_ART: string[] = [
	bg('#F9D9DF', '#F0B0BF', 0) + man(112, 178, 38, 82, BL) + lady(190, 186, 36, 78, true),
	bg('#FBE3CF', '#F5C4A5', 1) + man(150, 170, 48, 120, '#7A8CA8'),
	bg('#E3EEDD', '#BCD4B5', 2) + lady(150, 170, 46, 112, true),
	bg('#FDF0C8', '#CFE2C9', 3) + `<rect y='300' width='300' height='100' fill='#B7D3AE' opacity='.7'/>` + fig(128, 330, 14, BL) + fig(172, 330, 14, '', true),
	bg('#F9CFD6', '#E9A0B1', 4) + `<g transform='rotate(-5 150 330)'>` + man(132, 178, 40, 92, BL) + lady(190, 174, 38, 84, true) + `</g>`,
	bg('#FBD3BF', '#F0AF98', 5) + man(118, 195, 40, 90, BL, true) + lady(188, 200, 36, 82, false, true),
	bg('#DDE4F3', '#B7C4E0', 6) + man(122, 176, 40, 88, '#6F7F95') + lady(186, 180, 38, 84, true)
];
