<!--
  向日葵田 · 暖黄天空、太阳、整片花田
  前景的大向日葵是古籍植物插画（Besler《艾希施泰特花园》1613 等，公有领域）抠成的透明 webp，放在 COS assets/flowers/（decorUrl，见 docs/DECOR.md）；
  花田里的小向日葵是下面 <symbol id="sf-h"> 画的 SVG。
  开屏（src/lib/scripts/sunflower.js）：太阳从山后升起、天变亮 → 低着头的向日葵从中间往两边依次抬头转向太阳
  → 前景大向日葵长出来 → 名字逐字写出 → 蜜蜂飞进来；轻触后前景的花往两边分开、镜头推进花田，阳光一闪。
  字体：长藏（中文手写名字）+ Caveat（英文手写）+ Cormorant（数字）+ 思源宋体。
  JS 运行时才加的 class（play / open / in / shown / lock / on / has）写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { decorUrl, fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/sunflower.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 白边圆角照片两列、角上贴一朵小向日葵，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const f = (name: string) => decorUrl(`flowers/${name}.webp`);

	/** 花瓣角度 */
	const petals = Array.from({ length: 18 }, (_, i) => i * 20);

	/** 花田三排：x 横向位置 %，y 花头离顶部 vh，s 花头大小（u），h 花茎长（u），d 抬头延迟（从中间往两边） */
	type Bloom = { x: number; y: number; s: number; h: number; d: string; face: number };
	function row(n: number, y: number, s: number, h: number, seed: number): Bloom[] {
		return Array.from({ length: n }, (_, i) => {
			const x = ((i + 0.5) / n) * 100 + (((i * 37 + seed) % 9) - 4);
			const dist = Math.abs(x - 50) / 50;
			return {
				x,
				y: y + (((i * 53 + seed) % 5) - 2) * 0.6,
				s: s * (0.9 + ((i * 29 + seed) % 4) * 0.06),
				h,
				d: (1.5 + dist * 1.1 + seed * 0.05).toFixed(2),
				face: Math.round((50 - x) * 0.35)
			};
		});
	}
	const field = [row(11, 56, 6, 26, 1), row(8, 63.5, 9.5, 36, 3), row(6, 73, 14, 60, 5)];
	/** 每排花下面一层叶丛，盖住花茎下半截；越靠前叶子越大、颜色越深 */
	const leafTile = (a: string, b: string) =>
		`url("data:image/svg+xml,${encodeURIComponent(
			`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 40'><g fill='${a}'><path d='M6 40C0 26 6 12 19 6c3 15-2 26-13 34z'/><path d='M39 40c-6-16 2-30 17-35 2 16-4 28-17 35z'/></g><g fill='${b}'><path d='M20 40c0-14 8-23 19-27 0 14-7 23-19 27z'/><path d='M-4 40c2-10 5-15 10-19 2 9-1 15-10 19z'/><path d='M56 40c2-10 5-15 10-19 2 9-1 15-10 19z'/></g></svg>`
		)}")`;
	const hedges = [
		{ top: 58.5, tile: 5, a: '#8fbb4f', b: '#7aa843', fill: '#7aa843' },
		{ top: 67, tile: 8, a: '#6f9e3c', b: '#5d8b32', fill: '#5d8b32' },
		{ top: 78.5, tile: 12, a: '#56852e', b: '#457224', fill: '#457224' }
	].map((h) => ({ ...h, bg: leafTile(h.a, h.b) }));

	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'向日葵总是朝着太阳，我们也总是朝着彼此。',
					'在最晴朗的季节，我们决定把往后的日子都过成晴天。',
					`${t.monthDayZh || '那一天'}，想请你来花田边坐一坐，晒晒太阳，见证我们结婚。`
				]
	);
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');

	const fontLinks = fontCssUrls(['long-cang', 'caveat', 'cormorant-garamond', 'noto-serif-sc']);
	const icp = icpNumber();
</script>

<svelte:head>
	{#each fontLinks as href (href)}
		<link rel="stylesheet" {href} />
	{/each}
	{#if !preview}
		<script src={inviteJs} defer></script>
		<script src={coverJs} defer></script>
	{/if}
</svelte:head>

{#snippet head(en: string, cn: string)}
	<header class="hd rv">
		<svg class="hd-f" aria-hidden="true"><use href="#sf-h" /></svg>
		<h2>{cn}</h2>
		<p>{en}</p>
	</header>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	<svg class="defs" width="0" height="0" aria-hidden="true">
		<defs>
			<pattern id="sf-dots" width="4" height="4" patternUnits="userSpaceOnUse">
				<circle cx="2" cy="2" r="0.9" fill="#8d5a1d" />
			</pattern>
			<symbol id="sf-h" viewBox="-50 -50 100 100">
				<g fill="#ee9a17">
					{#each petals as a (a)}<path d="M0-19C7-29 6-41 0-48C-6-41-7-29 0-19z" transform="rotate({a + 10})" />{/each}
				</g>
				<g fill="#fac52c">
					{#each petals as a (a)}<path d="M0-18C7-27 6-38 0-45C-6-38-7-27 0-18z" transform="rotate({a})" />{/each}
				</g>
				<circle r="21" fill="#6b3d12" />
				<circle r="21" fill="url(#sf-dots)" />
				<circle r="12" fill="#4a280b" />
			</symbol>
		</defs>
	</svg>

	{#if !preview}
		<div id="sf-cv" data-cover role="button" tabindex="0" aria-label="轻触，走进花田">
			<div class="scene">
				<div class="sky" aria-hidden="true"><i class="day"></i></div>
				<div class="sun" aria-hidden="true"><i class="rays"></i><i class="disc"></i></div>
				<div class="title">
					<p class="kick">Here comes the sun</p>
					<p class="nm">
						{#each [...data.groom] as c, i (i)}<span style="--i:{i}">{c}</span>{/each}<em style="--i:{[...data.groom].length}">&amp;</em>{#each [...data.bride] as c, i (i)}<span
								style="--i:{[...data.groom].length + 1 + i}">{c}</span
							>{/each}
					</p>
					<p class="dt">{t.dateDot} · {t.weekZh}</p>
				</div>
				<div class="field" aria-hidden="true">
					<i class="hill"></i>
					{#each field as r, ri (ri)}
						<div class="row">
							{#each r as b, i (i)}
								<span class="fl" style="left:{b.x}%;top:{b.y}vh;--s:{b.s};--h:{b.h};--d:{b.d}s;--face:{b.face}deg;--dr:{b.x < 50 ? -105 : 105}deg">
									<i class="stem"></i>
									<svg class="hf"><use href="#sf-h" /></svg>
								</span>
							{/each}
						</div>
						<i class="hedge" style="top:{hedges[ri].top}vh;--t:calc(var(--u) * {hedges[ri].tile});--leaf:{hedges[ri].bg};--fill:{hedges[ri].fill}"></i>
					{/each}
				</div>
				<span class="big l" aria-hidden="true"><img src={f('sunflower-pair')} alt="" /></span>
				<span class="big r" aria-hidden="true"><img src={f('sunflower-besler')} alt="" /></span>
				<i class="bee b1" aria-hidden="true"></i>
				<i class="bee b2" aria-hidden="true"></i>
			</div>
			<div class="flare" aria-hidden="true"></div>
			<p class="cv-tap"><span>轻触 · 走进花田</span></p>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 首屏：太阳在照片后面转 -->
		<section class="hero">
			<p class="h-k rs" style="--d:.15s">Hello, sunshine</p>
			<h1 class="h-nm rs" style="--d:.3s">{data.groom}<em>&amp;</em>{data.bride}</h1>
			<div class="h-pic rs" style="--d:.45s">
				<i class="h-sun" aria-hidden="true"></i>
				<div class="h-im">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />
					{:else}
						<div class="h-ph" aria-hidden="true"><svg><use href="#sf-h" /></svg></div>
					{/if}
				</div>
				<span class="h-fl" aria-hidden="true"><img src={f('sunflower-side')} alt="" /></span>
			</div>
			<p class="h-dt rs" style="--d:.6s">{t.dateYMD} · {t.weekZh}{data.city ? ` · ${data.city}` : ''}</p>
		</section>

		<!-- 信 -->
		<section class="sec">
			{@render head('A letter in the sun', '写给你')}
			<div class="letter rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<p class="sig">{data.groom}<em>&amp;</em>{data.bride}</p>
			</div>
		</section>

		<!-- 日子 -->
		<section class="sec">
			{@render head('The sunny day', '晴天')}
			<div class="sunday rv">
				<i class="sd-rays" aria-hidden="true"></i>
				<div class="sd-in">
					<p class="sd-m">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}</p>
					<p class="sd-y">{t.Y || ''} · {t.weekZh}</p>
				</div>
			</div>
			{#if data.lunar || timeLine}<p class="sub rv">{[data.lunar, timeLine].filter(Boolean).join(' · ')}</p>{/if}
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<div class="dots" data-cd-cells>
					<p><b data-cd="d">--</b><small>天</small></p>
					<p><b data-cd="h">--</b><small>时</small></p>
					<p><b data-cd="m">--</b><small>分</small></p>
					<p><b data-cd="s">--</b><small>秒</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="就是今天，晴！" data-after="谢谢你，带来了阳光"></p>
			</div>
			{#if data.schedule.length}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li>
							<svg class="fi" aria-hidden="true"><use href="#sf-h" /></svg>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 相册 -->
		{#if gallery.length}
			<section class="sec">
				{@render head('Sunny moments', '晴天的我们')}
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="g rv" style="--r:{i % 2 ? 1.5 : -1.5}deg" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="g-im">
									{#if p.url}<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />{/if}
								</div>
								{#if i % 3 === 0}<svg class="g-f" aria-hidden="true"><use href="#sf-h" /></svg>{/if}
								{#if cap}<figcaption>{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
					{#if album.hint && gallery.some((p) => p.url)}<p class="hint">轻触照片，查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="晴天的我们"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--orange);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--orange);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 地点 -->
		<section class="sec">
			{@render head('Meet me in the field', '在这里见')}
			<div class="place rv">
				<p class="vn">{data.venue}</p>
				<p class="va">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
				<div class="acts">
					<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn amber" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
				</div>
			</div>
		</section>

		<!-- 回执 -->
		{#if data.rsvp}
			<section class="sec">
				{@render head('R.S.V.P.', '回个话')}
				<form
					class="rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="sf-ok"
					data-ok-yes="{'{name}'}，收到！{t.monthDayZh}，花田里见"
					data-ok-no="{'{name}'}，谢谢你，阳光会替你来"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="sf-n">你的名字</label><input id="sf-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="sf-c">出席人数</label>
						<select id="sf-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="sf-w">想对我们说</label><textarea id="sf-w" name="message" rows="3" maxlength="500"></textarea></div>
					<button class="btn amber send" type="submit">送出回执</button>
				</form>
				<p id="sf-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<span class="ft-f" aria-hidden="true"><img src={f('sunflower-besler')} alt="" loading="lazy" /></span>
			<p class="ty rv">Thank you for the sunshine</p>
			<p class="ft rv">{data.groom} &amp; {data.bride}<small>{[t.dateDot, data.venue].filter(Boolean).join(' · ')}</small></p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--cream: #fff8e6;
		--sky1: #ffe7a0;
		--yellow: #f8b817;
		--orange: #ee8a1c;
		--green: #6f9a3a;
		--leaf: #4d7a2a;
		--brown: #6b3d12;
		--ink: #4a2f14;
		--mute: #8a6d4c;
		--line: rgba(107, 61, 18, 0.18);
		--hand: 'Caveat', 'Bradley Hand', cursive;
		--zh-hand: 'Long Cang', 'Kaiti SC', 'STKaiti', cursive;
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		--u: min(1vw, 0.47vh, 4.8px);
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--cream);
		color: var(--ink);
		font: 400 15px/1.95 var(--cn);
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
	.defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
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

	/* ---------- 开屏 ---------- */
	#sf-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		background: #ffe1b0;
		transition: opacity 0.6s ease 0.8s;
	}
	#sf-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.scene {
		position: absolute;
		inset: 0;
		transform-origin: 50% 70%;
		transition: transform 1.4s cubic-bezier(0.6, 0, 0.3, 1);
	}
	#sf-cv:global(.open) .scene {
		transform: scale(2.2) translateY(6%);
	}
	/* 天：黎明的橘粉 → 亮黄 */
	.sky {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, #f6c79a 0%, #ffd9b0 40%, #ffeecf 60%);
	}
	.day {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, #ffd960 0%, var(--sky1) 30%, #fff6d6 58%);
		opacity: 0;
	}
	#sf-cv:global(.play) .day {
		animation: fade 2.2s ease 0.4s forwards;
	}
	.sun {
		position: absolute;
		left: 50%;
		top: calc(5vh + env(safe-area-inset-top, 0px));
		width: calc(var(--u) * 44);
		aspect-ratio: 1;
		margin-left: calc(var(--u) * -22);
		transform: translateY(46vh) scale(0.8);
	}
	#sf-cv:global(.play) .sun {
		animation: rise 2.4s cubic-bezier(0.25, 0.7, 0.3, 1) 0.2s forwards;
	}
	@keyframes rise {
		to {
			transform: none;
		}
	}
	.rays {
		position: absolute;
		inset: -40%;
		border-radius: 50%;
		background: repeating-conic-gradient(rgba(255, 214, 90, 0.55) 0 6deg, rgba(255, 214, 90, 0) 6deg 18deg);
		-webkit-mask: radial-gradient(circle, #000 30%, transparent 70%);
		mask: radial-gradient(circle, #000 30%, transparent 70%);
		animation: spin 40s linear infinite;
		opacity: 0;
	}
	#sf-cv:global(.play) .rays {
		animation:
			spin 40s linear infinite,
			fade 1.6s ease 1.6s forwards;
	}
	.disc {
		position: absolute;
		inset: 18%;
		border-radius: 50%;
		background: radial-gradient(circle at 40% 38%, #fff7c4, #ffd84a 45%, #ffb81e);
		box-shadow:
			0 0 40px 18px rgba(255, 214, 80, 0.6),
			0 0 120px 60px rgba(255, 230, 140, 0.5);
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* 标题：名字逐字写出 */
	.title {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(28vh + env(safe-area-inset-top, 0px));
		z-index: 2;
		text-align: center;
	}
	.kick {
		font: 600 calc(var(--u) * 7) / 1 var(--hand);
		color: var(--orange);
		opacity: 0;
	}
	#sf-cv:global(.play) .kick {
		animation: up 0.9s ease 2s both;
	}
	.nm {
		margin-top: calc(var(--u) * 2);
		font: 400 calc(var(--u) * 14) / 1.15 var(--zh-hand);
		color: var(--brown);
		text-shadow: 0 2px 0 rgba(255, 255, 255, 0.6);
	}
	.nm span,
	.nm em {
		display: inline-block;
		opacity: 0;
	}
	.nm em {
		margin: 0 0.18em;
		font: italic 500 0.7em/1 var(--latin);
		color: var(--orange);
	}
	#sf-cv:global(.play) .nm span,
	#sf-cv:global(.play) .nm em {
		animation: ink 0.7s ease calc(2.4s + var(--i) * 0.16s) both;
	}
	@keyframes ink {
		from {
			opacity: 0;
			filter: blur(6px);
			transform: translateY(8px) scale(1.2);
		}
		to {
			opacity: 1;
			filter: blur(0);
			transform: none;
		}
	}
	.dt {
		margin-top: calc(var(--u) * 2.4);
		font: 600 calc(var(--u) * 4) / 1 var(--sans);
		letter-spacing: 0.24em;
		color: var(--ink);
		opacity: 0;
	}
	#sf-cv:global(.play) .dt {
		animation: up 0.9s ease 3.6s both;
	}

	/* 花田：三层山坡 + 三排向日葵 */
	.field {
		position: absolute;
		inset: 0;
	}
	.hill {
		position: absolute;
		left: -30%;
		right: -30%;
		top: 55vh;
		height: 60vh;
		border-radius: 50% 50% 0 0 / 7vh 7vh 0 0;
		background: linear-gradient(180deg, #cfe083, #b3cf68 20%);
	}
	/* 叶丛：两排错开的叶子 + 下面实色 */
	.hedge {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		background:
			var(--leaf) 0 0 / calc(var(--t) * 1.5) var(--t) repeat-x,
			var(--leaf) calc(var(--t) * 0.75) calc(var(--t) * 0.45) / calc(var(--t) * 1.5) var(--t) repeat-x,
			linear-gradient(var(--fill), var(--fill)) 0 calc(var(--t) * 1.3) / 100% 100% no-repeat;
	}
	.row {
		position: absolute;
		inset: 0;
	}
	.fl {
		position: absolute;
		width: 0;
		height: 0;
		transform-origin: 0 calc(var(--u) * var(--h));
	}
	#sf-cv:global(.play) .fl {
		animation: sway 3.2s ease-in-out calc(var(--d) + 1.4s) infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-1.5deg);
		}
		to {
			transform: rotate(1.5deg);
		}
	}
	.stem {
		position: absolute;
		left: calc(var(--u) * var(--s) * -0.06);
		top: 0;
		width: max(2px, calc(var(--u) * var(--s) * 0.12));
		height: calc(var(--u) * var(--h));
		border-radius: 3px;
		background: var(--leaf);
	}
	.stem::before,
	.stem::after {
		content: '';
		position: absolute;
		top: 35%;
		width: calc(var(--u) * var(--s) * 0.5);
		height: calc(var(--u) * var(--s) * 0.24);
		background: #5e8f32;
		border-radius: 0 100% 0 100%;
	}
	.stem::before {
		left: 100%;
		transform: rotate(-20deg);
		transform-origin: 0 50%;
	}
	.stem::after {
		right: 100%;
		top: 55%;
		border-radius: 100% 0 100% 0;
		transform: rotate(20deg);
		transform-origin: 100% 50%;
	}
	/* 花头：一开始低着头，按顺序抬头朝向太阳 */
	.hf {
		position: absolute;
		left: calc(var(--u) * var(--s) * -0.5);
		bottom: calc(var(--u) * var(--s) * -0.12);
		width: calc(var(--u) * var(--s));
		height: calc(var(--u) * var(--s));
		transform-origin: 50% 88%;
		transform: rotate(var(--dr)) scaleX(0.55);
		filter: brightness(0.82);
	}
	#sf-cv:global(.play) .hf {
		animation: lift 1.5s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d) forwards;
	}
	@keyframes lift {
		to {
			transform: rotate(var(--face)) scaleX(1);
			filter: brightness(1);
		}
	}
	/* 前景大向日葵（古籍插画） */
	.big {
		position: absolute;
		bottom: calc(-2vh + env(safe-area-inset-bottom, 0px));
		z-index: 3;
		transform-origin: 50% 100%;
		transform: translateY(100%);
	}
	.big img {
		width: 100%;
		filter: drop-shadow(0 10px 14px rgba(74, 47, 20, 0.25));
	}
	.big.l {
		left: calc(var(--u) * -10);
		width: calc(var(--u) * 46);
	}
	.big.r {
		right: calc(var(--u) * -10);
		width: calc(var(--u) * 50);
	}
	#sf-cv:global(.play) .big {
		animation: grow 1.6s cubic-bezier(0.3, 1.2, 0.5, 1) forwards;
	}
	#sf-cv:global(.play) .big.l {
		animation-delay: 2.2s;
		--tilt: 4deg;
	}
	#sf-cv:global(.play) .big.r {
		animation-delay: 2.5s;
		--tilt: -4deg;
	}
	@keyframes grow {
		0% {
			transform: translateY(100%) rotate(0);
		}
		70% {
			transform: translateY(-2%) rotate(var(--tilt));
		}
		100% {
			transform: translateY(0) rotate(0);
		}
	}
	#sf-cv:global(.open) .big.l {
		animation: part 1.1s cubic-bezier(0.6, 0, 0.3, 1) both;
		--to: -90%;
		--rt: -12deg;
	}
	#sf-cv:global(.open) .big.r {
		animation: part 1.1s cubic-bezier(0.6, 0, 0.3, 1) both;
		--to: 90%;
		--rt: 12deg;
	}
	@keyframes part {
		from {
			transform: none;
		}
		to {
			transform: translateX(var(--to)) rotate(var(--rt));
		}
	}
	/* 蜜蜂 */
	.bee {
		position: absolute;
		z-index: 4;
		left: 0;
		top: 0;
		width: calc(var(--u) * 5);
		height: calc(var(--u) * 3.6);
		border-radius: 50%;
		background: repeating-linear-gradient(90deg, #f7c42c 0 28%, #3b2410 28% 44%);
		box-shadow: inset -2px -2px 0 rgba(0, 0, 0, 0.15);
		opacity: 0;
	}
	.bee::before,
	.bee::after {
		content: '';
		position: absolute;
		top: -70%;
		width: 60%;
		height: 90%;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.85);
		box-shadow: 0 0 0 1px rgba(59, 36, 16, 0.25);
		transform-origin: 50% 100%;
		animation: buzz 0.12s linear infinite alternate;
	}
	.bee::before {
		left: 5%;
	}
	.bee::after {
		left: 35%;
	}
	@keyframes buzz {
		to {
			transform: scaleY(0.4);
		}
	}
	#sf-cv:global(.play) .b1 {
		animation: path1 9s ease-in-out 3.2s infinite;
	}
	#sf-cv:global(.play) .b2 {
		animation: path2 11s ease-in-out 3.9s infinite;
	}
	@keyframes path1 {
		0% {
			opacity: 1;
			transform: translate(-10vw, 58vh);
		}
		20% {
			transform: translate(22vw, 50vh) rotate(-8deg);
		}
		40% {
			transform: translate(40vw, 60vh) rotate(6deg);
		}
		60% {
			transform: translate(62vw, 52vh) rotate(-6deg);
		}
		80% {
			transform: translate(80vw, 62vh) rotate(4deg);
		}
		100% {
			opacity: 1;
			transform: translate(115vw, 54vh);
		}
	}
	@keyframes path2 {
		0% {
			opacity: 1;
			transform: translate(110vw, 66vh) scaleX(-1);
		}
		25% {
			transform: translate(72vw, 58vh) scaleX(-1) rotate(6deg);
		}
		50% {
			transform: translate(46vw, 68vh) scaleX(-1) rotate(-6deg);
		}
		75% {
			transform: translate(18vw, 60vh) scaleX(-1) rotate(6deg);
		}
		100% {
			opacity: 1;
			transform: translate(-15vw, 66vh) scaleX(-1);
		}
	}
	.flare {
		position: absolute;
		inset: 0;
		background: radial-gradient(circle at 50% 20%, #fffdf0, #fff6cf 50%, #ffeaa0);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.6s ease 0.5s;
	}
	#sf-cv:global(.open) .flare {
		opacity: 1;
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(28px + env(safe-area-inset-bottom, 0px));
		z-index: 5;
		text-align: center;
		opacity: 0;
	}
	.cv-tap span {
		display: inline-block;
		padding: 11px 24px;
		border-radius: 99px;
		background: rgba(255, 252, 240, 0.92);
		color: var(--brown);
		font: 600 13px/1.3 var(--sans);
		letter-spacing: 0.24em;
		box-shadow: 0 8px 18px rgba(74, 47, 20, 0.2);
	}
	#sf-cv:global(.play) .cv-tap {
		animation:
			fade 0.8s ease 4.2s forwards,
			bob 2.2s ease-in-out 5s infinite;
	}
	#sf-cv:global(.open) .cv-tap {
		animation: none;
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes fade {
		to {
			opacity: 1;
		}
	}
	@keyframes bob {
		0%,
		100% {
			opacity: 1;
			transform: translateY(0);
		}
		50% {
			opacity: 1;
			transform: translateY(-4px);
		}
	}

	/* ---------- 进场 ---------- */
	.rs {
		animation: up 1s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes up {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.rv {
		opacity: 0;
		transform: translateY(16px);
		transition:
			opacity 0.9s ease,
			transform 0.9s ease;
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}

	/* ---------- 首屏 ---------- */
	.hero {
		position: relative;
		padding: 60px 24px 34px;
		text-align: center;
		background: linear-gradient(180deg, #ffe08a 0%, var(--sky1) 35%, var(--cream) 100%);
		overflow: hidden;
	}
	.h-k {
		font: 600 26px/1.2 var(--hand);
		color: var(--orange);
	}
	.h-nm {
		margin-top: 6px;
		font: 400 50px/1.2 var(--zh-hand);
		font-weight: 400;
		color: var(--brown);
	}
	.h-nm em {
		margin: 0 0.2em;
		font: italic 500 34px/1 var(--latin);
		color: var(--orange);
	}
	.h-pic {
		position: relative;
		width: 78%;
		margin: 34px auto 0;
	}
	.h-sun {
		position: absolute;
		left: 50%;
		top: 0;
		width: 170%;
		aspect-ratio: 1;
		transform: translate(-50%, -30%);
		border-radius: 50%;
		background: repeating-conic-gradient(rgba(248, 184, 23, 0.32) 0 7deg, transparent 7deg 20deg);
		-webkit-mask: radial-gradient(circle, #000 20%, transparent 62%);
		mask: radial-gradient(circle, #000 20%, transparent 62%);
		animation: spin 60s linear infinite;
	}
	.h-im {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		border-radius: 999px 999px 18px 18px;
		border: 8px solid #fff;
		background: linear-gradient(180deg, #ffd960, #fff1c4);
		box-shadow: 0 18px 34px rgba(107, 61, 18, 0.2);
	}
	.h-im > img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.h-ph {
		height: 100%;
		display: grid;
		place-items: center;
	}
	.h-ph svg {
		width: 52%;
		aspect-ratio: 1;
		height: auto;
	}
	.h-fl {
		position: absolute;
		right: -22%;
		bottom: -12%;
		width: 52%;
		pointer-events: none;
	}
	.h-fl img {
		width: 100%;
		filter: drop-shadow(0 10px 12px rgba(74, 47, 20, 0.25));
	}
	.h-dt {
		margin-top: 34px;
		font: 600 13px/1.6 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}

	/* ---------- 节 ---------- */
	.sec {
		padding: 54px 24px 10px;
	}
	.hd {
		text-align: center;
		margin-bottom: 22px;
	}
	.hd-f {
		display: block;
		width: 36px;
		height: 36px;
		margin: 0 auto 6px;
		animation: spin 24s linear infinite;
	}
	.hd h2 {
		font: 700 22px/1.3 var(--cn);
		letter-spacing: 0.12em;
		color: var(--brown);
	}
	.hd p {
		font: 600 21px/1.2 var(--hand);
		color: var(--orange);
	}

	.letter {
		position: relative;
		padding: 26px 22px;
		border-radius: 20px;
		background: #fff;
		box-shadow: 0 12px 26px rgba(107, 61, 18, 0.08);
		border-top: 6px solid var(--yellow);
	}
	.letter p + p {
		margin-top: 0.6em;
	}
	.sig {
		text-align: right;
		font: 400 26px/1.3 var(--zh-hand);
		color: var(--orange);
	}
	.sig em {
		margin: 0 0.3em;
		font: italic 500 22px/1 var(--latin);
	}

	/* 太阳里的日期 */
	.sunday {
		position: relative;
		width: 230px;
		aspect-ratio: 1;
		margin: 10px auto 0;
		display: grid;
		place-items: center;
	}
	.sd-rays {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: repeating-conic-gradient(var(--yellow) 0 8deg, transparent 8deg 22.5deg);
		-webkit-mask: radial-gradient(circle, transparent 54%, #000 55%, #000 70%, transparent 71%);
		mask: radial-gradient(circle, transparent 54%, #000 55%, #000 70%, transparent 71%);
		animation: spin 30s linear infinite;
	}
	.sd-in {
		width: 66%;
		aspect-ratio: 1;
		border-radius: 50%;
		display: grid;
		place-content: center;
		text-align: center;
		background: radial-gradient(circle at 40% 35%, #fff2a8, var(--yellow) 70%);
		box-shadow: 0 10px 30px rgba(248, 184, 23, 0.45);
	}
	.sd-m {
		font: 600 50px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--brown);
	}
	.sd-y {
		margin-top: 4px;
		font: 600 11px/1.4 var(--sans);
		letter-spacing: 0.14em;
		color: var(--brown);
	}
	.sub {
		margin-top: 10px;
		text-align: center;
		font: 500 13px/1.6 var(--sans);
		color: var(--mute);
		letter-spacing: 0.08em;
	}
	.cd {
		margin-top: 22px;
	}
	.dots {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
	}
	.dots p {
		aspect-ratio: 1;
		display: grid;
		place-content: center;
		text-align: center;
		border-radius: 50%;
		background: #fff;
		box-shadow:
			0 0 0 3px var(--yellow),
			0 8px 18px rgba(248, 184, 23, 0.25);
	}
	.dots b {
		font: 600 28px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--brown);
	}
	.dots small {
		font: 500 11px/1.6 var(--sans);
		color: var(--mute);
	}
	.cdt {
		text-align: center;
		font: 400 30px/1.5 var(--zh-hand);
		color: var(--orange);
	}
	.cdt:empty {
		display: none;
	}
	.flow {
		list-style: none;
		margin: 30px 0 0;
		padding: 0;
	}
	.flow li {
		display: grid;
		grid-template-columns: 26px max-content minmax(0, 1fr);
		gap: 14px;
		align-items: center;
		padding: 12px 0;
		border-bottom: 1px dashed var(--line);
	}
	.fi {
		width: 26px;
		height: 26px;
	}
	.flow time {
		font: 600 22px/1.3 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--orange);
	}
	.flow span {
		font: 600 16px/1.6 var(--cn);
	}
	.flow small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.gal {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 22px 14px;
	}
	.g {
		position: relative;
		margin: 0;
		padding: 7px 7px 0;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 22px rgba(107, 61, 18, 0.12);
		transform: rotate(var(--r));
		cursor: zoom-in;
	}
	.g:not(:has(figcaption)) {
		padding-bottom: 7px;
	}
	.g-im {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border-radius: 11px;
		background: linear-gradient(180deg, #ffe08a, #fff1c4);
	}
	.g-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.g-f {
		position: absolute;
		right: -12px;
		top: -12px;
		width: 40px;
		height: 40px;
		filter: drop-shadow(0 3px 3px rgba(74, 47, 20, 0.25));
	}
	.g figcaption {
		padding: 4px 0 6px;
		text-align: center;
		font: 600 19px/1.3 var(--hand);
		color: var(--orange);
	}
	.hint {
		margin-top: 18px;
		text-align: center;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.place {
		padding: 24px 22px;
		border-radius: 22px;
		background: linear-gradient(160deg, #ffd34d, var(--yellow));
		color: var(--brown);
		box-shadow: 0 12px 26px rgba(248, 184, 23, 0.3);
	}
	.vn {
		font: 700 24px/1.4 var(--cn);
	}
	.va {
		margin-top: 4px;
		font: 500 14px/1.8 var(--sans);
		color: rgba(74, 47, 20, 0.78);
	}
	.acts {
		display: flex;
		gap: 10px;
		margin-top: 18px;
	}
	.btn {
		display: inline-grid;
		place-items: center;
		min-height: 48px;
		padding: 0 22px;
		border-radius: 99px;
		font: 700 14px/1 var(--sans);
		letter-spacing: 0.12em;
		text-decoration: none;
	}
	.btn.line {
		border: 1.5px solid currentColor;
		background: transparent;
		color: inherit;
	}
	.btn.amber {
		border: 0;
		background: var(--brown);
		color: #fff6d6;
	}

	form {
		display: grid;
		gap: 16px;
	}
	.f label {
		display: block;
		font: 700 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
		color: var(--orange);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 1.5px solid var(--line);
		border-radius: 14px;
		background: #fff;
		color: var(--ink);
		font: 400 16px/1.5 var(--cn);
		resize: none;
	}
	.f select {
		min-height: 50px;
		-webkit-appearance: none;
		appearance: none;
		padding-right: 36px;
		background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23ee8a1c' stroke-width='1.4'/%3E%3C/svg%3E") right 14px center / 11px 7px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-color: var(--yellow);
	}
	.send {
		width: 100%;
		min-height: 52px;
		margin-top: 4px;
	}
	.ok {
		display: none;
		font: 400 28px/1.6 var(--zh-hand);
		color: var(--orange);
	}

	footer {
		position: relative;
		margin-top: 80px;
		padding: 100px 24px 70px;
		background: linear-gradient(180deg, #8dbb4c, var(--green) 40%, #557d2c);
		color: #fffbea;
		text-align: center;
		border-radius: 50% 50% 0 0 / 60px 60px 0 0;
	}
	.ft-f {
		position: absolute;
		left: 50%;
		top: -90px;
		width: 150px;
		transform: translateX(-50%);
		pointer-events: none;
	}
	.ft-f img {
		width: 100%;
		filter: drop-shadow(0 10px 14px rgba(40, 60, 20, 0.3));
	}
	.ty {
		font: 600 34px/1.2 var(--hand);
	}
	.ft {
		margin-top: 12px;
		font: 700 17px/1.6 var(--cn);
		letter-spacing: 0.1em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		color: rgba(255, 251, 234, 0.8);
	}
	footer :global(.credit) {
		color: rgba(255, 251, 234, 0.9);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(255, 251, 234, 0.65);
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}

	.mb {
		position: fixed;
		top: calc(14px + env(safe-area-inset-top, 0px));
		right: max(14px, calc(50% - 226px));
		z-index: 50;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 0;
		background: var(--orange);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 20px;
		height: 20px;
		fill: #fff;
	}
	.mb:global(.on) svg {
		animation: spin 4s linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		#sf-cv:global(.play) *,
		.rs {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		.scene,
		.flare {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #f6ecd2;
		}
		main {
			background: var(--cream);
			box-shadow: 0 0 40px rgba(107, 61, 18, 0.1);
		}
		#sf-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
