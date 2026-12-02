<!--
  中式红 · 新人版（couple-classic）
  迁移自 min-shining-star 的 Astro + React 版本：火漆信封开屏、婚纱相册轮播、婚礼日历、倒计时、高德导航。
  开屏动画在 src/lib/scripts/couple-classic.js，相册轮播/倒计时/音乐/滚动出现在 src/lib/scripts/invite.js。
  JS 运行时才加的 class（opening / away / in / on / has / shown / lock / js）在 CSS 里写成 :global(...)。
-->
<script lang="ts" module>
	/** 飘落花瓣：位置/大小/时长按序号算出来，SSR 结果稳定 */
	const PETAL_COLORS = ['#913b51', '#f3dfc3', '#e8c4ce', '#931434'];
	const PETALS = Array.from({ length: 14 }, (_, i) => ({
		left: (i * 37 + 17) % 100,
		size: 10 + ((i * 7 + 5) % 14),
		color: PETAL_COLORS[i % PETAL_COLORS.length],
		dur: 18 + ((i * 5 + 3) % 9),
		delay: -((i * 11 + 9) % 20),
		sway: ((i * 13 + 7) % 44) - 22
	}));
	const WEEK_HEAD = ['一', '二', '三', '四', '五', '六', '日'];
	const ART = '/artwork/couple-classic';
</script>

<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts, monthGrid, TONES } from './format';
	import { ICONS } from './icons';
	import { env } from '$env/dynamic/public';
	import { ICP_URL, icpNumber } from '$lib/site';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/couple-classic.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	const couple = $derived(`${data.groom} & ${data.bride}`);
	/** 相册样式和参数来自 data.album（见 types.ts 的 AlbumConfig）；不填 = 原来的轮播，最多 12 张 */
	const album = $derived(albumOptions(data.album, 12));
	const gallery = $derived(data.gallery.slice(0, album.max));
	const cells = $derived(monthGrid(t.Y, t.M));
	const subDate = $derived([t.weekZh, data.lunar].filter(Boolean).join(' · '));

	const announcement = $derived(
		data.announcement?.length
			? data.announcement
			: ['从心动到白首，我们决定携手走过余生四季', '诚挚邀请生命中重要的你，共同见证这一刻']
	);
	const inviteLines = $derived(
		data.letter?.length
			? data.letter
			: ['好久不见，甚是想念。这一次，我们准备了一场温暖而认真的相聚。', '愿你如约而至，与我们一起分享这份满溢的欢喜。']
	);
	const tagline = $derived(data.tagline || '佳期已定 · 敬候佳音');
	const thanksTitle = $derived(data.thanksTitle || '感谢您的到来');
	const thanksText = $derived(
		data.thanksText || '山河远阔，人间烟火，感恩一路相伴。\n期待在最好的时节，与您共赴这场爱的盛宴。'
	);
	const mapKeyword = $derived(data.venue || data.address);
	/** 配了高德 key 才加载内嵌地图（由 invite.js 的 [data-amap] 处理），否则只显示场地卡片 */
	const amapKey = env.PUBLIC_AMAP_KEY ?? '';
	const amapSec = env.PUBLIC_AMAP_SECURITY_CODE ?? '';
	const fontLinks = fontCssUrls(['ma-shan-zheng', 'noto-serif-sc']);
	const icp = icpNumber();
</script>

<svelte:head>
	<title>{couple} · 婚礼请柬</title>
	<meta name="description" content="{couple} 的婚礼请柬 · {t.dateZh}" />
	{#each fontLinks as href (href)}
		<link rel="stylesheet" {href} />
	{/each}
	{#if !preview}
		<script src={inviteJs} defer></script>
		<script src={coverJs} defer></script>
	{/if}
</svelte:head>

{#snippet icon(name: keyof typeof ICONS, cls = '')}
	<svg class={['ic', cls]} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{@html ICONS[name]}</svg>
{/snippet}

{#snippet petals()}
	<div class="pts" aria-hidden="true">
		{#each PETALS as p, i (i)}
			<span
				class="pt"
				style="left:{p.left}%;color:{p.color};font-size:{p.size}px;--sw:{p.sway}px;--t:{p.dur}s;--dl:{p.delay}s"
			>
				<svg viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em">
					{#each [0, 60, 120, 180, 240, 300] as deg (deg)}
						<ellipse cx="12" cy="5" rx="2.2" ry="4.5" transform="rotate({deg} 12 12)" />
					{/each}
					<circle cx="12" cy="12" r="1.8" fill-opacity="0.45" />
				</svg>
			</span>
		{/each}
	</div>
{/snippet}

{#snippet photo(url: string | undefined, i: number, eager = false)}
	<div class={['pi', !url && 'empty']} style="--a:{TONES[i % TONES.length][0]};--b:{TONES[i % TONES.length][1]}">
		{#if url}<img src={url} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />{/if}
	</div>
{/snippet}

{#snippet heading(title: string, dark = false)}
	<div class={['sh', dark && 'dark', 'rv']}>
		<h2>{title}</h2>
		<div class="sh-rule"><span></span><i>❦</i><span></span></div>
	</div>
{/snippet}

{#snippet person(role: string, name: string, avatar: string | undefined)}
	<div class="pc rv">
		<div class="av">
			<div class="av-in">
				{#if avatar}
					<img src={avatar} alt={name} loading="lazy" decoding="async" />
				{:else}
					<span>{name.slice(0, 1)}</span>
				{/if}
			</div>
		</div>
		<p class="pc-role">{role}</p>
		<h3 class="pc-name">{name}</h3>
	</div>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<!-- 开屏：裁切的花枝 + 新人姓名，点击后印章裂开、花枝放大展开、整页飞出 -->
		<div id="cv" data-cover>
			{@render petals()}
			<div class="card">
				<div class="paper">
					<img class="fl fl-tl" src="{ART}/qj_flower-decoration.webp" alt="" aria-hidden="true" />
					<img class="fl fl-br" src="{ART}/qj_flower-decoration.webp" alt="" aria-hidden="true" />
					<div class="glow" aria-hidden="true"></div>
					<div class="ci">
						<img class="xi" src="{ART}/double-happiness-bg.webp" alt="囍" />
						<p class="cn">{data.groom}<span>&amp;</span>{data.bride}</p>
						<p class="orn">❦</p>
						<p class="cd-date">{t.dateYMD}</p>
						<p class="please">敬请光临</p>
						<button type="button" class="ob" data-open>
							开启喜帖<span class="shine" aria-hidden="true"></span>
						</button>
					</div>
				</div>
				<button type="button" class="seal" data-open aria-label="开启喜帖">
					<svg viewBox="0 0 24 24">{@html ICONS.heart}</svg>
				</button>
				<div class="ring" aria-hidden="true"></div>
				<img class="fly fly-tl" src="{ART}/qj_flower-decoration.webp" alt="" aria-hidden="true" />
				<img class="fly fly-br" src="{ART}/qj_flower-decoration.webp" alt="" aria-hidden="true" />
			</div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			{@render icon('music')}
		</button>
	{/if}

	<main>
		<!-- 首屏 -->
		<section class="hero">
			<img class="hero-xi" src="{ART}/double-happiness-bg.webp" alt="" aria-hidden="true" />
			<img class="hero-rb" src="{ART}/ribbon-decoration.webp" alt="" aria-hidden="true" />
			<div class="hero-in">
				<p class="hero-ttl rv">婚礼请柬</p>
				<div class="frame rv">{@render photo(data.coverPhoto, 0, true)}</div>
				<h1 class="rv">{data.groom}<span class="shine-text">&amp;</span>{data.bride}</h1>
				<div class="hero-date rv">
					<p>{t.dateYMD}</p>
					<p>{subDate}</p>
				</div>
				<p class="hero-tag rv">{tagline}</p>
			</div>
			<a class="down" href="#announcement" aria-label="向下滚动">{@render icon('chevronDown')}</a>
		</section>

		<!-- 宣告 + 人物 -->
		<section class="ann blush" id="announcement">
			<div class="wrap narrow ann-top">
				<img class="ann-fl" src="{ART}/qj_flower-decoration.webp" alt="" aria-hidden="true" />
				<img class="ann-ln" src="{ART}/line-decoration.webp" alt="" aria-hidden="true" />
				{#each announcement as line, i (i)}<h2 class="ann-line rv">{line}</h2>{/each}
				<div class="ann-rule rv"></div>
			</div>
			<div class="wrap people">
				{@render person('新郎', data.groom, data.groomAvatar)}
				{@render person('新娘', data.bride, data.brideAvatar)}
				<div class="heart">{@render icon('heart')}</div>
			</div>
			<div class="wrap narrow invite rv">
				{#each inviteLines as line, i (i)}<p>{line}</p>{/each}
			</div>
		</section>

		<!-- 相册 -->
		{#if gallery.length}
			<section class="gal-sec">
				<div class="wrap">{@render heading('婚礼相册')}</div>
				{#if album.style === 'carousel'}
				<div class="gal rv" data-carousel data-autoplay={album.autoplay} role="region" aria-label="婚礼相册，可左右滑动查看">
					<div class="track" data-track>
						{#each gallery as p, i (i)}
							<div class="slide">{@render photo(p.url, i)}</div>
						{/each}
					</div>
					{#if gallery.length > 1}
						<button type="button" class="nav prev" data-prev aria-label="上一张">{@render icon('chevronLeft')}</button>
						<button type="button" class="nav next" data-next aria-label="下一张">{@render icon('chevronRight')}</button>
						<div class="dots">
							{#each gallery as _, i (i)}<button type="button" data-dot aria-label="跳转到第 {i + 1} 张照片"></button>{/each}
						</div>
					{/if}
				</div>
				{:else}
					<Album photos={gallery} options={album} label="婚礼相册" theme="--al-ink:var(--ink);--al-muted:var(--sand);--al-accent:var(--primary);--al-card:#fff;--al-gutter:24px;--al-font:var(--cali)" />
				{/if}
			</section>
		{/if}

		<!-- 典礼与婚宴 -->
		<section class="ev blush">
			<img class="ev-rb" src="{ART}/ribbon-decoration.webp" alt="" aria-hidden="true" />
			<div class="wrap">
				{@render heading('典礼与婚宴')}
				<div class="ev-card rv">
					<h3>婚礼仪式与喜宴</h3>
					<div class="ev-rule"></div>
					<ul>
						<li>
							{@render icon('calendar')}
							<span>{t.dateYMD}{#if data.lunar}（{data.lunar}）{/if}</span>
						</li>
						<li>
							{@render icon('clock')}
							<span>开席 {t.hm}{#if data.receptionTime}<em>迎宾 {data.receptionTime}</em>{/if}</span>
						</li>
						<li>
							{@render icon('mapPin')}
							<span><b>{data.venue}</b><br />{data.address}</span>
						</li>
					</ul>
				</div>
				<div
					class="map rv"
					data-amap={!preview && amapKey ? amapKey : null}
					data-amap-sec={amapSec || null}
					data-keyword={mapKeyword}
					data-city={data.city || null}
				>
					<img src="{ART}/line-decoration.webp" alt="" aria-hidden="true" />
					<span class="map-name">{mapKeyword}</span>
					{#if !amapKey}<span class="map-hint">请点击下方按钮查看路线</span>{/if}
				</div>
				<div class="center rv">
					<a class="pill" href={amapUrl(mapKeyword, data.city)} target="_blank" rel="noopener">
						{@render icon('navigation')}高德地图导航
					</a>
				</div>
			</div>
		</section>

		<!-- 倒计时 + 日历 -->
		<section class="cdn">
			{@render petals()}
			<img class="cdn-xi" src="{ART}/double-happiness-bg.webp" alt="" aria-hidden="true" />
			<div class="wrap">
				{@render heading('婚礼倒计时', true)}
				<div class="rv" data-countdown={data.date} data-cd-hide-when-done>
					<div class="cells" data-cd-cells>
						{#each [['d', '天'], ['h', '时'], ['m', '分'], ['s', '秒']] as [k, label] (k)}
							<div class="cell">
								<div class="box"><span data-cd={k}>{k === 'd' ? '0' : '00'}</span></div>
								<span class="lbl">{label}</span>
							</div>
						{/each}
					</div>
					<p class="cd-txt" data-cd-text data-tpl="距离婚礼还有" data-today="佳期已至 · 喜结良缘" data-after="佳期已至 · 喜结良缘">
						距离婚礼还有
					</p>
				</div>
				{#if cells.length}
					<div class="cal rv">
						<div class="cal-in">
							<p class="cal-ttl">{t.Y}年{t.M}月</p>
							<div class="cal-head">{#each WEEK_HEAD as w (w)}<span>{w}</span>{/each}</div>
							<div class="cal-grid">
								{#each cells as c, i (i)}
									<span>
										{#if c === t.D}
											<span class="cal-day">
												<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" /></svg>
												<b>{c}</b>
											</span>
										{:else if c}{c}{/if}
									</span>
								{/each}
							</div>
						</div>
					</div>
				{/if}
			</div>
		</section>

		<!-- 出席回执 -->
		{#if data.rsvp}
			<section class="rsvp blush" id="rsvp">
				<div class="wrap narrow">
					{@render heading('出席回执')}
					<div class="rsvp-card rv">
						<form
							class="rsvp-form"
							method="post"
							action="/api/rsvp"
							autocomplete="off"
							data-rsvp
							data-ok="ok"
							data-ok-yes={t.monthDayZh ? `{name}，回执已收到！${t.monthDayZh}，期待与您相见` : '{name}，回执已收到！期待与您相见'}
							data-ok-no="{'{name}'}，感谢告知，祝福我们已收到"
						>
							<p class="rsvp-sub">诚邀您填写回执，以便我们为您安排席位</p>
							<input type="hidden" name="invitationId" value={invitationId} />
							<div class="field">
								<label for="cc-n">您的姓名</label>
								<input id="cc-n" name="name" type="text" maxlength="40" placeholder="请填写您的姓名" required />
							</div>
							<div class="field">
								<label for="cc-c">出席人数</label>
								<select id="cc-c" name="guests">
									<option value="1">1 人</option>
									<option value="2">2 人</option>
									<option value="3">3 人</option>
									<option value="4">4 人</option>
									<option value="5">5 人及以上</option>
									<option value="0">这次去不了</option>
								</select>
							</div>
							<div class="field">
								<label for="cc-w">祝福留言</label>
								<textarea id="cc-w" name="message" rows="3" maxlength="500" placeholder="选填，写下对我们的祝福或备注"></textarea>
							</div>
							<button class="pill rsvp-btn" type="submit">提交回执</button>
						</form>
						<div class="rsvp-ok" id="ok" role="status">
							<img src="{ART}/double-happiness-bg.webp" alt="囍" />
							<p data-ok-text></p>
						</div>
					</div>
				</div>
			</section>
		{/if}

		<!-- 致谢 -->
		<footer class="thx">
			<img class="thx-rb" src="{ART}/ribbon-decoration.webp" alt="" aria-hidden="true" />
			<div class="wrap narrow">
				<h2 class="rv">{thanksTitle}</h2>
				<p class="thx-msg rv">{thanksText}</p>
				<div class="thx-sign rv">
					<img src="{ART}/double-happiness-bg.webp" alt="囍" />
					<p class="thx-names">{data.groom} &amp; {data.bride}</p>
					<p class="thx-date">{t.dateYMD}</p>
				</div>
				<p class="copy">© {t.Y || ''} {couple} · 婚礼请柬</p>
				{#if !preview && icp}
					<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
				{/if}
			</div>
		</footer>
	</main>
</div>

<style>
	@font-face {
		font-family: 'Invitation Calligraphy';
		font-weight: 400;
		font-display: swap;
		src: url('/fonts/parents-calligraphy.woff2') format('woff2');
	}
	@font-face {
		font-family: 'Invitation Serif';
		font-weight: 400 900;
		font-display: swap;
		src: url('/fonts/parents-serif.woff2') format('woff2');
	}

	.root {
		--primary: #931434; --primary-dark: #750016; --wine: #913b51; --cream: #fefbf4; --blush: #f8eef1;
		--champagne: #f3dfc3; --gold: #c9a25e; --ink: #2f2a26; --sand: #a08b74;
		--serif: 'Invitation Serif', 'Noto Serif SC', 'Songti SC', 'SimSun', serif;
		--cali: 'Invitation Calligraphy', 'Ma Shan Zheng', 'KaiTi', 'STKaiti', serif;
		min-height: 100vh;
		background: var(--cream);
		color: var(--ink);
		font: 400 16px/1.6 var(--serif);
		-webkit-font-smoothing: antialiased;
		overflow-x: clip;
	}
	:global(body.lock) { overflow: hidden; height: 100vh; }
	* { box-sizing: border-box; margin: 0; }
	img { display: block; }
	button { font: inherit; color: inherit; cursor: pointer; border: 0; background: none; padding: 0; }
	a { color: inherit; text-decoration: none; }
	:focus-visible { outline: 2px solid currentColor; outline-offset: 5px; }
	.ic { width: 16px; height: 16px; flex: none; }
	.wrap { position: relative; max-width: 768px; margin: 0 auto; padding: 0 24px; }
	.narrow { max-width: 672px; text-align: center; }
	.center { text-align: center; }
	.blush { background: var(--blush); }
	section, footer { position: relative; overflow: hidden; }

	/* 滚动出现 */
	.rv { opacity: 0; transform: translateY(24px); transition: opacity 0.7s ease-out, transform 0.7s ease-out; }
	.rv:global(.in), .preview .rv { opacity: 1; transform: none; }

	/* 照片占位 */
	.pi {
		position: relative; overflow: hidden; width: 100%; height: 100%;
		background: radial-gradient(ellipse at 70% 25%, rgba(255, 255, 255, 0.55), transparent 60%), linear-gradient(160deg, var(--a, #eedfcb), var(--b, #d0b59b));
	}
	.pi img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.pi.empty::after {
		content: 'PHOTO'; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
		font-size: 14px; letter-spacing: 0.4em; color: rgba(255, 255, 255, 0.85);
	}

	/* 飘落花瓣 */
	.pts { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
	.pt { position: absolute; top: -30px; animation: fall var(--t) ease-in-out var(--dl) infinite; }
	@keyframes fall {
		0% { transform: translate3d(0, -6vh, 0) rotate(0deg); opacity: 0; }
		8% { opacity: 0.9; }
		50% { transform: translate3d(var(--sw, 0px), 48vh, 0) rotate(170deg); }
		100% { transform: translate3d(0, 106vh, 0) rotate(340deg); opacity: 0.7; }
	}

	/* 段落标题 */
	.sh { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 48px; text-align: center; }
	.sh h2 { font-size: 30px; font-weight: 700; letter-spacing: 0.2em; color: var(--primary); }
	.sh-rule { display: flex; align-items: center; gap: 12px; color: var(--primary); font-size: 12px; }
	.sh-rule span { width: 48px; height: 1px; background: rgba(147, 20, 52, 0.3); }
	.sh-rule i { font-style: normal; }
	.sh.dark h2 { color: var(--cream); }
	.sh.dark .sh-rule { color: var(--champagne); }
	.sh.dark .sh-rule span { background: rgba(243, 223, 195, 0.4); }

	/* ---------- 开屏 ---------- */
	#cv {
		position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center;
		overflow-y: auto; padding: 32px 0; background: linear-gradient(to bottom right, #fff, #f8eef1, #efd9df);
	}
	#cv:global(.away) { animation: cover-away 0.8s ease-in forwards; }
	@keyframes cover-away { 0%, 35% { opacity: 1; } 100% { opacity: 0; } }
	.card { position: relative; z-index: 1; width: 310px; }
	#cv:global(.away) .card { animation: card-away 0.8s ease-in forwards; }
	@keyframes card-away { to { transform: translateY(-120svh) rotate(-2deg); opacity: 0; } }
	.paper {
		position: relative; overflow: hidden; border-radius: 8px; border: 1px solid rgba(147, 20, 52, 0.15);
		background: rgba(254, 251, 244, 0.95);
		box-shadow: 0 25px 60px -12px rgba(0, 0, 0, 0.45), 0 8px 24px rgba(0, 0, 0, 0.2), 0 0 40px rgba(147, 20, 52, 0.15);
	}
	.fl, .fly { position: absolute; width: 39%; max-width: none; pointer-events: none; }
	.fl-tl { top: -5%; left: -15%; transform: translateX(-6%) scaleX(-1) rotate(40deg); }
	.fl-br { bottom: -10%; right: -15%; transform: translateX(6%) rotate(-40deg); }
	.fly { display: none; z-index: 20; }
	.fly-tl { top: -5%; left: -15%; transform: translateX(-6%) rotate(40deg); --flip: -1; }
	.fly-br { bottom: -10%; right: -15%; transform: translateX(6%) rotate(-40deg); }
	#cv:global(.opening) .fly { display: block; animation: flower-open 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
	@keyframes flower-open { from { scale: var(--flip, 1) 1; opacity: 1; } to { scale: calc(var(--flip, 1) * 3) 3; opacity: 0; } }
	.glow { position: absolute; inset: 0; opacity: 0; transition: opacity 0.3s; pointer-events: none; background: radial-gradient(ellipse at center top, rgba(147, 20, 52, 0.2) 0%, transparent 70%); }
	#cv:global(.opening) .glow { opacity: 1; }
	.ci { position: relative; z-index: 1; padding: 96px 24px 48px; text-align: center; }
	.xi { height: 64px; width: auto; margin: 0 auto 24px; opacity: 0.9; }
	.cn { font: 400 36px/1.3 var(--cali); color: var(--primary); }
	.cn span { margin: 0 12px; font-size: 30px; color: var(--gold); }
	.orn { margin-top: 16px; font-size: 18px; letter-spacing: 0.3em; color: var(--sand); }
	.cd-date { margin-top: 8px; font-size: 14px; letter-spacing: 0.25em; color: rgba(47, 42, 38, 0.7); }
	.please { margin-top: 24px; font-size: 16px; letter-spacing: 0.5em; color: var(--wine); }
	.ob {
		position: relative; overflow: hidden; display: flex; margin: 32px auto 0; padding: 12px 40px; border-radius: 99px;
		background: var(--primary); color: var(--cream); font-size: 14px; letter-spacing: 0.4em;
		box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.3); transition: transform 0.2s;
	}
	.ob:active { transform: scale(0.95); }
	.shine { position: absolute; top: 0; left: 50%; width: 32px; height: 100%; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent); animation: btn-shine 3.2s ease-in-out infinite; }
	@keyframes btn-shine { 0%, 25% { transform: translateX(-180px); } 70%, 100% { transform: translateX(180px); } }
	.seal {
		position: absolute; left: 50%; top: 50px; z-index: 30; display: flex; align-items: center; justify-content: center;
		width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%;
		background: radial-gradient(circle at 30% 30%, #931434, #750016); animation: seal-idle 2.8s ease-in-out infinite;
	}
	.seal svg { width: 28px; height: 28px; color: var(--cream); }
	#cv:global(.opening) .seal { animation: seal-break 0.55s ease-out forwards; }
	@keyframes seal-idle { 0%, 100% { scale: 1; filter: brightness(1); } 50% { scale: 1.06; filter: brightness(1.12); } }
	@keyframes seal-break { 0% { scale: 1; opacity: 1; } 30% { scale: 1.18; rotate: -8deg; } 100% { scale: 1.6; rotate: 18deg; opacity: 0; } }
	.ring { position: absolute; left: 50%; top: 50px; z-index: 20; display: none; width: 56px; height: 56px; margin: -28px 0 0 -28px; border-radius: 50%; border: 3px solid var(--primary); pointer-events: none; }
	#cv:global(.opening) .ring { display: block; animation: seal-ring 0.7s ease-out forwards; }
	@keyframes seal-ring { from { scale: 0.8; opacity: 0.8; } to { scale: 3; opacity: 0; } }

	/* ---------- 首屏 ---------- */
	.hero {
		display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100svh; padding: 48px 24px;
		text-align: center; background: linear-gradient(to bottom, var(--primary), var(--primary-dark), var(--primary));
	}
	.hero-xi { position: absolute; left: 50%; top: 50%; width: 130%; max-width: none; transform: translate(-50%, -50%); opacity: 0.07; filter: brightness(0) invert(1); pointer-events: none; }
	.hero-rb { position: absolute; top: -24px; left: 50%; width: 150%; max-width: none; transform: translateX(-50%); opacity: 0.6; mix-blend-mode: luminosity; pointer-events: none; }
	.hero-in { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; }
	.hero-ttl { font: 400 30px var(--cali); letter-spacing: 0.3em; color: var(--champagne); }
	.frame {
		margin-top: 24px; width: 88vw; max-width: min(400px, 40.5svh); padding: 3px; border-radius: 16px;
		background: linear-gradient(to bottom, var(--champagne), var(--gold), var(--champagne)); box-shadow: 0 18px 50px rgba(0, 0, 0, 0.4);
	}
	.frame .pi { aspect-ratio: 3/4; border-radius: 13px; --a: #a83a52; --b: #750016; }
	.hero h1 { margin-top: 28px; white-space: nowrap; font: 400 clamp(2rem, 9vw, 3.75rem)/1.25 var(--cali); color: var(--cream); }
	.shine-text {
		margin: 0 8px; font-size: 0.85em; color: transparent; -webkit-background-clip: text; background-clip: text;
		background-image: linear-gradient(110deg, var(--champagne) 40%, #fff8e7 50%, var(--champagne) 60%); background-size: 200% auto;
		animation: text-shine 4s linear infinite;
	}
	@keyframes text-shine { from { background-position: -200% center; } to { background-position: 200% center; } }
	.hero-date { margin-top: 24px; display: flex; flex-direction: column; gap: 8px; }
	.hero-date p:first-child { font-size: 18px; letter-spacing: 0.4em; color: var(--champagne); }
	.hero-date p:last-child { font-size: 14px; letter-spacing: 0.3em; color: rgba(243, 223, 195, 0.6); }
	.hero-tag { margin-top: 24px; font-size: 14px; letter-spacing: 0.5em; color: rgba(254, 251, 244, 0.7); }
	.down { position: absolute; bottom: 32px; z-index: 1; color: rgba(243, 223, 195, 0.7); animation: bounce 1s infinite; }
	.down .ic { width: 28px; height: 28px; }
	@keyframes bounce { 0%, 100% { transform: translateY(-25%); animation-timing-function: cubic-bezier(0.8, 0, 1, 1); } 50% { transform: none; animation-timing-function: cubic-bezier(0, 0, 0.2, 1); } }

	/* ---------- 宣告 + 人物 ---------- */
	.ann { padding: 96px 0; }
	.ann-fl { position: absolute; left: -64px; top: 50%; width: 192px; transform: translateY(-50%); opacity: 0.7; mix-blend-mode: multiply; pointer-events: none; }
	.ann-ln { position: absolute; right: -80px; top: 0; height: 100%; width: auto; opacity: 0.4; mix-blend-mode: multiply; pointer-events: none; display: none; }
	.ann-line { position: relative; margin-top: 24px; font-size: 26px; line-height: 1.5; font-weight: 700; letter-spacing: 0.3em; color: var(--primary); }
	.ann-rule { position: relative; width: 96px; height: 1px; margin: 40px auto 0; background: rgba(147, 20, 52, 0.25); }
	.people { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 56px; }
	.pc {
		position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 24px 12px;
		border: 1px solid rgba(243, 223, 195, 0.7); border-radius: 16px; background-color: rgba(255, 255, 255, 0.7); text-align: center;
		background-image: radial-gradient(rgba(147, 20, 52, 0.04) 1px, transparent 1px); background-size: 22px 22px;
		box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.05);
	}
	.av { width: 80px; height: 80px; padding: 4px; border-radius: 50%; border: 1px solid rgba(243, 223, 195, 0.7); background: rgba(255, 255, 255, 0.6); }
	.av-in { width: 100%; height: 100%; overflow: hidden; border-radius: 50%; background: var(--blush); display: grid; place-items: center; }
	.av-in img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 20%; }
	.av-in span { font: 400 32px var(--cali); color: var(--primary); }
	.pc-role { font-size: 10px; letter-spacing: 0.2em; color: var(--gold); }
	.pc-name { font-size: 20px; font-weight: 700; letter-spacing: 0.15em; color: var(--ink); }
	.heart {
		position: absolute; left: 50%; top: 50%; display: flex; align-items: center; justify-content: center; width: 28px; height: 28px;
		transform: translate(-50%, -50%); border-radius: 50%; background: var(--primary); color: var(--cream);
		box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.3);
	}
	.heart .ic { width: 14px; height: 14px; }
	.invite { margin-top: 48px; color: rgba(47, 42, 38, 0.7); line-height: 2; }

	/* ---------- 相册：横向滑动，当前张放大 ---------- */
	.gal-sec { padding: 96px 0; background: var(--cream); }
	.gal { position: relative; padding-bottom: 48px; }
	.track {
		position: relative; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none;
		padding: 24px calc(50% - 128px); -webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar { display: none; }
	.slide { flex: none; width: 256px; aspect-ratio: 3/4; scroll-snap-align: center; transition: transform 0.5s, opacity 0.5s; }
	.slide .pi { border-radius: 16px; box-shadow: 0 8px 18px rgba(147, 20, 52, 0.1); transition: box-shadow 0.5s; }
	.gal:global(.js) .slide { opacity: 0.5; transform: scale(0.86); }
	.gal:global(.js) .slide:global(.on) { opacity: 1; transform: none; }
	.gal:global(.js) .slide:global(.on) .pi { box-shadow: 0 18px 36px rgba(147, 20, 52, 0.3); }
	.nav {
		position: absolute; top: calc(50% - 24px); z-index: 1; display: flex; align-items: center; justify-content: center;
		width: 44px; height: 44px; margin-top: -22px; border-radius: 50%; border: 1px solid var(--champagne);
		background: rgba(254, 251, 244, 0.9); color: var(--primary); box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
	}
	.nav .ic { width: 20px; height: 20px; }
	.prev { left: 12px; }
	.next { right: 12px; }
	.dots { display: flex; justify-content: center; gap: 8px; margin-top: 16px; }
	.dots button { width: 8px; height: 8px; border-radius: 50%; background: var(--primary); opacity: 0.25; }
	.dots button:global(.on) { opacity: 1; }

	/* ---------- 典礼与婚宴 ---------- */
	.ev { padding: 96px 0; }
	.ev-rb { position: absolute; bottom: -40px; left: 50%; width: 120%; max-width: none; transform: translateX(-50%); opacity: 0.25; mix-blend-mode: multiply; pointer-events: none; }
	.ev-card { padding: 32px; border: 1px solid rgba(243, 223, 195, 0.7); border-radius: 16px; background: rgba(255, 255, 255, 0.7); box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.05); }
	.ev-card h3 { font: 400 30px var(--cali); color: var(--primary); text-align: center; }
	.ev-rule { width: 56px; height: 1px; margin: 16px auto 0; background: rgba(147, 20, 52, 0.2); }
	.ev-card ul { margin-top: 24px; padding: 0; list-style: none; display: grid; gap: 16px; font-size: 14px; }
	.ev-card li { display: flex; align-items: flex-start; gap: 12px; color: rgba(47, 42, 38, 0.8); }
	.ev-card li .ic { margin-top: 3px; color: var(--gold); }
	.ev-card em { margin-left: 8px; font-style: normal; color: var(--sand); }
	.ev-card b { color: var(--ink); }
	.map {
		position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
		height: 256px; margin-top: 40px; border: 1px solid rgba(243, 223, 195, 0.7); border-radius: 16px; background-color: var(--blush);
		background-image: radial-gradient(rgba(147, 20, 52, 0.04) 1px, transparent 1px); background-size: 22px 22px; text-align: center; padding: 0 16px;
	}
	.map img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.25; mix-blend-mode: multiply; }
	.map-name { position: relative; font: 400 24px var(--cali); color: var(--primary); }
	.map-hint { position: relative; font-size: 12px; color: var(--sand); }
	.pill {
		display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; padding: 12px 40px; border-radius: 99px;
		background: var(--primary); color: var(--cream); font-size: 14px; letter-spacing: 0.3em;
		box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.3); transition: transform 0.2s;
	}
	.pill:active { transform: scale(0.95); }

	/* ---------- 倒计时 + 日历 ---------- */
	.cdn { padding: 96px 0; background: linear-gradient(to bottom, var(--primary-dark), var(--primary), var(--primary-dark)); }
	.cdn-xi { position: absolute; right: -96px; top: -96px; width: 384px; opacity: 0.06; filter: brightness(0) invert(1); pointer-events: none; }
	.cells { display: flex; justify-content: center; align-items: flex-start; gap: 12px; }
	.cell { display: flex; flex-direction: column; align-items: center; gap: 8px; }
	.box { display: flex; align-items: center; justify-content: center; width: 64px; height: 72px; border-radius: 16px; border: 1px solid rgba(243, 223, 195, 0.3); background: rgba(254, 251, 244, 0.1); }
	.box span { font: 400 36px var(--cali); color: var(--cream); font-variant-numeric: tabular-nums; }
	.lbl { font-size: 12px; letter-spacing: 0.3em; color: rgba(243, 223, 195, 0.8); }
	.cd-txt { margin-top: 40px; text-align: center; font-size: 14px; letter-spacing: 0.3em; color: rgba(243, 223, 195, 0.7); }
	.cal { display: flex; justify-content: center; margin-top: 48px; }
	.cal-in { width: 100%; max-width: 304px; padding: 8px 12px 16px; border-radius: 19px; border: 1px solid rgba(243, 223, 195, 0.35); background: rgba(254, 251, 244, 0.05); }
	.cal-ttl { padding: 10px 0; border-bottom: 1px solid rgba(243, 223, 195, 0.25); text-align: center; font: 400 26px var(--cali); color: var(--champagne); }
	.cal-head, .cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); }
	.cal-head { border-bottom: 2px solid rgba(243, 223, 195, 0.4); }
	.cal-head span { padding: 6px 0; text-align: center; font-size: 10px; color: rgba(254, 251, 244, 0.6); }
	.cal-grid { padding: 8px 4px; row-gap: 2px; }
	.cal-grid > span { display: flex; align-items: center; justify-content: center; height: 30px; font-size: 12px; color: rgba(254, 251, 244, 0.85); }
	.cal-day { position: relative; display: flex; align-items: center; justify-content: center; width: 26px; height: 24px; }
	.cal-day svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: var(--champagne); }
	.cal-day b { position: relative; font-size: 11px; color: var(--primary-dark); }

	/* ---------- 出席回执 ---------- */
	.rsvp { padding: 96px 0; }
	.rsvp-card {
		max-width: 520px; margin: 0 auto; padding: 32px 24px; text-align: left;
		border: 1px solid rgba(243, 223, 195, 0.85); border-radius: 16px; background: rgba(255, 255, 255, 0.78);
		box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.05);
	}
	.rsvp-sub { text-align: center; font-size: 13px; letter-spacing: 0.14em; color: var(--sand); margin-bottom: 6px; }
	.rsvp-form { display: grid; gap: 18px; }
	.field { display: grid; gap: 8px; }
	.field label { font-size: 13px; letter-spacing: 0.16em; color: var(--wine); }
	.field input, .field select, .field textarea {
		width: 100%; padding: 11px 14px; border: 1px solid rgba(147, 20, 52, 0.22); border-radius: 10px;
		background: var(--cream); color: var(--ink); font-family: inherit; font-size: 16px; line-height: 1.5;
		transition: border-color 0.2s, box-shadow 0.2s;
	}
	.field select {
		appearance: none; -webkit-appearance: none; padding-right: 38px;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23931434' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
		background-repeat: no-repeat; background-position: right 12px center;
	}
	.field textarea { resize: vertical; min-height: 84px; }
	.field input::placeholder, .field textarea::placeholder { color: rgba(160, 139, 116, 0.65); }
	.field input:focus, .field select:focus, .field textarea:focus {
		outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(147, 20, 52, 0.12);
	}
	.rsvp-btn { justify-content: center; width: 100%; margin-top: 6px; padding-left: 40px; padding-right: 40px; }
	.rsvp-btn:disabled { opacity: 0.6; cursor: wait; }
	.rsvp-ok { display: none; padding: 24px 8px 8px; text-align: center; }
	.rsvp-ok img { height: 48px; width: auto; margin: 0 auto 16px; opacity: 0.9; }
	.rsvp-ok p { font-size: 15px; line-height: 1.9; letter-spacing: 0.08em; color: var(--primary); }

	/* ---------- 致谢 ---------- */
	.thx { padding: 96px 0 64px; background: var(--cream); }
	.thx-rb { position: absolute; top: -32px; left: 50%; width: 130%; max-width: none; transform: translateX(-50%); opacity: 0.3; mix-blend-mode: multiply; pointer-events: none; }
	.thx h2 { font: 400 36px/1.4 var(--cali); color: var(--primary); text-wrap: balance; }
	.thx-msg { margin-top: 24px; white-space: pre-line; line-height: 2; color: rgba(47, 42, 38, 0.7); }
	.thx-sign { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 40px; }
	.thx-sign img { height: 56px; width: auto; }
	.thx-names { font: 400 24px var(--cali); color: rgba(47, 42, 38, 0.8); }
	.thx-date { font-size: 12px; letter-spacing: 0.4em; color: var(--sand); }
	.copy { margin-top: 64px; padding-top: 24px; border-top: 1px solid rgba(243, 223, 195, 0.6); font-size: 11px; letter-spacing: 0.3em; color: rgba(160, 139, 116, 0.7); }
	.icp { margin-top: 8px; font-size: 11px; letter-spacing: 0.12em; color: rgba(160, 139, 116, 0.65); }
	.icp a:hover { text-decoration: underline; }

	/* ---------- 音乐按钮 ---------- */
	.mb {
		position: fixed; right: max(24px, env(safe-area-inset-right)); bottom: max(24px, env(safe-area-inset-bottom)); z-index: 40;
		display: none; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: 50%;
		background: var(--primary); color: var(--cream); box-shadow: 0 10px 15px -3px rgba(147, 20, 52, 0.4);
	}
	.mb .ic { width: 20px; height: 20px; }
	:global(body.shown) .mb:global(.has) { display: flex; }
	.mb:global(.on) { animation: spin 6s linear infinite; }
	@keyframes spin { to { transform: rotate(360deg); } }

	@media (min-width: 640px) {
		.card { width: 340px; }
		.cn { font-size: 48px; }
		.hero h1 { font-size: 60px; }
		.sh h2, .ann-line { font-size: 36px; }
		.ann-ln { display: block; }
		.people { gap: 24px; }
		.av { width: 112px; height: 112px; }
		.heart { width: 44px; height: 44px; }
		.heart .ic { width: 20px; height: 20px; }
		.slide { width: 320px; }
		.track { padding-inline: calc(50% - 160px); }
		.prev { left: 8%; }
		.next { right: 8%; }
		.cells { gap: 32px; }
		.box { width: 96px; height: 96px; }
		.box span { font-size: 48px; }
		.cal-in { max-width: 414px; }
	}
	@media (min-width: 768px) {
		.card { width: 520px; }
	}

	@media (prefers-reduced-motion: reduce) {
		* { animation: none !important; transition: none !important; }
		.rv { opacity: 1; transform: none; }
	}
</style>
