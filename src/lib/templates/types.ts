/**
 * 所有模板共用的数据结构 —— 存在 invitations.data（JSON）里。
 * 新增字段时：保持可选（?），并在 normalize() 里给默认值，老数据就不用迁移。
 */
export interface Photo {
	/** COS 对象键（如 inv/<请帖id>/photos/a.webp）；旧数据可能是完整网址；空字符串 = 还没上传，模板显示占位色块 */
	url: string;
	caption?: string;
	/** 原图宽高（导入/上传时读出来），页面可以提前占位 */
	width?: number;
	height?: number;
}

export interface ScheduleItem {
	time: string; // '16:30'
	title: string; // '迎宾签到'
}

/** 谁发出的请帖：新人自己，或男方/女方父母（父母版模板用） */
export type Audience = 'couple' | 'groom-parents' | 'bride-parents';

/** 署名的长辈，如 { label: '父亲', name: '林建国' } */
export interface Host {
	label: string;
	name: string;
}

export interface InvitationData {
	groom: string;
	bride: string;
	/** 婚礼开始时间，ISO 8601 且必须带时区，例如 '2027-05-01T17:18:00+08:00' */
	date: string;
	/** 城市，如 '杭州'（花园模板首屏/页脚会用到；中式红模板用于高德导航） */
	city?: string;
	venue: string;
	address: string;
	phoneGroom?: string;
	phoneBride?: string;
	/** 背景音乐的 COS 对象键。媒体字段都存对象键，渲染时用 $lib/media 的 withMedia() 换成网址 */
	music?: string;
	/** 信封模板蜡封上的字，建议两人姓名首字母，如 'Z&N'；不填用两人名字首字 */
	seal?: string;
	/** 邀请信正文，按行写；不填用模板自带文案 */
	letter?: string[];
	/** 首屏/开屏大图 */
	coverPhoto?: string;
	/** 结尾照片 */
	endPhoto?: string;
	/** 照片墙。拍立得用前 6 张，信封用前 4 张，花园用前 6 张，中式红用前 12 张 */
	gallery: Photo[];
	/** 当天流程 */
	schedule: ScheduleItem[];

	// ---- 以下字段由中式红模板（couple-classic / parents-classic）使用 ----
	/** 发请帖的人，默认 'couple'；父母版模板据此决定称呼（儿子/儿媳 或 女儿/女婿） */
	audience?: Audience;
	/** 父母版署名的长辈；女方父母版按惯例不公开父母姓名，可以留空 */
	hosts?: Host[];
	/** 农历日期文案，如 '农历四月十五' */
	lunar?: string;
	/** 迎宾时间 'HH:MM'；不填就只显示开席时间（= date 里的时间） */
	receptionTime?: string;
	/** 新郎、新娘头像（新人版的人物卡片） */
	groomAvatar?: string;
	brideAvatar?: string;
	/** 首屏标语，如 '佳期已定 · 敬候佳音' */
	tagline?: string;
	/** 父母版开屏信封称呼副标题，如 '爱子囍儿媳新婚之喜'；不填按 audience 自动兜底 */
	coverSubtitle?: string;
	/** 宣告语，每行一句；不填用模板自带文案 */
	announcement?: string[];
	/** 结尾致谢标题和正文（正文可含换行） */
	thanksTitle?: string;
	thanksText?: string;
	/** 微信分享图的 COS 对象键（分享卡片在上线阶段接入） */
	shareImage?: string;
	/** 是否开启页面自动滚动，默认 true（80 px/秒）；写 false 取消滚动，写正数可自定义速度（px/秒） */
	autoScroll?: boolean | number;
	/** 是否显示出席回执表单，默认 true；写 false 隐藏并关闭回执提交 */
	rsvp?: boolean;
}

/** 模板组件统一的 props */
export interface TemplateProps {
	data: InvitationData;
	/** 回执要关联的请帖 id；编辑器预览时可不传 */
	invitationId?: string;
	/** 编辑器里实时预览：不渲染开屏和音乐按钮，内容直接可见 */
	preview?: boolean;
}

/** 给缺省字段补默认值，模板里就不用到处判空 */
export function normalize(d: Partial<InvitationData>): InvitationData {
	return {
		groom: d.groom ?? '',
		bride: d.bride ?? '',
		date: d.date ?? '',
		city: d.city ?? '',
		venue: d.venue ?? '',
		address: d.address ?? '',
		phoneGroom: d.phoneGroom ?? '',
		phoneBride: d.phoneBride ?? '',
		music: d.music ?? '',
		seal: d.seal ?? '',
		letter: d.letter?.filter((l) => l.trim()) ?? [],
		coverPhoto: d.coverPhoto ?? '',
		endPhoto: d.endPhoto ?? '',
		gallery: d.gallery ?? [],
		schedule: d.schedule ?? [],
		audience: d.audience ?? 'couple',
		hosts: d.hosts?.filter((h) => h.name.trim()) ?? [],
		lunar: d.lunar ?? '',
		receptionTime: d.receptionTime ?? '',
		groomAvatar: d.groomAvatar ?? '',
		brideAvatar: d.brideAvatar ?? '',
		tagline: d.tagline ?? '',
		coverSubtitle: d.coverSubtitle ?? '',
		announcement: d.announcement?.filter((l) => l.trim()) ?? [],
		thanksTitle: d.thanksTitle ?? '',
		thanksText: d.thanksText ?? '',
		shareImage: d.shareImage ?? '',
		autoScroll: d.autoScroll ?? true,
		rsvp: d.rsvp ?? true
	};
}

/** 供模板挂到根节点 data-autoscroll 上：默认开启（80 px/s），autoScroll 为 false 或编辑器预览时返回 undefined */
export function autoScrollAttr(v: InvitationData['autoScroll'], preview: boolean): string | undefined {
	if (preview || v === false) return undefined;
	if (v === undefined || v === true) return '80';
	return typeof v === 'number' && Number.isFinite(v) && v > 0 ? String(v) : undefined;
}
