/** 回执查看页的纯函数：相似名字、表格导出。不依赖 $env，脚本里也能用。 */

export interface RsvpRow {
	name: string;
	attending: boolean;
	guests: number;
	message: string | null;
	/** 毫秒时间戳 */
	at: number;
}

const TIME_FMT = new Intl.DateTimeFormat('zh-CN', {
	timeZone: 'Asia/Shanghai',
	month: 'numeric',
	day: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	hour12: false
});
const FULL_FMT = new Intl.DateTimeFormat('zh-CN', {
	timeZone: 'Asia/Shanghai',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hour12: false
});

/** 北京时间「12/3 14:05」 */
export const shortTime = (ms: number) => TIME_FMT.format(ms);
/** 北京时间「2026/12/03 14:05」，导出用 */
export const fullTime = (ms: number) => FULL_FMT.format(ms);

/** 去掉空白、括号里的备注和「一家 / 全家 / 夫妇 / 及家人 / 等3人」之类的后缀，用来找可能重复的名字 */
export function nameBase(name: string): string {
	return name
		.replace(/\s+/g, '')
		.replace(/[（(].*?[)）]/g, '')
		.replace(/(一家人|一家|全家|夫妇|夫妻|两口子|及家人|和家人|与家人|家人|等\d*人|们)$/, '')
		.toLowerCase();
}

/**
 * 可能重复的名字：去后缀后相同，或者一个包含另一个（至少 2 个字）。
 * 例：「张三」和「张三一家」、「李四」和「李四 夫妇」。返回 名字 → 和它相似的其它名字。
 */
export function similarNames(names: string[]): Map<string, string[]> {
	const bases = names.map(nameBase);
	const out = new Map<string, string[]>();
	for (let i = 0; i < names.length; i++) {
		for (let j = i + 1; j < names.length; j++) {
			const a = bases[i];
			const b = bases[j];
			if (!a || !b) continue;
			const hit = a === b || (Math.min(a.length, b.length) >= 2 && (a.includes(b) || b.includes(a)));
			if (!hit) continue;
			out.set(names[i], [...(out.get(names[i]) ?? []), names[j]]);
			out.set(names[j], [...(out.get(names[j]) ?? []), names[i]]);
		}
	}
	return out;
}

const HEAD = ['姓名', '是否出席', '人数', '留言', '提交时间（北京时间）'];
const cells = (r: RsvpRow) => [r.name, r.attending ? '出席' : '不出席', String(r.guests), r.message ?? '', fullTime(r.at)];

/** 制表符分隔：粘贴到 Excel / WPS / 腾讯文档会自动分列 */
export function toTsv(rows: RsvpRow[]): string {
	const clean = (s: string) => s.replace(/[\t\r\n]+/g, ' ');
	return [HEAD, ...rows.map(cells)].map((r) => r.map(clean).join('\t')).join('\n');
}

/** CSV，带 BOM，Excel 直接打开不乱码 */
export function toCsv(rows: RsvpRow[]): string {
	const q = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
	return '﻿' + [HEAD, ...rows.map(cells)].map((r) => r.map(q).join(',')).join('\r\n');
}
