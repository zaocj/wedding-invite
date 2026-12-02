<!--
  相册的新交互样式（所有模板共用）：timeline 时间轴故事 / stack 卡片堆叠 / parallax 滚动视差 / masonry 瀑布流 / filmstrip 胶片条。
  carousel（轮播）仍由各模板自己渲染，保持原样。用哪种由请帖 data.album.style 决定，见 types.ts 的 AlbumConfig。
  交互在 src/lib/scripts/invite.js：[data-stack]（卡片堆叠）、[data-parallax]（滚动视差）、[data-filmstrip]（胶片条自动滚动）、
  [data-lightbox] 里的 [data-lb]（点开全屏大图）、.rv（逐条出现）。
  配色和字体通过 CSS 变量从模板传入（theme 属性），不写死：
    --al-ink 正文色  --al-muted 次要文字  --al-accent 强调色（线、圆点、日期）
    --al-card 卡片底色  --al-card-ink / --al-card-accent 卡片上的文字色 / 日期色  --al-font 小标题字体
    --al-gutter 左右留白（模板的相册区本来没有内边距时传，如 '24px'）
-->
<script lang="ts">
	import type { AlbumOptions, Photo } from './types';
	import { TONES } from './format';

	interface Props {
		/** 已经过 withMedia() 的照片（url 是网址），已按 options.max 截好 */
		photos: Photo[];
		options: AlbumOptions;
		/** 模板传入的 CSS 变量，如 '--al-ink:var(--ink);--al-accent:var(--rd)' */
		theme?: string;
		/** 无障碍名称 */
		label?: string;
	}
	let { photos, options, theme = '', label = '婚礼相册' }: Props = $props();

	const n = $derived(photos.length);
	const caps = $derived(options.captions);
	const pad = (v: number) => String(v).padStart(2, '0');
	/** 照片宽高比（宽/高），限制在 0.7–1.3 之间，避免过长过扁；没有宽高时用 4:5 */
	const ratio = (p: Photo) => (p.width && p.height ? Math.min(1.3, Math.max(0.7, p.width / p.height)) : 0.8);
	const tone = (i: number) => `--a:${TONES[i % TONES.length][0]};--b:${TONES[i % TONES.length][1]}`;
	const hasText = (p: Photo) => caps && !!(p.date || p.title || p.caption);
	/** 堆叠初始姿态（无 JS / 编辑器预览时也是一摞），前 4 张可见 */
	const TILT = [0, -3, 2.5, -1.5];
	/** 点开看大图：只给有照片的格子挂 data-lb（序号）和 data-lb-cap（说明） */
	const lb = $derived(options.lightbox);
	/** 至少有一张真照片才提示「看大图」（占位色块点不开） */
	const lbAny = $derived(lb && photos.some((p) => !!p.url));
	const lbCap = (p: Photo) => (caps ? [p.date, p.title, p.caption].filter(Boolean).join(' · ') : '');

	/** 瀑布流：没有宽高时按序号给几种比例，让占位也错落；有宽高时限制在 0.6–1.6 */
	const MS_FALLBACK = [0.75, 1, 0.8, 1.25, 0.7, 0.9];
	const msRatio = (p: Photo, i: number) =>
		p.width && p.height ? Math.min(1.6, Math.max(0.6, p.width / p.height)) : MS_FALLBACK[i % MS_FALLBACK.length];
	/** 按顺序把每张放进当前最矮的一列（服务端算好，不需要 JS，阅读顺序大体从上到下、从左到右） */
	const masonry = $derived.by(() => {
		const cols = Array.from({ length: options.columns }, () => ({ h: 0, items: [] as { p: Photo; i: number }[] }));
		photos.forEach((p, i) => {
			const col = cols.reduce((a, b) => (b.h < a.h - 0.01 ? b : a));
			col.items.push({ p, i });
			col.h += 1 / msRatio(p, i) + (hasText(p) ? 0.3 : 0);
		});
		return cols;
	});
	/** 胶片条：每格高度固定，宽度按照片比例（0.66–1.5） */
	const fsRatio = (p: Photo) => (p.width && p.height ? Math.min(1.5, Math.max(0.66, p.width / p.height)) : 0.8);

	const stackPose = (i: number) => {
		const d = Math.min(i, 3);
		return `transform:translate3d(0,${d * 12}px,0) scale(${1 - d * 0.05}) rotate(${TILT[d]}deg);z-index:${n - i};${i > 3 ? 'opacity:0;' : ''}`;
	};
</script>

{#snippet img(p: Photo, i: number, eager = false)}
	<div
		class={['al-pi', !p.url && 'empty', lb && p.url && 'zoom']}
		style={tone(i)}
		data-lb={lb && p.url ? i : null}
		data-lb-cap={lb && p.url ? lbCap(p) : null}
	>
		{#if p.url}
			<img
				src={p.url}
				alt={p.title || p.caption || `照片 ${i + 1}`}
				width={p.width}
				height={p.height}
				loading={eager ? 'eager' : 'lazy'}
				decoding="async"
				draggable="false"
			/>
		{/if}
	</div>
{/snippet}

{#snippet text(p: Photo, cls: string, withDate = true)}
	<div class={['al-text', cls]}>
		{#if withDate && p.date}<time class="al-date">{p.date}</time>{/if}
		{#if p.title}<h3 class="al-title">{p.title}</h3>{/if}
		{#if p.caption}<p class="al-cap">{p.caption}</p>{/if}
	</div>
{/snippet}

{#if n}
	{#if options.style === 'timeline'}
		<div class="al tl" style={theme} data-lightbox={lb ? '' : null} role="region" aria-label="{label}（时间轴）">
			<ol>
				{#each photos as p, i (i)}
					<li class={['tl-item', 'rv', i % 2 === 1 && 'alt']}>
						<span class="tl-dot" aria-hidden="true"></span>
						{#if caps && p.date}<time class="al-date tl-date">{p.date}</time>{/if}
						<div class="tl-photo" style="aspect-ratio:{ratio(p)}">{@render img(p, i)}</div>
						{#if caps && (p.title || p.caption)}{@render text(p, 'tl-text', false)}{/if}
					</li>
				{/each}
			</ol>
			<span class="tl-end" aria-hidden="true">♡</span>
		</div>
	{:else if options.style === 'stack'}
		<div
			class="al st"
			style={theme}
			data-stack
			data-autoplay={options.autoplay || null}
			data-loop={options.loop ? '' : null}
			role="region"
			aria-label="{label}（卡片堆叠，左右滑动翻看）"
		>
			<div class="st-deck" data-deck>
				{#if !options.loop}
					<button type="button" class="st-replay" data-replay hidden>再看一遍</button>
				{/if}
				{#each photos as p, i (i)}
					<figure class={['st-card', !hasText(p) && 'bare']} data-card style={stackPose(i)} aria-hidden={i > 0}>
						<div class="st-photo">{@render img(p, i, i < 2)}</div>
						{#if hasText(p)}<figcaption>{@render text(p, 'st-text')}</figcaption>{/if}
					</figure>
				{/each}
			</div>
			{#if n > 1}
				<div class="st-bar">
					<button type="button" data-st-prev aria-label="上一张">‹</button>
					<span data-index>01 / {pad(n)}</span>
					<button type="button" data-st-next aria-label="下一张">›</button>
				</div>
				{#if options.hint}<p class="st-hint">左右滑动，翻看下一张</p>{/if}
			{/if}
		</div>
	{:else if options.style === 'parallax'}
		<div
			class="al px"
			style={theme}
			data-parallax={options.parallax}
			data-lightbox={lb ? '' : null}
			role="region"
			aria-label="{label}（滚动浏览）"
		>
			{#each photos as p, i (i)}
				<figure class={['px-item', i % 2 === 1 && 'alt']}>
					<div class="px-frame" style="aspect-ratio:{ratio(p)};--s:{options.parallax}">
						<div class="px-img" data-px>{@render img(p, i)}</div>
					</div>
					{#if hasText(p)}<figcaption class="rv">{@render text(p, 'px-text')}</figcaption>{/if}
				</figure>
			{/each}
		</div>
	{:else if options.style === 'masonry'}
		<div
			class="al ms"
			style="{theme};--cols:{options.columns}"
			data-lightbox={lb ? '' : null}
			role="region"
			aria-label="{label}（瀑布流{lbAny ? '，点照片看大图' : ''}）"
		>
			{#each masonry as col, c (c)}
				<div class="ms-col">
					{#each col.items as { p, i } (i)}
						<figure class="ms-item rv">
							<div class="ms-photo" style="aspect-ratio:{msRatio(p, i)}">{@render img(p, i)}</div>
							{#if hasText(p)}<figcaption>{@render text(p, 'ms-text')}</figcaption>{/if}
						</figure>
					{/each}
				</div>
			{/each}
		</div>
		{#if lbAny && options.hint}<p class="al-hint" style={theme}>轻触照片，查看大图</p>{/if}
	{:else if options.style === 'filmstrip'}
		<div
			class="al fs"
			style={theme}
			data-filmstrip
			data-speed={options.speed || null}
			data-lightbox={lb ? '' : null}
			role="region"
			aria-label="{label}（胶片条，可左右滑动）"
		>
			<div class="fs-strip" data-fs-strip>
				<div class="fs-track">
					{#snippet frame(p: Photo, i: number, clone: boolean)}
						<figure class="fs-frame" data-clone={clone ? '' : null} aria-hidden={clone ? 'true' : null}>
							<div class="fs-photo" style="aspect-ratio:{fsRatio(p)}">{@render img(p, i, !clone && i < 3)}</div>
							<figcaption>
								<span class="fs-no">{pad(i + 1)}A</span>
								{#if caps && (p.date || p.title)}<span class="fs-cap">{[p.date, p.title].filter(Boolean).join(' · ')}</span>{/if}
							</figcaption>
						</figure>
					{/snippet}
					{#each photos as p, i (i)}{@render frame(p, i, false)}{/each}
					{#if options.speed}
						<!-- 自动滚动时再放一份，滚到一半无缝接回开头 -->
						{#each photos as p, i (i)}{@render frame(p, i, true)}{/each}
					{/if}
				</div>
			</div>
		</div>
		{#if options.hint}<p class="al-hint" style={theme}>左右滑动胶片{lbAny ? '，轻触照片看大图' : ''}</p>{/if}
	{/if}
{/if}

<style>
	.al {
		--_ink: var(--al-ink, #3a322b);
		--_muted: var(--al-muted, #8a7a6c);
		--_accent: var(--al-accent, #b3202a);
		--_card: var(--al-card, #fffdf8);
		--_card-ink: var(--al-card-ink, #3a322b);
		--_font: var(--al-font, inherit);
		position: relative;
		width: 100%;
		box-sizing: border-box;
		padding-left: var(--al-gutter, 0px);
		padding-right: var(--al-gutter, 0px);
		color: var(--_ink);
		-webkit-user-select: none;
		user-select: none;
	}

	/* ---------- 公共：照片 + 文字 ---------- */
	.al-pi {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		background: linear-gradient(150deg, var(--a), var(--b));
	}
	.al-pi img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		-webkit-touch-callout: none;
	}
	.al-pi.empty::after {
		content: 'PHOTO';
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: rgba(255, 255, 255, 0.75);
		font: 500 12px/1 sans-serif;
		letter-spacing: 0.3em;
	}
	.al-date {
		display: block;
		color: var(--_accent);
		font-size: 12px;
		letter-spacing: 0.18em;
		line-height: 1.6;
	}
	.al-title {
		margin: 2px 0 0;
		font: 400 20px/1.5 var(--_font);
		letter-spacing: 0.08em;
	}
	.al-cap {
		margin: 4px 0 0;
		color: var(--_muted);
		font-size: 14px;
		line-height: 1.8;
		letter-spacing: 0.05em;
	}

	/* 滚动出现（invite.js 给 .rv 加 .in）；编辑器预览、减少动效时直接显示 */
	.rv {
		opacity: 0;
		transform: translateY(26px);
		transition:
			opacity 0.8s ease-out,
			transform 0.8s ease-out;
	}
	.rv:global(.in),
	:global(.preview) .rv {
		opacity: 1;
		transform: none;
	}

	/* ---------- 时间轴故事 ---------- */
	.tl {
		padding-top: 6px;
		text-align: left;
	}
	.tl ol {
		position: relative;
		margin: 0;
		padding: 0 0 0 34px;
		list-style: none;
	}
	.tl ol::before {
		content: '';
		position: absolute;
		left: 10px;
		top: 6px;
		bottom: 0;
		width: 1px;
		background: linear-gradient(to bottom, transparent, var(--_accent) 24px, var(--_accent) calc(100% - 24px), transparent);
		opacity: 0.55;
	}
	.tl-item {
		position: relative;
		padding-bottom: 42px;
	}
	.tl-dot {
		position: absolute;
		left: -29px;
		top: 4px;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--_accent);
		box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.06);
		box-shadow: 0 0 0 4px color-mix(in srgb, var(--_accent) 18%, transparent);
	}
	.tl-photo {
		width: 100%;
		max-height: 72vh;
		padding: 6px;
		background: var(--_card);
		border-radius: 4px;
		box-shadow: 0 10px 24px -14px rgba(0, 0, 0, 0.45);
		transform: rotate(-0.8deg);
	}
	.tl-item.alt .tl-photo {
		transform: rotate(0.8deg);
	}
	.tl-photo .al-pi {
		border-radius: 2px;
	}
	/* 日期在圆点右侧，照片在日期下方 */
	.tl-date {
		margin: -1px 0 10px;
		font-size: 13px;
	}
	.tl-item :global(.tl-text) {
		margin-top: 14px;
	}
	.tl-end {
		display: block;
		margin: -18px 0 0 3px;
		width: 16px;
		color: var(--_accent);
		font-size: 16px;
		line-height: 1;
		text-align: center;
	}

	/* ---------- 卡片堆叠 ---------- */
	.st {
		padding: 8px 0 4px;
		text-align: center;
	}
	.st-deck {
		position: relative;
		width: 78%;
		max-width: 340px;
		margin: 0 auto 36px;
		aspect-ratio: 3 / 4.4;
		touch-action: pan-y;
	}
	.st-card {
		position: absolute;
		inset: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		padding: 8px 8px 0;
		background: var(--_card);
		color: var(--_card-ink);
		border-radius: 6px;
		box-shadow: 0 14px 30px -16px rgba(0, 0, 0, 0.5);
		transform-origin: 50% 85%;
		transition:
			transform 0.45s cubic-bezier(0.2, 0.7, 0.3, 1),
			opacity 0.45s ease;
		will-change: transform;
		cursor: grab;
	}
	.st-photo {
		flex: 1;
		min-height: 0;
		border-radius: 3px;
		overflow: hidden;
	}
	.st-card figcaption {
		flex: none;
		padding: 10px 6px 12px;
	}
	.st-card :global(.st-text .al-date) {
		color: var(--al-card-accent, var(--_accent));
	}
	.st-card :global(.st-text .al-title) {
		font-size: 18px;
	}
	.st-card :global(.st-text .al-cap) {
		color: var(--_card-ink);
		opacity: 0.75;
		font-size: 13px;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.st-card.bare {
		padding-bottom: 8px;
	}
	.st-replay {
		position: absolute;
		inset: 30% 18%;
		border: 1px dashed var(--_accent);
		border-radius: 8px;
		background: transparent;
		color: var(--_accent);
		font: inherit;
		font-size: 15px;
		letter-spacing: 0.2em;
	}
	.st-replay[hidden] {
		display: none;
	}
	.st-bar {
		display: inline-flex;
		align-items: center;
		gap: 18px;
		color: var(--_muted);
		font-size: 13px;
		letter-spacing: 0.15em;
		font-variant-numeric: tabular-nums;
	}
	.st-bar button {
		width: 34px;
		height: 34px;
		border: 1px solid var(--_accent);
		border-radius: 50%;
		background: transparent;
		color: var(--_accent);
		font: 400 22px/1 serif;
		padding: 0 0 3px;
	}
	.st-bar button:active {
		opacity: 0.6;
	}
	.st-hint {
		margin: 6px 0 0;
		color: var(--_muted);
		font-size: 12px;
		letter-spacing: 0.15em;
		opacity: 0.8;
	}

	/* ---------- 滚动视差 ---------- */
	.px {
		display: flex;
		flex-direction: column;
		gap: 44px;
		padding-top: 4px;
		padding-bottom: 4px;
		text-align: left;
	}
	.px-item {
		margin: 0;
		width: 88%;
	}
	.px-item.alt {
		align-self: flex-end;
	}
	.px-frame {
		position: relative;
		overflow: hidden;
		max-height: 75vh;
		border-radius: 4px;
		box-shadow: 0 16px 34px -20px rgba(0, 0, 0, 0.55);
		/* 让 iOS 把裁切区域单独合成，滚动时不闪 */
		transform: translateZ(0);
	}
	.px-img {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(var(--s) * -50%);
		height: calc(100% * (1 + var(--s)));
		will-change: transform;
	}
	.px-item figcaption {
		padding: 14px 4px 0;
	}
	.px-item.alt figcaption {
		text-align: right;
	}

	/* 可点开看大图 */
	.al-pi.zoom {
		cursor: zoom-in;
	}
	.al-hint {
		margin: 14px 0 0;
		color: var(--al-muted, #8a7a6c);
		font-size: 12px;
		letter-spacing: 0.15em;
		text-align: center;
		opacity: 0.85;
	}

	/* ---------- 瀑布流 ---------- */
	.ms {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		text-align: left;
	}
	.ms-col {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.ms-item {
		margin: 0;
		padding: 5px;
		background: var(--_card);
		color: var(--_card-ink);
		border-radius: 4px;
		box-shadow: 0 8px 18px -12px rgba(0, 0, 0, 0.45);
	}
	.ms-photo {
		border-radius: 2px;
		overflow: hidden;
	}
	.ms-item figcaption {
		padding: 6px 3px 3px;
	}
	.ms-item :global(.ms-text .al-date) {
		color: var(--al-card-accent, var(--_accent));
		font-size: 11px;
		letter-spacing: 0.1em;
	}
	.ms-item :global(.ms-text .al-title) {
		font-size: 15px;
		line-height: 1.4;
	}
	.ms-item :global(.ms-text .al-cap) {
		margin-top: 2px;
		color: var(--_card-ink);
		opacity: 0.7;
		font-size: 12px;
		line-height: 1.6;
		letter-spacing: 0.02em;
	}
	.ms-col:nth-child(2) {
		margin-top: 28px;
	}

	/* ---------- 胶片条 ---------- */
	.fs-strip {
		overflow-x: auto;
		overflow-y: hidden;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
		overscroll-behavior-x: contain;
		border-radius: 3px;
		box-shadow: 0 14px 28px -18px rgba(0, 0, 0, 0.6);
	}
	.fs-strip::-webkit-scrollbar {
		display: none;
	}
	.fs-track {
		display: flex;
		width: max-content;
		gap: 10px;
		padding: 28px 10px;
		/* 上下两排齿孔跟着胶片一起走 */
		background:
			repeating-linear-gradient(90deg, transparent 0 8px, rgba(255, 246, 228, 0.85) 8px 18px, transparent 18px 26px) 0 9px / 100% 10px no-repeat,
			repeating-linear-gradient(90deg, transparent 0 8px, rgba(255, 246, 228, 0.85) 8px 18px, transparent 18px 26px) 0 calc(100% - 9px) / 100% 10px no-repeat,
			#1f1b18;
	}
	.fs-frame {
		flex: none;
		display: flex;
		flex-direction: column;
		margin: 0;
	}
	.fs-photo {
		height: 190px;
		border-radius: 2px;
		overflow: hidden;
		filter: sepia(0.12) contrast(1.02);
	}
	.fs-frame figcaption {
		display: flex;
		gap: 8px;
		align-items: baseline;
		width: 0;
		min-width: 100%;
		padding-top: 7px;
		color: rgba(255, 238, 210, 0.85);
		font-size: 11px;
		line-height: 1.4;
		letter-spacing: 0.08em;
		white-space: nowrap;
	}
	.fs-no {
		flex: none;
		color: #e9a13b;
		font: 600 10px/1.4 ui-monospace, Menlo, monospace;
		letter-spacing: 0.05em;
	}
	.fs-cap {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	@media (prefers-reduced-motion: reduce) {
		.rv {
			opacity: 1;
			transform: none;
		}
		.st-card {
			transition: none;
		}
	}
</style>
