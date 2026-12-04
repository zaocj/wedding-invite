<!--
  港风电影 · 把婚礼拍成一部港片
  开屏（src/lib/scripts/cinema.js）：胶片片头倒数 3-2-1 → 白闪 → 出品字幕 → 上下黑边拉开、光斑扫过 → 两句黄色字幕；
  轻触后放映机闪两下、黑边合上，露出正文。
  正文是一张电影海报：毛笔片名、主演、演职员表，往下是剧情简介、上映日、场次（流程）、剧照（胶片条）、影院（地点）、订票（回执）、片尾字幕。
  字体：马善政毛笔（片名）+ 思源宋体 + Cormorant Garamond（数字、英文），都是 COS 上已托管的切片。
  JS 运行时才加的 class（play / open / in / shown / lock / on / has）写成 :global(...)。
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
	import coverJs from '$lib/scripts/cinema.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 横向胶片条，最多 9 张 */
	const album = $derived(albumOptions(data.album, 9));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const title = $derived(data.tagline || '我们结婚了');
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					`他叫${data.groom}，她叫${data.bride}。`,
					'一个普通的下午，两个人在人群里多看了对方一眼。后来的故事，有误会，有等待，也有很多个一起看日落的傍晚。',
					`${t.monthDayZh || '那一天'}，故事来到最重要的一场戏。这场戏，想请你坐在第一排。`
				]
	);
	const billing = $derived([
		['出品', '双方父母'],
		['监制', '亲朋好友'],
		['导演', data.groom],
		['编剧', data.bride],
		['摄影', '时光'],
		['剪辑', '回忆'],
		['配乐', '心跳']
	]);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');
	/** 电影票上的「座位」：由日期算出来的固定数字 */
	const seat = $derived(`${(t.M || 5) % 9 || 9} 排 ${(t.D || 1) % 20 || 20} 座`);

	const fontLinks = fontCssUrls(['ma-shan-zheng', 'noto-serif-sc', 'cormorant-garamond']);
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
		<h2>{cn}</h2>
		<p>{en}</p>
	</header>
{/snippet}

{#snippet scenePic()}
	{#if data.coverPhoto}
		<img src={data.coverPhoto} alt="" />
	{:else}
		<div class="dusk" aria-hidden="true"><i class="sun"></i><i class="sea"></i></div>
	{/if}
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="cn-cv" data-cover role="button" tabindex="0" aria-label="轻触，进场">
			<!-- 画面 -->
			<div class="scene">
				{@render scenePic()}
				<div class="leak" aria-hidden="true"></div>
				<div class="subs" aria-hidden="true">
					<p class="s1">{title}<small>We're getting married.</small></p>
					<p class="s2">{t.monthDayZh}，请你来<small>Please be there.</small></p>
				</div>
			</div>
			<!-- 上下黑边：先合着，拉开成宽银幕 -->
			<div class="bar top">
				<p class="cast"><small>领衔主演</small>{data.groom}　{data.bride}</p>
			</div>
			<div class="bar bot">
				<p class="rel"><b>{t.dateDot}</b>喜宴上映</p>
				<p class="cv-tap">轻触 · 入场</p>
			</div>
			<!-- 片头倒数 -->
			<div class="leader" aria-hidden="true">
				<div class="ring"><i class="sweep"></i><i class="cross"></i></div>
				<b class="n n3">3</b><b class="n n2">2</b><b class="n n1">1</b>
			</div>
			<p class="card" aria-hidden="true">{data.groom} · {data.bride}<small>联合出品</small></p>
			<div class="flash" aria-hidden="true"></div>
			<div class="grain" aria-hidden="true"></div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 海报 -->
		<section class="poster">
			<div class="p-pic rs">
				{@render scenePic()}
				<p class="p-tag">{t.Y || ''} 年度爱情巨制</p>
			</div>
			<h1 class="p-title rs" style="--d:.25s">{title}</h1>
			<p class="p-cast rs" style="--d:.4s"><small>领衔主演</small><b>{data.groom}</b><b>{data.bride}</b></p>
			<p class="p-rel rs" style="--d:.55s"><b>{t.M ? `${t.M}.${t.D}` : ''}</b>{t.weekZh} · 喜宴上映</p>
			<dl class="bill rs" style="--d:.7s">
				{#each billing as [k, v] (k)}<div><dt>{k}</dt><dd>{v}</dd></div>{/each}
			</dl>
		</section>

		<!-- 剧情简介 -->
		<section class="sec">
			{@render head('Synopsis', '剧情简介')}
			<div class="story rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
			</div>
		</section>

		<!-- 上映日 + 场次 -->
		<section class="sec">
			{@render head('Showtimes', '上映 · 场次')}
			<div class="day rv">
				<p class="big">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}</p>
				<p class="wk">{t.Y || ''}<br />{t.weekZh}</p>
			</div>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p data-cd-cells>距离上映还有 <b data-cd="d">--</b> 天 <b data-cd="h">--</b> 时 <b data-cd="m">--</b> 分</p>
				<p class="cdt" data-cd-text data-today="今日上映 · 全场满座" data-after="已圆满上映 · 感谢观影"></p>
			</div>
			{#if data.schedule.length}
				<ol class="shows rv">
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
							<em>第 {i + 1} 场</em>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 剧照 -->
		{#if gallery.length}
			<section class="sec stills">
				{@render head('Stills', '剧照')}
				{#if album.style === 'carousel'}
					<div class="strip rv" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="fr" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="fr-im" style="--h:{20 + ((i * 23) % 30)}">
									{#if p.url}<img src={p.url} alt={cap || `剧照 ${i + 1}`} loading="lazy" decoding="async" />{/if}
									{#if cap}<p class="subcap">{cap}</p>{/if}
								</div>
								{#if cap}<figcaption class="sr">{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
					<p class="hint">左右滑动{gallery.some((p) => p.url) ? ' · 轻触看大图' : ''}</p>
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="剧照"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--red);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--red);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 影院 -->
		<section class="sec">
			{@render head('Cinema', '放映影院')}
			<p class="vn rv">{data.venue}</p>
			<p class="va rv">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
			<div class="acts rv">
				<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
				<a class="btn red" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
			</div>
		</section>

		<!-- 订票 -->
		{#if data.rsvp}
			<section class="sec">
				{@render head('Tickets', '预留座位')}
				<div class="ticket rv">
					<div class="tk-top">
						<p class="tk-t">《{title}》</p>
						<div class="tk-row">
							<p><small>日期</small>{t.dateDot}</p>
							<p><small>开映</small>{t.hm}</p>
							<p><small>座位</small>{seat}</p>
						</div>
						<p class="tk-v">{data.venue}</p>
					</div>
					<form
						class="tk-form"
						method="post"
						action="/api/rsvp"
						autocomplete="off"
						data-rsvp
						data-ok="cn-ok"
						data-ok-yes="{'{name}'}，座位已为你留好。{t.monthDayZh}，不见不散"
						data-ok-no="{'{name}'}，谢谢你，下一场再约"
					>
						<input type="hidden" name="invitationId" value={invitationId} />
						<div class="f"><label for="cn-n">观众姓名</label><input id="cn-n" name="name" type="text" maxlength="40" required /></div>
						<div class="f">
							<label for="cn-c">几位观影</label>
							<select id="cn-c" name="guests">
								<option value="1">1 人</option>
								<option value="2">2 人</option>
								<option value="3">3 人</option>
								<option value="4">4 人</option>
								<option value="5">5 人及以上</option>
								<option value="0">这场去不了</option>
							</select>
						</div>
						<div class="f"><label for="cn-w">影评 · 想说的话</label><textarea id="cn-w" name="message" rows="3" maxlength="500"></textarea></div>
						<button class="btn red send" type="submit">确认留座</button>
					</form>
					<p id="cn-ok" class="ok" role="status"></p>
				</div>
			</section>
		{/if}

		<footer>
			<p class="end rv">全剧终</p>
			<p class="thx rv">特别鸣谢<br />每一位到场的你</p>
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
		--paper: #efe6d2;
		--ink: #15110e;
		--mute: #7a6e5f;
		--line: rgba(21, 17, 14, 0.18);
		--red: #c22a1d;
		--sub: #f7d64a;
		--brush: 'Ma Shan Zheng', 'STXingkai', 'Kaiti SC', cursive;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		--bar: 17vh;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--paper);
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

	/* 没有封面照时的画面：海边日落 */
	.dusk {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: linear-gradient(180deg, #2b2034 0%, #7a3b3b 38%, #d77a45 58%, #f0b264 66%, #3a2a2c 66.4%, #1d1716 100%);
	}
	.dusk .sun {
		position: absolute;
		left: 50%;
		top: 52%;
		width: 34%;
		aspect-ratio: 1;
		border-radius: 50%;
		transform: translate(-50%, -50%);
		background: radial-gradient(circle, #ffe3a3 0 45%, rgba(255, 200, 120, 0.4) 62%, transparent 70%);
	}
	.dusk .sea {
		position: absolute;
		left: 0;
		right: 0;
		top: 66.4%;
		bottom: 0;
		background: repeating-linear-gradient(180deg, transparent 0 6px, rgba(255, 196, 120, 0.14) 6px 7px);
	}

	/* ---------- 开屏 ---------- */
	#cn-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		background: #000;
		color: #f4ead6;
		cursor: pointer;
		outline: none;
		transition: opacity 0.7s ease 0.9s;
	}
	#cn-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.scene {
		position: absolute;
		inset: 0;
		opacity: 0;
	}
	.scene > img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	#cn-cv:global(.play) .scene {
		animation:
			fade 0.8s ease 3.1s forwards,
			zoom 14s linear 3.1s forwards;
	}
	@keyframes zoom {
		from {
			transform: scale(1.08);
		}
		to {
			transform: scale(1);
		}
	}
	.leak {
		position: absolute;
		inset: -20% -60%;
		background: radial-gradient(40% 35% at 50% 50%, rgba(255, 150, 70, 0.55), rgba(255, 90, 40, 0.18) 55%, transparent 75%);
		opacity: 0;
		transform: translateX(-60%);
	}
	#cn-cv:global(.play) .leak {
		animation: leak 3.2s ease-in-out 3.3s forwards;
	}
	@keyframes leak {
		0% {
			opacity: 0;
			transform: translateX(-60%);
		}
		30% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: translateX(60%);
		}
	}
	.subs {
		position: absolute;
		left: 16px;
		right: 16px;
		bottom: calc(var(--bar) + 22px);
		text-align: center;
	}
	.subs p {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		opacity: 0;
		font: 600 21px/1.4 var(--cn);
		color: var(--sub);
		letter-spacing: 0.06em;
		text-shadow:
			0 0 3px #000,
			0 1px 2px #000,
			0 0 1px #000;
	}
	.subs small {
		display: block;
		font: italic 500 16px/1.4 var(--latin);
		color: #fff;
		letter-spacing: 0.02em;
	}
	#cn-cv:global(.play) .s1 {
		animation: sub 2.4s ease 4.1s forwards;
	}
	#cn-cv:global(.play) .s2 {
		animation: fade 0.5s ease 6.6s forwards;
	}
	@keyframes sub {
		0%,
		100% {
			opacity: 0;
		}
		12%,
		86% {
			opacity: 1;
		}
	}

	/* 上下黑边：从中间合着 → 拉开到宽银幕 */
	.bar {
		position: absolute;
		left: 0;
		right: 0;
		height: 50.5%;
		background: #000;
		z-index: 2;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		text-align: center;
		transition: height 0.6s cubic-bezier(0.7, 0, 0.3, 1);
	}
	.bar.top {
		top: 0;
		padding-top: env(safe-area-inset-top, 0px);
	}
	.bar.bot {
		bottom: 0;
		padding-bottom: env(safe-area-inset-bottom, 0px);
	}
	#cn-cv:global(.play) .bar {
		animation: bars 1.3s cubic-bezier(0.7, 0, 0.2, 1) 3s forwards;
	}
	@keyframes bars {
		to {
			height: var(--bar);
		}
	}
	#cn-cv:global(.open) .bar {
		animation: none;
		height: 50.5%;
	}
	.bar > * {
		opacity: 0;
	}
	#cn-cv:global(.play) .bar > * {
		animation: fade 1s ease 4.4s forwards;
	}
	#cn-cv:global(.open) .bar > * {
		animation: none;
		opacity: 0;
		transition: opacity 0.2s;
	}
	.cast {
		font: 700 20px/1.4 var(--cn);
		letter-spacing: 0.2em;
	}
	.cast small,
	.rel b {
		display: block;
		font: 400 11px/1.6 var(--sans);
		letter-spacing: 0.4em;
		color: rgba(244, 234, 214, 0.6);
	}
	.rel {
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.3em;
	}
	.rel b {
		font: 500 22px/1.2 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: #f4ead6;
		letter-spacing: 0.12em;
	}
	.cv-tap {
		margin-top: 12px;
		padding: 6px 16px;
		border: 1px solid rgba(244, 234, 214, 0.45);
		font: 400 12px/1.4 var(--sans);
		letter-spacing: 0.4em;
	}
	#cn-cv:global(.play) .cv-tap {
		animation:
			fade 1s ease 5s forwards,
			blink 1.6s steps(2) 6s infinite;
	}
	#cn-cv:global(.open) .cv-tap {
		animation: none;
		opacity: 0;
	}
	@keyframes blink {
		50% {
			opacity: 0.35;
		}
	}

	/* 片头倒数 */
	.leader {
		position: absolute;
		inset: 0;
		z-index: 3;
		display: grid;
		place-items: center;
		background: #c9bfae;
		color: #1c1713;
		pointer-events: none;
	}
	#cn-cv:global(.play) .leader {
		animation: gone 0.05s linear 2.05s forwards;
	}
	@keyframes gone {
		to {
			opacity: 0;
		}
	}
	.ring {
		position: absolute;
		width: min(78vw, 360px);
		aspect-ratio: 1;
		border-radius: 50%;
		border: 3px solid #1c1713;
		box-shadow:
			inset 0 0 0 14px #c9bfae,
			inset 0 0 0 16px #1c1713;
		overflow: hidden;
	}
	.sweep {
		position: absolute;
		inset: 0;
		background: conic-gradient(rgba(28, 23, 19, 0.38) 0 var(--a, 0deg), transparent 0);
		border-radius: 50%;
	}
	#cn-cv:global(.play) .sweep {
		animation: sweep 0.6s linear 0.2s 3;
	}
	@property --a {
		syntax: '<angle>';
		inherits: false;
		initial-value: 0deg;
	}
	@keyframes sweep {
		from {
			--a: 0deg;
		}
		to {
			--a: 360deg;
		}
	}
	.cross {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(#1c1713, #1c1713) center / 2px 100% no-repeat,
			linear-gradient(#1c1713, #1c1713) center / 100% 2px no-repeat;
		opacity: 0.7;
	}
	.n {
		position: relative;
		grid-area: 1 / 1;
		font: 500 min(56vw, 260px) / 1 var(--latin);
		font-feature-settings: 'lnum' 1;
		opacity: 0;
	}
	#cn-cv:global(.play) .n {
		animation: flash-n 0.6s steps(1) var(--t) 1;
	}
	.n3 {
		--t: 0.2s;
	}
	.n2 {
		--t: 0.8s;
	}
	.n1 {
		--t: 1.4s;
	}
	@keyframes flash-n {
		0%,
		99% {
			opacity: 1;
		}
	}
	.card {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		z-index: 3;
		transform: translateY(-50%);
		text-align: center;
		font: 600 24px/1.5 var(--cn);
		letter-spacing: 0.3em;
		padding-left: 0.3em;
		opacity: 0;
	}
	.card small {
		display: block;
		margin-top: 6px;
		font: 400 12px/1.6 var(--sans);
		letter-spacing: 0.6em;
		color: rgba(244, 234, 214, 0.6);
	}
	#cn-cv:global(.play) .card {
		animation: card 1.1s ease 2.15s forwards;
	}
	@keyframes card {
		0% {
			opacity: 0;
		}
		25%,
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
	.flash {
		position: absolute;
		inset: 0;
		z-index: 4;
		background: #fff8ea;
		opacity: 0;
		pointer-events: none;
	}
	#cn-cv:global(.play) .flash {
		animation: flash 0.35s ease 2s;
	}
	#cn-cv:global(.open) .flash {
		animation: flicker 0.6s steps(1);
	}
	@keyframes flash {
		0% {
			opacity: 0.95;
		}
		100% {
			opacity: 0;
		}
	}
	@keyframes flicker {
		0%,
		40% {
			opacity: 0.55;
		}
		20%,
		60%,
		100% {
			opacity: 0;
		}
	}
	/* 胶片颗粒：一张噪点图来回抖 */
	.grain {
		position: absolute;
		inset: -50%;
		z-index: 5;
		pointer-events: none;
		opacity: 0.13;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		animation: grain 0.5s steps(5) infinite;
	}
	@keyframes grain {
		0% {
			transform: translate(0, 0);
		}
		20% {
			transform: translate(-6%, 4%);
		}
		40% {
			transform: translate(5%, -7%);
		}
		60% {
			transform: translate(-3%, 8%);
		}
		80% {
			transform: translate(7%, 3%);
		}
	}
	@keyframes fade {
		to {
			opacity: 1;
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

	/* ---------- 海报 ---------- */
	.poster {
		padding: 0 0 40px;
		text-align: center;
	}
	.p-pic {
		position: relative;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: #222;
	}
	.p-pic > img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.p-pic::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent 55%, var(--paper));
	}
	.p-tag {
		position: absolute;
		top: calc(18px + env(safe-area-inset-top, 0px));
		left: 0;
		right: 0;
		z-index: 1;
		font: 500 12px/1.4 var(--sans);
		letter-spacing: 0.5em;
		padding-left: 0.5em;
		color: #fff;
		text-shadow: 0 1px 6px rgba(0, 0, 0, 0.5);
	}
	.p-title {
		position: relative;
		z-index: 1;
		margin-top: -96px;
		font: 400 76px/1.05 var(--brush);
		color: var(--red);
		text-shadow: 0 2px 0 var(--paper);
	}
	.p-cast {
		margin-top: 14px;
		display: flex;
		justify-content: center;
		align-items: baseline;
		gap: 18px;
		font: 900 22px/1.4 var(--cn);
		letter-spacing: 0.12em;
	}
	.p-cast small {
		font: 400 11px/1 var(--sans);
		letter-spacing: 0.3em;
		color: var(--mute);
	}
	.p-rel {
		margin-top: 12px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.2em;
		color: var(--mute);
	}
	.p-rel b {
		margin-right: 10px;
		font: 500 30px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--ink);
		letter-spacing: 0.04em;
	}
	.bill {
		margin: 26px 26px 0;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px 14px;
		font: 400 11px/1.6 var(--sans);
		color: var(--mute);
	}
	.bill div {
		display: flex;
		gap: 4px;
	}
	.bill dd {
		margin: 0;
		color: var(--ink);
		font-weight: 600;
	}

	/* ---------- 节 ---------- */
	.sec {
		padding: 56px 24px 10px;
	}
	.hd {
		display: flex;
		align-items: baseline;
		gap: 12px;
		margin-bottom: 22px;
	}
	.hd h2 {
		font: 900 22px/1.3 var(--cn);
		letter-spacing: 0.1em;
		color: var(--red);
	}
	.hd p {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 10px;
		font: italic 500 16px/1 var(--latin);
		color: var(--mute);
	}
	.hd p::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--line);
	}
	.story p + p {
		margin-top: 0.9em;
	}
	.story p:first-child {
		font: 700 19px/1.7 var(--cn);
	}

	.day {
		display: flex;
		align-items: flex-end;
		gap: 14px;
	}
	.big {
		font: 500 92px/0.85 var(--latin);
		font-feature-settings: 'lnum' 1;
	}
	.wk {
		padding-bottom: 6px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.14em;
		color: var(--mute);
	}
	.cd {
		margin-top: 18px;
		padding: 10px 14px;
		background: var(--ink);
		color: var(--paper);
		font: 400 13px/1.8 var(--sans);
		letter-spacing: 0.08em;
	}
	.cd b {
		font: 500 22px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--sub);
		margin: 0 2px;
	}
	.cdt {
		font: 700 16px/1.8 var(--cn);
		color: var(--sub);
	}
	.cdt:empty {
		display: none;
	}
	.shows {
		list-style: none;
		padding: 0;
		margin-top: 22px;
	}
	.shows li {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr) max-content;
		gap: 16px;
		align-items: baseline;
		padding: 14px 0;
		border-bottom: 1px dashed var(--line);
	}
	.shows time {
		font: 500 26px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
	}
	.shows span {
		font: 700 16px/1.5 var(--cn);
	}
	.shows small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}
	.shows em {
		font: normal 400 11px/1 var(--sans);
		letter-spacing: 0.1em;
		color: var(--red);
	}

	/* 剧照：横向胶片条，上下有齿孔 */
	.stills {
		padding-left: 0;
		padding-right: 0;
	}
	.stills .hd,
	.stills .hint {
		padding: 0 24px;
	}
	.strip {
		display: flex;
		gap: 0;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding: 0 24px;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}
	.strip::-webkit-scrollbar {
		display: none;
	}
	.fr {
		position: relative;
		flex: 0 0 76%;
		margin: 0;
		padding: 26px 8px;
		background: #14110f;
		scroll-snap-align: center;
		cursor: zoom-in;
	}
	.fr::before,
	.fr::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		height: 10px;
		background: repeating-linear-gradient(90deg, transparent 0 7px, #efe6d2 7px 17px, transparent 17px 24px);
		border-radius: 2px;
	}
	.fr::before {
		top: 8px;
	}
	.fr::after {
		bottom: 8px;
	}
	.fr-im {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: linear-gradient(160deg, hsl(var(--h) 35% 38%), hsl(calc(var(--h) + 10) 30% 20%));
	}
	.fr-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.fr-im .subcap {
		position: absolute;
		left: 8px;
		right: 8px;
		bottom: 10px;
		text-align: center;
		font: 600 15px/1.4 var(--cn);
		color: var(--sub);
		text-shadow:
			0 0 3px #000,
			0 1px 2px #000;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.hint {
		margin-top: 12px;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.vn {
		font: 900 26px/1.4 var(--cn);
	}
	.va {
		margin-top: 6px;
		font: 400 14px/1.8 var(--sans);
		color: var(--mute);
	}
	.acts {
		display: flex;
		gap: 10px;
		margin-top: 22px;
	}
	.btn {
		display: inline-grid;
		place-items: center;
		min-height: 48px;
		padding: 0 22px;
		border-radius: 2px;
		font: 600 14px/1 var(--sans);
		letter-spacing: 0.14em;
		text-decoration: none;
	}
	.btn.line {
		border: 1.5px solid var(--ink);
		background: transparent;
		color: var(--ink);
	}
	.btn.red {
		border: 0;
		background: var(--red);
		color: #fff7ea;
	}

	/* 电影票 */
	.ticket {
		position: relative;
		background: #f8f1e1;
		border: 1px solid var(--line);
		box-shadow: 0 10px 30px rgba(21, 17, 14, 0.1);
	}
	.tk-top {
		position: relative;
		padding: 20px 20px 22px;
		border-bottom: 2px dashed var(--line);
	}
	.tk-top::before,
	.tk-top::after {
		content: '';
		position: absolute;
		bottom: -12px;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: var(--paper);
		border: 1px solid var(--line);
	}
	.tk-top::before {
		left: -12px;
		clip-path: inset(0 0 0 50%);
	}
	.tk-top::after {
		right: -12px;
		clip-path: inset(0 50% 0 0);
	}
	.tk-t {
		font: 900 20px/1.4 var(--cn);
		color: var(--red);
	}
	.tk-row {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
		margin-top: 12px;
		font: 600 14px/1.4 var(--sans);
		white-space: nowrap;
	}
	.tk-row small {
		display: block;
		font-weight: 400;
		font-size: 11px;
		color: var(--mute);
		letter-spacing: 0.12em;
	}
	.tk-v {
		margin-top: 10px;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}
	.tk-form {
		display: grid;
		gap: 16px;
		padding: 22px 20px 22px;
	}
	.f label {
		display: block;
		font: 600 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 10px 0;
		border: 0;
		border-bottom: 1.5px solid var(--ink);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: 400 16px/1.5 var(--cn);
		resize: none;
	}
	.f select {
		min-height: 46px;
		-webkit-appearance: none;
		appearance: none;
		padding-right: 20px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%2315110e' stroke-width='1.2'/%3E%3C/svg%3E") right 2px center / 10px 6px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--red);
	}
	.send {
		width: 100%;
		min-height: 52px;
		margin-top: 4px;
	}
	.ok {
		display: none;
		padding: 0 20px 22px;
		font: 700 19px/1.7 var(--cn);
		color: var(--red);
	}

	footer {
		margin-top: 64px;
		padding: 64px 24px 70px;
		background: #0f0c0a;
		color: #f4ead6;
		text-align: center;
	}
	.end {
		font: 400 52px/1.1 var(--brush);
		color: #f4ead6;
	}
	.thx {
		margin-top: 22px;
		font: 400 14px/2 var(--cn);
		letter-spacing: 0.3em;
		color: rgba(244, 234, 214, 0.7);
	}
	.ft {
		margin-top: 22px;
		font: 700 16px/1.6 var(--cn);
		letter-spacing: 0.12em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		color: rgba(244, 234, 214, 0.55);
	}
	footer :global(.credit) {
		color: rgba(244, 234, 214, 0.7);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(244, 234, 214, 0.45);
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
		background: var(--ink);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 20px;
		height: 20px;
		fill: var(--paper);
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
		.grain,
		.rs {
			animation: none;
		}
		#cn-cv:global(.play) * {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		#cn-cv {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #ddd2bb;
		}
		main {
			background: var(--paper);
			box-shadow: 0 0 40px rgba(21, 17, 14, 0.15);
		}
		#cn-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
