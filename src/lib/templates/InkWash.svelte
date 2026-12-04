<!--
  水墨东方 · 宣纸、远山、竖排毛笔字、一方朱印
  开屏「轻触展卷」：朱印盖下，整幅立轴向上卷起（src/lib/scripts/ink-wash.js），公共交互在 src/lib/scripts/invite.js。
  字体：马善政楷书（标题、姓名）+ 思源宋体（正文），都是 COS 上已托管的切片。
  没有照片时，立轴和画卷里画一幅水墨山水代替占位色块。
  JS 运行时才加的 class（open / go / in / shown / lock / on / has）写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/ink-wash.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 横向手卷（轮播），最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	/** 二〇二七年 / 五月一日 */
	const yearCn = $derived(t.dateCn ? t.dateCn.split('年')[0] + '年' : '');
	/** 朱印上的字：填了 seal 用 seal（最多 4 个字），否则「囍」 */
	const seal = $derived((data.seal || '囍').slice(0, 4));
	/** 结尾的姓名章：新郎名在右、新娘名在左（竖排从右往左读） */
	const nameSeal = $derived([data.groom, data.bride].filter(Boolean));
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 行礼`].filter(Boolean).join(' · ')
	);

	const letter = $derived(
		data.letter?.length
			? data.letter
			: ['执子之手，与子偕老。', `谨定于${t.dateCn || '良辰吉日'}，`, '举行婚礼，敬备喜筵。', '恭请阁下拨冗光临，', '共证良缘。']
	);
	/** 正文竖排读起来最有味道，但太长的信竖排会横向溢出：超过 120 字改为横排 */
	const vertical = $derived(letter.join('').length <= 120);

	/** 小节编号按实际出现的小节依次排：壹 贰 叁 … */
	const NUM = '壹贰叁肆伍陆柒捌';
	const sections = $derived(
		[
			'letter',
			'day',
			gallery.length ? 'album' : '',
			'venue',
			data.schedule.length ? 'flow' : '',
			data.rsvp ? 'rsvp' : ''
		].filter(Boolean)
	);
	const no = (k: string) => NUM[sections.indexOf(k)] ?? '';

	const fontLinks = fontCssUrls(['ma-shan-zheng', 'noto-serif-sc']);
	const icp = icpNumber();
</script>

<svelte:head>
	<!-- 标题、描述和分享 meta 在 $lib/ShareHead.svelte（请帖页统一输出） -->
	{#each fontLinks as href (href)}
		<link rel="stylesheet" {href} />
	{/each}
	{#if !preview}
		<script src={inviteJs} defer></script>
		<script src={coverJs} defer></script>
	{/if}
</svelte:head>

{#snippet hills(cls: string)}
	<svg class={cls} viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
		<use href="#iw-hills" />
	</svg>
{/snippet}

{#snippet painting()}
	<!-- 没有照片时的水墨小品：月、远山、两只飞鸟 -->
	<svg class="paint" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
		<rect width="300" height="400" fill="#efe8da" />
		<circle cx="196" cy="118" r="46" fill="url(#iw-moon)" />
		<path d="M84 92 q6 -5 12 0 q6 -5 12 0 M118 112 q4 -3 8 0 q4 -3 8 0" fill="none" stroke="#3b3833" stroke-width="1.6" stroke-linecap="round" />
		<use href="#iw-hills" x="-70" y="196" width="440" height="210" />
	</svg>
{/snippet}

{#snippet stroke()}
	<svg class="stk" viewBox="0 0 240 12" aria-hidden="true"><path d="M2 7 C 50 2, 150 10, 238 4 L 238 6.5 C 150 12, 60 6.5, 2 9.5 Z" /></svg>
{/snippet}

{#snippet head(k: string, title: string)}
	<header class="hd rv">
		<span class="no">{no(k)}</span>
		<h2>{title}</h2>
		{@render stroke()}
	</header>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	<svg width="0" height="0" style="position:absolute" aria-hidden="true">
		<defs>
			<linearGradient id="iw-g1" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#b9b2a3" stop-opacity=".75" /><stop offset="1" stop-color="#b9b2a3" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="iw-g2" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#7d776b" stop-opacity=".8" /><stop offset=".9" stop-color="#7d776b" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="iw-g3" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#2f2c28" stop-opacity=".9" /><stop offset=".85" stop-color="#2f2c28" stop-opacity="0" />
			</linearGradient>
			<radialGradient id="iw-moon">
				<stop offset=".55" stop-color="#e2d6bf" /><stop offset="1" stop-color="#e2d6bf" stop-opacity="0" />
			</radialGradient>
			<filter id="iw-soft" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
		</defs>
		<symbol id="iw-hills" viewBox="0 0 400 170">
			<path filter="url(#iw-soft)" fill="url(#iw-g1)" d="M0 96 Q34 58 70 80 Q104 30 150 70 Q180 52 206 66 Q252 12 300 62 Q342 46 400 76 L400 170 L0 170Z" />
			<path fill="url(#iw-g2)" d="M0 124 Q46 88 96 110 Q140 72 192 104 Q236 86 276 104 Q330 74 400 112 L400 170 L0 170Z" />
			<path fill="url(#iw-g3)" d="M0 150 Q56 116 116 138 Q160 122 210 142 Q268 114 330 140 Q364 132 400 142 L400 170 L0 170Z" />
		</symbol>
	</svg>

	{#if !preview}
		<div id="iw-cv" data-cover role="button" tabindex="0" aria-label="轻触展开请帖">
			<p class="cv-k">谨订嘉礼</p>
			<div class="cv-moon"></div>
			<div class="cv-nm">
				<span>{data.groom}</span>
				<small>与</small>
				<span>{data.bride}</span>
			</div>
			<p class="cv-dt">{t.dateCn}</p>
			<span class="cv-seal">{seal}</span>
			{@render hills('cv-hl')}
			<p class="cv-tap">轻触展卷</p>
			<i class="cv-rod"></i>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<section class="hero">
			<p class="h-k rs" style="--d:.2s">嘉礼 · {t.Y || ''}</p>
			<figure class="axis rs" style="--d:.45s">
				<i class="rod"></i>
				<div class="silk">
					<div class="pic">
						{#if data.coverPhoto}
							<img src={data.coverPhoto} alt="" />
						{:else}
							{@render painting()}
						{/if}
					</div>
				</div>
				<i class="rod"></i>
				<span class="h-seal">{seal}</span>
			</figure>
			<h1 class="h-nm rs" style="--d:.8s"><span>{data.groom}</span><small>与</small><span>{data.bride}</span></h1>
			<p class="h-sub rs" style="--d:1s">谨择吉日 · 敬备喜筵</p>
		</section>

		<section class="blk">
			{@render head('letter', '请柬')}
			<div class={['letter', 'rv', vertical && 'v']}>
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<p class="sign">{data.groom} {data.bride} 敬邀</p>
			</div>
		</section>

		<section class="blk">
			{@render head('day', '吉期')}
			<div class="day rv">
				<p class="d-y">{yearCn}</p>
				<p class="d-md">{t.monthDayZh}</p>
				<p class="d-w">{[t.weekZh, data.lunar].filter(Boolean).join(' · ')}</p>
				{#if timeLine}<p class="d-t">{timeLine}</p>{/if}
			</div>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p class="cdn" data-cd-cells>距吉日尚有<b data-cd="d">--</b>日</p>
				<p class="cdt" data-cd-text data-today="今日大喜 · 恭候光临" data-after="礼成 · 多谢你来"></p>
			</div>
		</section>

		{#if gallery.length}
			<section class="blk gal">
				{@render head('album', '画卷')}
				{#if album.style === 'carousel'}
					<div
						class="scroll rv"
						data-carousel
						data-autoplay={album.autoplay}
						data-lightbox
						role="region"
						aria-label="画卷相册，可左右滑动查看"
					>
						<div class="track" data-track>
							{#each gallery as p, i (i)}
								{@const cap = album.captions ? p.title || p.caption || '' : ''}
								<figure class="pc" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
									<div class="mt">
										<div class="ph">
											{#if p.url}
												<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" draggable="false" />
											{:else}
												{@render painting()}
											{/if}
										</div>
									</div>
									{#if cap}<figcaption>{cap}</figcaption>{/if}
								</figure>
							{/each}
						</div>
						{#if gallery.length > 1}
							<p class="idx"><span data-index>01 / {String(gallery.length).padStart(2, '0')}</span>{#if album.hint}&nbsp;·&nbsp;左右滑动{/if}</p>
						{/if}
					</div>
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="画卷"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--red);--al-card:#efe8da;--al-card-ink:var(--ink);--al-card-accent:var(--red);--al-font:var(--brush)"
					/>
				{/if}
			</section>
		{/if}

		<section class="blk">
			{@render head('venue', '宴设')}
			<div class="ven rv">
				<p class="vn">{data.venue}</p>
				<p class="va">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
				{#if timeLine}<p class="vt">{t.dateYMD} {timeLine}</p>{/if}
				<div class="acts">
					<button class="btn" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn ink" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
				</div>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="blk">
				{@render head('flow', '流程')}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="blk" id="rsvp">
				{@render head('rsvp', '回帖')}
				<form
					class="rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="iw-ok"
					data-ok-yes="{'{name}'}，回帖已收到，{t.monthDayZh}恭候光临"
					data-ok-no="{'{name}'}，心意已领，谢谢你告诉我们"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="iw-n">尊姓大名</label><input id="iw-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="iw-c">同行几位</label>
						<select id="iw-c" name="guests">
							<option value="1">一位</option>
							<option value="2">两位</option>
							<option value="3">三位</option>
							<option value="4">四位</option>
							<option value="5">五位及以上</option>
							<option value="0">此番不克前来</option>
						</select>
					</div>
					<div class="f"><label for="iw-w">留言</label><textarea id="iw-w" name="message" rows="2" maxlength="500"></textarea></div>
					<button class="btn red send" type="submit">呈回帖</button>
				</form>
				<p id="iw-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<p class="end rv">恭候光临</p>
			{#if nameSeal.length}
				<span class="nseal rv">{#each nameSeal as n, i (i)}<b>{n}</b>{/each}</span>
			{/if}
			<small>{t.dateDot}{data.city ? ` · ${data.city}` : ''}</small>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--paper: #f3eee4;
		--paper2: #ebe4d6;
		--ink: #24221e;
		--mute: #6f695e;
		--line: #cdc4b2;
		--red: #a8342a;
		--brush: 'Ma Shan Zheng', 'STXingkai', 'Kaiti SC', 'KaiTi', cursive;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .26 0 0 0 0 .2 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--grain), var(--paper);
		color: var(--ink);
		font: 400 15px/2 var(--serif);
		letter-spacing: 0.08em;
		-webkit-font-smoothing: antialiased;
	}
	:global(body.lock) {
		overflow: hidden;
		height: 100vh;
	}
	* {
		box-sizing: border-box;
		margin: 0;
	}
	main {
		max-width: 480px;
		margin: 0 auto;
		overflow-x: clip;
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	img {
		display: block;
	}

	/* ---------- 开屏：立轴 ---------- */
	#iw-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		background: var(--grain), var(--paper);
		box-shadow: 0 12px 30px rgba(36, 34, 30, 0.25);
		transition: transform 1.2s cubic-bezier(0.65, 0, 0.35, 1);
		will-change: transform;
	}
	#iw-cv:global(.go) {
		transform: translateY(-100%);
		pointer-events: none;
	}
	.cv-k {
		position: absolute;
		top: calc(34px + env(safe-area-inset-top, 0px));
		right: 28px;
		writing-mode: vertical-rl;
		padding: 10px 5px;
		border: 1px solid var(--red);
		color: var(--red);
		font-size: 12px;
		letter-spacing: 0.5em;
		line-height: 1;
	}
	.cv-moon {
		position: absolute;
		left: 50%;
		top: 17%;
		width: 64vw;
		height: 64vw;
		margin-left: -32vw;
		border-radius: 50%;
		background: radial-gradient(circle, rgba(226, 214, 191, 0.6) 0 30%, rgba(226, 214, 191, 0) 68%);
	}
	.cv-nm {
		position: absolute;
		left: 50%;
		top: 21%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: row-reverse;
		align-items: flex-start;
		gap: 8px;
		font: 400 60px/1 var(--brush);
		letter-spacing: 0.16em;
	}
	.cv-nm span {
		writing-mode: vertical-rl;
	}
	.cv-nm span:last-child {
		margin-top: 76px;
	}
	.cv-nm small {
		writing-mode: vertical-rl;
		margin-top: 64px;
		font: 400 16px var(--serif);
		color: var(--mute);
	}
	.cv-dt {
		position: absolute;
		left: 28px;
		top: calc(45px + env(safe-area-inset-top, 0px));
		writing-mode: vertical-rl;
		font-size: 13px;
		letter-spacing: 0.4em;
		color: var(--mute);
	}
	.cv-seal {
		position: absolute;
		left: 50%;
		top: 49%;
		margin-left: -78px;
		width: 34px;
		height: 34px;
		font-size: 20px;
		opacity: 0;
		transform: scale(2.2) rotate(-6deg);
	}
	#iw-cv:global(.open) .cv-seal {
		opacity: 0.9;
		transform: rotate(-1deg);
		transition:
			opacity 0.18s,
			transform 0.38s cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	.cv-hl {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		width: 100%;
		height: 38%;
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(52px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		font-size: 14px;
		letter-spacing: 0.3em;
		padding-left: 0.3em;
		color: #f3eee4;
		animation: breathe 2.4s ease-in-out infinite;
	}
	@keyframes breathe {
		50% {
			opacity: 0.45;
		}
	}
	#iw-cv:global(.open) .cv-tap {
		opacity: 0;
		animation: none;
		transition: opacity 0.3s;
	}
	.cv-rod {
		position: absolute;
		left: -6px;
		right: -6px;
		bottom: 0;
		height: 14px;
		background: linear-gradient(#5a4334, #2a1f18 60%, #1a130f);
		box-shadow: 0 -2px 6px rgba(0, 0, 0, 0.25);
	}

	/* 共用的朱印 */
	.cv-seal,
	.h-seal {
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		border-radius: 2px;
		background: #b04a38;
		color: #f6ece2;
		font: 400 26px/1 var(--brush);
		mix-blend-mode: multiply;
		opacity: 0.9;
	}

	/* ---------- 首屏：立轴 + 姓名 ---------- */
	.rs {
		animation: rise 1.2s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.hero {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		padding: 56px 28px 64px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}
	.h-k {
		font-size: 12px;
		letter-spacing: 0.32em;
		color: var(--mute);
		margin-bottom: 34px;
	}
	.axis {
		position: relative;
		width: min(64%, 270px);
		margin: 0;
		filter: drop-shadow(0 14px 18px rgba(36, 34, 30, 0.16));
	}
	.axis::before {
		/* 挂绳 */
		content: '';
		position: absolute;
		left: 50%;
		top: -30px;
		width: 132px;
		height: 30px;
		margin-left: -66px;
		/* Λ 形：顶点在中间，两端落在天杆两头（渐变 50% 处的线连的是另外两个角，所以方向和直觉相反） */
		background:
			linear-gradient(to top left, transparent calc(50% - 0.6px), #6b5444 50%, transparent calc(50% + 0.6px)) 0 0 / 50% 100% no-repeat,
			linear-gradient(to top right, transparent calc(50% - 0.6px), #6b5444 50%, transparent calc(50% + 0.6px)) 100% 0 / 50% 100% no-repeat;
	}
	.rod {
		display: block;
		height: 8px;
		margin: 0 -10px;
		border-radius: 2px;
		background: linear-gradient(#6a5040, #2c2019 70%);
	}
	.silk {
		padding: 38px 12px 20px;
		background: #e2d5bd;
		box-shadow: inset 0 0 0 1px rgba(110, 90, 60, 0.18);
	}
	.pic {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		background: #efe8da;
		box-shadow: 0 0 0 1px rgba(110, 90, 60, 0.18);
	}
	.pic img,
	.paint,
	.ph img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.h-nm {
		margin-top: 34px;
		display: flex;
		align-items: baseline;
		gap: 16px;
		font: 400 44px/1.2 var(--brush);
		letter-spacing: 0.14em;
		padding-left: 0.14em;
	}
	.h-nm small {
		font: 400 15px var(--serif);
		color: var(--mute);
	}
	.h-sub {
		margin-top: 10px;
		font-size: 14px;
		letter-spacing: 0.28em;
		padding-left: 0.28em;
		color: var(--mute);
	}
	.h-seal {
		position: absolute;
		left: 22px;
		bottom: 50px;
		width: 26px;
		height: 26px;
		font-size: 15px;
	}

	/* ---------- 小节 ---------- */
	.blk {
		position: relative;
		padding: 64px 28px;
		text-align: center;
	}
	.blk + .blk::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		height: 24px;
		border-left: 1px solid var(--line);
	}
	.hd {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 32px;
	}
	.no {
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border: 1px solid currentColor;
		border-radius: 2px;
		color: var(--red);
		font: 400 13px/1 var(--brush);
	}
	.hd h2 {
		margin-top: 12px;
		font: 400 32px/1.3 var(--brush);
		font-weight: 400;
		letter-spacing: 0.12em;
		padding-left: 0.12em;
	}
	.stk {
		width: 40px;
		height: 6px;
		margin-top: 8px;
		fill: var(--ink);
		opacity: 0.35;
	}
	.rv {
		opacity: 0;
		transform: translateY(18px);
		transition:
			opacity 1s ease,
			transform 1s ease;
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}

	/* 请柬：竖排，从右往左读 */
	.letter {
		margin: 0 auto;
		max-width: 26em;
		color: #3a3732;
	}
	.letter p + p {
		margin-top: 6px;
	}
	.letter.v {
		writing-mode: vertical-rl;
		height: 21em;
		width: max-content;
		max-width: 100%;
		margin: 0 auto;
		text-align: start;
		line-height: 2.3;
		letter-spacing: 0.22em;
		overflow-x: auto;
	}
	.letter.v p + p {
		margin-top: 0;
	}
	.sign {
		margin-top: 18px;
		color: var(--red);
		font: 400 19px/1.8 var(--brush);
		letter-spacing: 0.2em;
	}
	.letter.v .sign {
		margin-top: 0;
		padding-top: 8em;
	}

	/* 吉期 */
	.d-y {
		font-size: 14px;
		letter-spacing: 0.3em;
		padding-left: 0.3em;
		color: var(--mute);
	}
	.d-md {
		margin: 4px 0 6px;
		font: 400 52px/1.3 var(--brush);
		letter-spacing: 0.12em;
		padding-left: 0.12em;
	}
	.d-w,
	.d-t {
		font-size: 14px;
		color: var(--mute);
		letter-spacing: 0.2em;
	}
	.cd {
		margin-top: 30px;
	}
	.cdn {
		display: inline-flex;
		align-items: baseline;
		gap: 10px;
		padding: 8px 22px;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
		font-size: 14px;
		letter-spacing: 0.16em;
		color: var(--mute);
	}
	.cdn b {
		font: 400 26px/1 var(--serif);
		color: var(--ink);
		letter-spacing: 0.02em;
	}
	.cdt {
		font: 400 22px var(--brush);
		color: var(--red);
		letter-spacing: 0.2em;
	}

	/* 画卷：横向手卷 */
	.gal {
		padding-left: 0;
		padding-right: 0;
	}
	.scroll {
		position: relative;
		padding: 22px 0 6px;
		background: linear-gradient(var(--paper2), var(--paper2)) 0 0 / 100% calc(100% - 34px) no-repeat;
		border-top: 3px solid #5a4636;
	}
	.scroll::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 28px;
		border-top: 3px solid #5a4636;
	}
	.track {
		position: relative;
		display: flex;
		gap: 18px;
		padding: 0 calc(50% - 115px) 34px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.pc {
		flex: none;
		width: 230px;
		margin: 0;
		display: flex;
		flex-direction: row-reverse;
		align-items: flex-end;
		gap: 8px;
		scroll-snap-align: center;
		transition: opacity 0.5s;
	}
	.scroll:global(.js) .pc {
		opacity: 0.55;
	}
	.scroll:global(.js) .pc:global(.on) {
		opacity: 1;
	}
	.pc[data-lb] {
		cursor: zoom-in;
	}
	.mt {
		flex: 1;
		padding: 10px 10px 18px;
		background: #e2d5bd;
	}
	.ph {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		background: #efe8da;
		box-shadow: 0 0 0 1px rgba(36, 34, 30, 0.3);
	}
	.pc figcaption {
		flex: none;
		writing-mode: vertical-rl;
		max-height: 220px;
		overflow: hidden;
		font: 400 17px/1.2 var(--brush);
		letter-spacing: 0.2em;
		color: #3a3732;
		margin-left: -2px;
	}
	.idx {
		position: relative;
		margin-top: 10px;
		font-size: 12px;
		letter-spacing: 0.16em;
		color: var(--mute);
		line-height: 20px;
	}

	/* 宴设 */
	.vn {
		font: 400 34px/1.4 var(--brush);
		letter-spacing: 0.14em;
		padding-left: 0.14em;
	}
	.va,
	.vt {
		margin-top: 6px;
		font-size: 14px;
		color: var(--mute);
		line-height: 1.8;
	}
	.acts {
		display: flex;
		justify-content: center;
		gap: 12px;
		margin-top: 28px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 24px;
		border: 1px solid rgba(36, 34, 30, 0.55);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font-size: 14px;
		letter-spacing: 0.16em;
		text-decoration: none;
		transition:
			background 0.2s,
			color 0.2s;
	}
	.btn:hover {
		border-color: var(--ink);
		background: rgba(36, 34, 30, 0.05);
	}
	.btn.ink {
		border-color: var(--ink);
	}
	.btn.red {
		border-color: var(--red);
		background: transparent;
		color: var(--red);
	}
	.btn.red:hover {
		background: var(--red);
		color: #f6ece2;
	}
	.btn:focus-visible {
		outline: 2px solid var(--red);
		outline-offset: 3px;
	}
	.btn:disabled {
		opacity: 0.6;
	}

	/* 流程 */
	.flow {
		list-style: none;
		max-width: 236px;
		margin: 0 auto;
		padding: 0;
		text-align: left;
	}
	.flow li {
		display: flex;
		align-items: baseline;
		gap: 18px;
		padding: 14px 0;
		border-bottom: 1px solid rgba(205, 196, 178, 0.6);
	}
	.flow li:first-child {
		border-top: 1px solid rgba(205, 196, 178, 0.6);
	}
	.flow time {
		flex: none;
		width: 56px;
		font-size: 15px;
		letter-spacing: 0.06em;
		color: var(--mute);
	}
	.flow span {
		font: 400 20px/1.4 var(--brush);
		letter-spacing: 0.16em;
	}
	.flow small {
		display: block;
		margin-top: 2px;
		font: 400 13px/1.7 var(--serif);
		color: var(--mute);
		letter-spacing: 0.08em;
	}

	/* 回帖 */
	form {
		display: grid;
		gap: 22px;
		max-width: 320px;
		margin: 0 auto;
		text-align: left;
	}
	.f label {
		display: block;
		font-size: 13px;
		color: var(--mute);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 4px;
		padding: 8px 2px;
		border: 0;
		border-bottom: 1px solid rgba(36, 34, 30, 0.3);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 16px;
		resize: none;
	}
	.f select {
		min-height: 44px;
		/* 仍是原生下拉（宾客回执的规定），只把系统箭头换成细线箭头 */
		-webkit-appearance: none;
		appearance: none;
		padding-right: 20px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%236f695e' stroke-width='1'/%3E%3C/svg%3E") right 2px center / 10px 6px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--red);
		box-shadow: 0 1px 0 var(--red);
	}
	.send {
		margin-top: 6px;
		min-height: 50px;
		font-size: 16px;
		letter-spacing: 0.2em;
	}
	.ok {
		display: none;
		font: 400 24px/1.8 var(--brush);
		color: var(--red);
		letter-spacing: 0.1em;
	}

	/* 结尾 */
	footer {
		padding: 56px 26px 72px;
		text-align: center;
		color: var(--mute);
	}
	.end {
		font: 400 44px/1.4 var(--brush);
		color: var(--ink);
		letter-spacing: 0.3em;
		padding-left: 0.3em;
	}
	.nseal {
		display: inline-flex;
		flex-direction: row-reverse;
		gap: 3px;
		margin: 18px 0 14px;
		padding: 5px;
		border: 1.5px solid var(--red);
		border-radius: 2px;
		color: var(--red);
	}
	.nseal b {
		writing-mode: vertical-rl;
		font: 400 15px/1.05 var(--brush);
		letter-spacing: 0.05em;
	}
	footer small {
		display: block;
		font-size: 12px;
		letter-spacing: 0.3em;
	}
	footer .icp {
		margin-top: 14px;
		font-size: 11px;
		letter-spacing: 0.1em;
		opacity: 0.75;
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}

	/* 音乐 */
	.mb {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: max(14px, calc(50% - 226px));
		z-index: 50;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid rgba(36, 34, 30, 0.5);
		background: rgba(243, 238, 228, 0.88);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 20px;
		height: 20px;
		fill: var(--ink);
	}
	.mb:global(.on) svg {
		animation: spin 4s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rs,
		.cv-tap {
			animation: none;
		}
		.rv,
		#iw-cv {
			transition: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色。按 vw 算的尺寸换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #e2dacb;
		}
		main {
			background: var(--grain), var(--paper);
			box-shadow: 0 0 40px rgba(36, 34, 30, 0.1);
		}
		#iw-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.cv-moon {
			width: 307px;
			height: 307px;
			margin-left: -154px;
		}
	}
</style>
