/**
 * 模板里用到的线性图标（来自 Lucide，ISC 协议），只存 <svg> 内部的内容。
 * 用法：<svg viewBox="0 0 24 24" class="ic">{@html ICONS.heart}</svg>
 * 内容都是写死的常量，所以 {@html} 是安全的；不要把用户数据放进来。
 */
export const ICONS = {
	heart:
		'<path fill="currentColor" stroke="none" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
	chevronDown: '<path d="m6 9 6 6 6-6"/>',
	chevronLeft: '<path d="m15 18-6-6 6-6"/>',
	chevronRight: '<path d="m9 18 6-6-6-6"/>',
	arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
	calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
	clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
	mapPin:
		'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
	navigation: '<path d="M3 11 22 2l-9 19-2-8z"/>',
	music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
	pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
	play: '<path d="M6 3 20 12 6 21z"/>'
} as const;
