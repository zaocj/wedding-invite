/**
 * 编辑器能改哪些字段、怎么清洗：服务端保存时用 applyEdits()，编辑器换模板时用 fitTemplate()。
 * 纯函数，不依赖 $env 和 .svelte，前后端和脚本都能 import。
 *
 * 照片字段（MEDIA_FIELDS、gallery）只接受：空、请帖主人「我的照片」库里的键（调用方传 library）、
 * 这份请帖目录下以前上传的键（inv/<请帖id>/photos/…，照片归账号之前的格式）、数据库里原来就有的值。
 * 音乐接受：空、这份请帖目录下上传的（/api/upload-url 签出来的 inv/<请帖id>/music/<12 位随机名>.<扩展名>）、
 * 原来的值、公共曲库（数据库 music_library 表，调用方传 music）里上架的歌。外部网址、别人的文件一律丢掉。
 */
import type { AlbumConfig, Audience, Host, InvitationData, Photo, ScheduleItem } from './types';
import { ALBUM_MAX, ALBUM_STYLES } from './types';
import { TEMPLATE_RULES } from './rules';

/** 单张照片字段 */
export const MEDIA_FIELDS = ['coverPhoto', 'endPhoto', 'groomAvatar', 'brideAvatar'] as const;
type MediaField = (typeof MEDIA_FIELDS)[number];

/** 和 /api/upload-url 生成的对象键格式一致 */
const ownKey = (id: string, dir: 'photos' | 'music', v: string) =>
	v.startsWith(`inv/${id}/${dir}/`) &&
	(dir === 'photos' ? /^[0-9a-f]{12}\.(webp|jpg|png)$/ : /^[0-9a-f]{12}\.(mp3|m4a|aac)$/).test(v.slice(`inv/${id}/${dir}/`.length));

/** 原数据里出现过的所有照片值（旧数据的照片可能是别的命名方式，原样保留没问题） */
function prevMedia(prev: InvitationData): Set<string> {
	const s = new Set<string>();
	for (const k of MEDIA_FIELDS) if (prev[k]) s.add(prev[k] as string);
	for (const p of prev.gallery ?? []) if (p.url) s.add(p.url);
	return s;
}

/** 照片值合法就返回它，不合法返回 undefined */
function photoValue(v: unknown, id: string, known: Set<string>, library: ReadonlySet<string>): string | undefined {
	if (typeof v !== 'string') return undefined;
	if (v === '' || known.has(v) || library.has(v) || ownKey(id, 'photos', v)) return v;
	return undefined;
}

const int = (v: unknown, lo: number, hi: number): number | undefined =>
	typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : undefined;

/** 照片和音乐（规则见文件开头） */
function applyMedia(
	out: InvitationData,
	prev: InvitationData,
	src: Record<string, unknown>,
	invitationId: string,
	library: ReadonlySet<string>,
	music: ReadonlySet<string>
) {
	const known = prevMedia(prev);
	for (const k of MEDIA_FIELDS) {
		if (!(k in src)) continue;
		const v = photoValue(src[k], invitationId, known, library);
		if (v !== undefined) (out as unknown as Record<MediaField, string>)[k] = v;
	}
	if (Array.isArray(src.gallery)) {
		out.gallery = src.gallery
			.slice(0, ALBUM_MAX)
			.filter(isObj)
			.map((x): Photo => {
				const p: Photo = { url: photoValue(x.url, invitationId, known, library) ?? '' };
				const caption = str(x.caption, 80);
				const title = str(x.title, 20);
				const date = str(x.date, 20);
				if (caption) p.caption = caption;
				if (title) p.title = title;
				if (date) p.date = date;
				const w = int(x.width, 1, 20000);
				const h = int(x.height, 1, 20000);
				if (w && h) {
					p.width = w;
					p.height = h;
				}
				return p;
			});
	}
	if (typeof src.music === 'string') {
		const m = src.music;
		if (m === '' || m === prev.music || music.has(m) || ownKey(invitationId, 'music', m)) out.music = m;
	}
}

/** 可编辑的单行 / 多行文字字段 → 最多多少个字 */
export const TEXT_FIELDS = {
	groom: 20,
	bride: 20,
	date: 40,
	city: 20,
	venue: 60,
	address: 120,
	phoneGroom: 20,
	phoneBride: 20,
	seal: 8,
	lunar: 30,
	receptionTime: 5,
	tagline: 40,
	coverSubtitle: 30,
	thanksTitle: 30,
	thanksText: 500,
	shareTitle: 60,
	shareDescription: 120,
	musicTitle: 60
} as const satisfies Partial<Record<keyof InvitationData, number>>;

/** 婚礼时间：ISO 8601 且带时区（编辑器统一写成 +08:00） */
const DATE_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max: number): string | undefined =>
	typeof v === 'string' ? v.replace(/\r\n?/g, '\n').slice(0, max) : undefined;

/** 字符串数组（按行的文案）：最多 maxLines 行，每行最多 maxLen 字；空行保留，渲染时由 normalize() 去掉 */
function lines(v: unknown, maxLines: number, maxLen: number): string[] | undefined {
	if (!Array.isArray(v)) return undefined;
	return v.slice(0, maxLines).map((x) => str(x, maxLen) ?? '');
}

/**
 * 把编辑器提交的 data 合并到数据库里原来的 data 上：只认识的字段、只认对的类型，超长截断。
 * 不认识的字段、类型不对的值直接忽略（保留原值），不报错，避免自动保存时打断用户。
 */
export function applyEdits(
	templateId: string,
	prev: InvitationData,
	input: unknown,
	invitationId: string,
	/** 请帖主人「我的照片」库里的所有键 */
	library: ReadonlySet<string> = new Set(),
	/** 公共曲库里上架的歌的键 */
	music: ReadonlySet<string> = new Set()
): InvitationData {
	const src = isObj(input) ? input : {};
	const out: InvitationData = { ...prev };
	const target = out as unknown as Record<string, unknown>;

	for (const [k, max] of Object.entries(TEXT_FIELDS)) {
		const v = str(src[k], max);
		if (v !== undefined) target[k] = v.trim() === '' ? '' : v;
	}
	if (out.date && !DATE_RE.test(out.date)) out.date = prev.date ?? '';
	if (out.receptionTime && !/^([01]\d|2[0-3]):[0-5]\d$/.test(out.receptionTime)) out.receptionTime = prev.receptionTime ?? '';

	const letter = lines(src.letter, 20, 200);
	if (letter) out.letter = letter;
	const announcement = lines(src.announcement, 10, 100);
	if (announcement) out.announcement = announcement;

	if (Array.isArray(src.schedule)) {
		out.schedule = src.schedule
			.slice(0, 12)
			.filter(isObj)
			.map((x): ScheduleItem => {
				const item: ScheduleItem = { time: str(x.time, 5) ?? '', title: str(x.title, 30) ?? '' };
				const note = str(x.note, 40);
				if (note?.trim()) item.note = note;
				return item;
			});
	}
	if (Array.isArray(src.hosts)) {
		out.hosts = src.hosts
			.slice(0, 6)
			.filter(isObj)
			.map((x): Host => ({ label: str(x.label, 10) ?? '', name: str(x.name, 20) ?? '' }));
	}
	if (typeof src.rsvp === 'boolean') out.rsvp = src.rsvp;
	if (typeof src.autoScroll === 'boolean') out.autoScroll = src.autoScroll;
	if ('album' in src) out.album = sanitizeAlbum(src.album);
	applyMedia(out, prev, src, invitationId, library, music);
	if (src.audience === 'couple' || src.audience === 'groom-parents' || src.audience === 'bride-parents') {
		out.audience = src.audience;
	}
	return fitTemplate(templateId, out);
}

const num = (v: unknown, lo: number, hi: number): number | undefined =>
	typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : undefined;
const bool = (v: unknown): boolean | undefined => (typeof v === 'boolean' ? v : undefined);

/**
 * 相册展示方式（字段含义见 types.ts 的 AlbumConfig）：只保留取值合法的参数，不合法的去掉（= 用默认值）。
 * 返回 undefined = 不写 album，模板用原来的轮播。
 */
export function sanitizeAlbum(v: unknown): AlbumConfig | undefined {
	if (!isObj(v)) return undefined;
	const a: AlbumConfig = {};
	if (typeof v.style === 'string' && (ALBUM_STYLES as readonly string[]).includes(v.style)) a.style = v.style as AlbumConfig['style'];
	const max = num(v.max, 1, ALBUM_MAX);
	if (max !== undefined) a.max = Math.floor(max);
	if (typeof v.autoplay === 'boolean') a.autoplay = v.autoplay;
	else if (num(v.autoplay, 800, 20000) !== undefined) a.autoplay = Math.round(v.autoplay as number);
	a.loop = bool(v.loop);
	a.captions = bool(v.captions);
	a.lightbox = bool(v.lightbox);
	a.hint = bool(v.hint);
	a.parallax = num(v.parallax, 0, 0.6);
	if (v.columns === 2 || v.columns === 3) a.columns = v.columns;
	a.speed = num(v.speed, 10, 120);
	for (const k of Object.keys(a) as (keyof AlbumConfig)[]) if (a[k] === undefined) delete a[k];
	return Object.keys(a).length ? a : undefined;
}

/**
 * 让数据符合模板：发帖视角不在模板支持范围内就换成模板的默认视角；新人自邀不带长辈署名。
 * 换模板时其它已填内容全部保留。
 */
export function fitTemplate(templateId: string, d: InvitationData): InvitationData {
	const audiences: readonly Audience[] = TEMPLATE_RULES[templateId]?.audiences ?? ['couple'];
	const out = { ...d };
	if (!audiences.includes(out.audience ?? 'couple')) out.audience = audiences[0];
	if ((out.audience ?? 'couple') === 'couple') out.hosts = [];
	return out;
}
