/**
 * 日期文案。直接从 ISO 字符串里取「当地时间」的年月日时分，
 * 不经过 Date 的时区换算 —— 服务器在 UTC 也不会把日期算错。
 */
const WEEK_ZH = '日一二三四五六';
const WEEK_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const CN_DIGIT = '〇一二三四五六七八九';

function cnNumber(n: number): string {
	// 1-31 → 一 … 三十一
	if (n <= 10) return n === 10 ? '十' : CN_DIGIT[n];
	const t = Math.floor(n / 10);
	const u = n % 10;
	return (t === 1 ? '' : CN_DIGIT[t]) + '十' + (u ? CN_DIGIT[u] : '');
}

const pad = (n: number) => String(n).padStart(2, '0');

export interface DateParts {
	Y: number;
	M: number;
	D: number;
	H: number;
	MI: string;
	/** 0=周日 */
	wd: number;
}

export function parseDate(iso: string): DateParts | null {
	const m = iso.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/);
	if (!m) return null;
	const [Y, M, D, H] = [+m[1], +m[2], +m[3], +m[4]];
	return { Y, M, D, H, MI: m[5], wd: new Date(Date.UTC(Y, M - 1, D)).getUTCDay() };
}

/** '17:18' 或 H/MI → '下午 5:18' */
export function clock12(H: number, MI: string): string {
	return (H < 12 ? '上午 ' : '下午 ') + (H % 12 || 12) + ':' + MI;
}

export function dateTexts(iso: string) {
	const p = parseDate(iso);
	if (!p) {
		return {
			dateShort: '', yearWk: '', dateZh: '', dateEn: '', dateDot: '', timeZh: '', monthZh: '', day: '',
			weekShort: '', dateCn: '', monthDayZh: '', dateYMD: '', weekZh: '', hm: '', Y: 0, M: 0, D: 0
		};
	}
	const { Y, M, D, H, MI, wd } = p;
	return {
		Y,
		M,
		D,
		/** 5.1 */
		dateShort: `${M}.${D}`,
		/** 2027 SAT */
		yearWk: `${Y} ${WEEK_EN[wd]}`,
		/** 2027年5月1日 星期六 */
		dateZh: `${Y}年${M}月${D}日 星期${WEEK_ZH[wd]}`,
		/** 2027年5月1日 */
		dateYMD: `${Y}年${M}月${D}日`,
		/** 星期六 */
		weekZh: `星期${WEEK_ZH[wd]}`,
		/** 17:18 */
		hm: `${pad(H)}:${MI}`,
		/** 2027.05.01 */
		dateEn: `${Y}.${pad(M)}.${pad(D)}`,
		dateDot: `${Y}.${pad(M)}.${pad(D)}`,
		/** 下午 5:18（17:18） */
		timeZh: `${clock12(H, MI)}（${H}:${MI}）`,
		/** 五月 */
		monthZh: cnNumber(M) + '月',
		/** 1 */
		day: String(D),
		/** 周六 */
		weekShort: '周' + WEEK_ZH[wd],
		/** 二〇二七年五月一日 */
		dateCn:
			String(Y).split('').map((c) => CN_DIGIT[+c]).join('') + '年' + cnNumber(M) + '月' + cnNumber(D) + '日',
		/** 五月一日 */
		monthDayZh: cnNumber(M) + '月' + cnNumber(D) + '日'
	};
}

/** 某年某月的日历格子（周一开头），空位为 null */
export function monthGrid(Y: number, M: number): (number | null)[] {
	if (!Y || !M) return [];
	const first = (new Date(Date.UTC(Y, M - 1, 1)).getUTCDay() + 6) % 7;
	const days = new Date(Date.UTC(Y, M, 0)).getUTCDate();
	return [...Array.from({ length: first }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

/** 高德地图搜索链接（微信里能直接打开）；给了城市会搜得更准 */
export function amapUrl(keyword: string, city = ''): string {
	return (
		'https://uri.amap.com/search?keyword=' +
		encodeURIComponent(keyword) +
		(city ? '&city=' + encodeURIComponent(city) : '')
	);
}

/** 照片占位的渐变色，循环取 */
export const TONES: [string, string][] = [
	['#F1E3CF', '#D2B79A'],
	['#F0D6D0', '#D6A99E'],
	['#DDE5D3', '#A9BC9E'],
	['#F4E3B8', '#D9B77A'],
	['#D6E0EC', '#9FB4CB'],
	['#EBD7E0', '#C69EB1']
];
