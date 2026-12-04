<!--
  信封甜心 · 粉色爱心信封请帖
  原稿：「子墨 & 念安 · 婚礼请柬.html」。开屏拆信封在 src/lib/scripts/sweet-envelope.js，公共交互在 src/lib/scripts/invite.js。
  原稿的文案全部换成 props.data；没传照片时显示原稿的小人儿插画（sweet-art.ts）。
  补了音乐按钮、导航按钮、备案号；原稿的深色模式没有移植（和其它模板一致）。正文字体用系统黑体（苹方），不托管 Noto Sans SC。
  JS 运行时才加的 class（open / go / shown / lock / has / on / in）写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, clock12, dateTexts } from './format';
	import { SWEET_ART } from './sweet-art';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/sweet-envelope.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册样式和参数来自 data.album；不填 = 原稿的拍立得照片墙，最多 6 张 */
	const album = $derived(albumOptions(data.album, 6));
	const gallery = $derived(data.gallery.slice(0, album.max));
	/** 2027 年 5 月 1 日 周六 */
	const dateLine = $derived(t.Y ? `${t.Y} 年 ${t.M} 月 ${t.D} 日 ${t.weekShort}` : '');
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'遇见你以后，平凡的日子都变得软软甜甜的。',
					`${t.monthDayZh}，我们要在最爱的人面前，许下一生的约定。想请你来，一起分享这一天的开心。`
				]
	);
	/** 下午 4:30 开始入席：有迎宾时间用迎宾时间，没有取流程第一项，再没有用婚礼时间 */
	const seatTime = $derived.by(() => {
		const m = (data.receptionTime || data.schedule[0]?.time || t.hm).match(/^(\d{1,2}):(\d\d)$/);
		return m ? `${clock12(+m[1], m[2])} 开始入席` : '';
	});

	/** 拍立得：每格的倾斜角度和比例（来自原稿） */
	const POL: [string, string][] = [
		['-3deg', '1/1'],
		['2.5deg', '4/5'],
		['2deg', '4/5'],
		['-2.5deg', '1/1'],
		['-1.5deg', '1/1'],
		['3deg', '4/5']
	];
	const fontLinks = fontCssUrls(['zcool-kuaile']);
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

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	<svg width="0" height="0" style="position:absolute" aria-hidden="true">
		<symbol id="se-h" viewBox="0 0 24 22"
			><path d="M12 21S1.5 14.6 1.5 7.6A5.6 5.6 0 0 1 12 4.9 5.6 5.6 0 0 1 22.5 7.6C22.5 14.6 12 21 12 21z" /></symbol
		>
	</svg>

	{#if !preview}
		<div id="se-cv" data-cover role="button" tabindex="0" aria-label="打开婚礼请柬">
			<div class="env">
				<div class="back"></div>
				<div class="cin"><b>我们结婚啦</b><small>{t.dateDot}</small></div>
				<div class="flap"></div>
				<div class="pocket"></div>
				<div class="seal"><svg viewBox="0 0 24 22"><use href="#se-h" /></svg></div>
			</div>
			<p class="tap">轻点信封，打开请帖</p>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<section class="hero">
			<svg class="dc d1" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<svg class="dc d2" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<svg class="dc d3" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<svg class="dc d4" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<p class="top rs" style="--d:.3s">{data.tagline || '我们要结婚啦'}</p>
			<div class="arch rs" style="--d:.6s">
				{#if data.coverPhoto}
					<img src={data.coverPhoto} alt="" />
				{:else}
					<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{@html SWEET_ART[0]}</svg>
				{/if}
			</div>
			<div class="nm rs" style="--d:1s">
				<span>{data.groom}</span><svg class="hs" viewBox="0 0 24 22"><use href="#se-h" /></svg><span>{data.bride}</span>
			</div>
			<p class="dt rs" style="--d:1.2s">{dateLine}</p>
			<p class="sub rs" style="--d:1.4s">诚邀您来见证我们的幸福</p>
		</section>

		<section class="blk">
			<div class="note">
				<h2 class="hd">请 柬</h2>
				<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<div class="sign">{data.groom} &amp; {data.bride}</div>
			</div>
		</section>

		<section class="blk cd" data-countdown={data.date} data-cd-hide-when-done aria-label="婚礼倒计时">
			<h2 class="hd">倒 计 时</h2>
			<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<div class="cds" data-cd-cells>
				<div class="cell c1"><b data-cd="d">--</b><span>天</span></div>
				<div class="cell c2"><b data-cd="h">--</b><span>时</span></div>
				<div class="cell c3"><b data-cd="m">--</b><span>分</span></div>
				<div class="cell c4"><b data-cd="s">--</b><span>秒</span></div>
			</div>
			<p
				class="cdt"
				data-cd-text
				data-tpl="还有 {'{d}'} 天，我们就结婚啦"
				data-today="今天，我们结婚啦"
				data-after="谢谢你，和我们一起走过这一天"
			>
				再等等，我们就结婚啦
			</p>
		</section>

		{#if gallery.length}
			<section class="blk wall">
				<h2 class="hd">我们的小时光</h2>
				<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
				{#if album.style === 'carousel'}
					<div class="poa" data-lightbox>
						{#each gallery as p, i (i)}
							{@const f = POL[i % 6]}
							{@const cap = p.title || p.caption || ''}
							<figure class="pol" style="--r:{f[0]}" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="im" style="aspect-ratio:{f[1]}">
									{#if p.url}
										<img src={p.url} alt="" loading="lazy" decoding="async" />
									{:else}
										<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{@html SWEET_ART[(i % 6) + 1]}</svg>
									{/if}
								</div>
								<figcaption>{cap}</figcaption>
							</figure>
						{/each}
					</div>
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="我们的小时光"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--rose);--al-card:var(--card);--al-card-accent:var(--deep);--al-font:var(--disp)"
					/>
				{/if}
			</section>
		{/if}

		<section class="blk">
			<h2 class="hd">时间与地点</h2>
			<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
			<div class="pl">
				<div class="cal"><i>{t.M ? `${t.M}月` : ''}</i><b>{t.day}</b><span>{t.weekShort}</span></div>
				<div>
					<div class="v1">{data.venue}</div>
					<div class="v2">{data.address}</div>
					<div class="v3">{seatTime}</div>
				</div>
			</div>
			<div class="acts">
				<button class="pill" type="button" data-copy={data.address}>复制地址</button>
				<a class="pill" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航</a>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="blk sched">
				<h2 class="hd">当天安排</h2>
				<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
				<ol class="tl">
					{#each data.schedule as s, i (i)}
						<li>
							<svg viewBox="0 0 24 22"><use href="#se-h" /></svg><time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="blk rsvp" id="rsvp">
				<h2 class="hd">期待你的回复</h2>
				<svg class="hh" viewBox="0 0 24 22"><use href="#se-h" /></svg>
				<form
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="ok"
					data-ok-yes="{'{name}'}，收到啦！{t.monthDayZh}，我们等你"
					data-ok-no="{'{name}'}，谢谢你告诉我们，心意收到啦"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<input type="hidden" name="attending" value="yes" />
					<div><label for="se-n">你的名字</label><input type="text" id="se-n" name="name" maxlength="40" required /></div>
					<div>
						<span class="lab">能来吗</span>
						<div class="pick" data-pick="attending">
							<button type="button" aria-pressed="true" data-v="yes">一定到</button>
							<button type="button" aria-pressed="false" data-v="no">去不了</button>
						</div>
					</div>
					<div>
						<label for="se-w">想对我们说的话</label><textarea id="se-w" name="message" rows="2" maxlength="500"></textarea>
					</div>
					<button class="pill send" type="submit">发送回执</button>
				</form>
				<p id="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			{data.groom} &amp; {data.bride}<small>{t.dateDot} {data.city}</small>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--bg: #fff4f1;
		--bg2: #fde7e7;
		--ink: #5b3f45;
		--mute: #8c6f75;
		--rose: #e58b9d;
		--deep: #b4506a;
		--card: #ffffff;
		--pk: #f9cfd6;
		--pe: #fbd3bf;
		--bu: #fbebb5;
		--sa: #cfe2c9;
		--disp: 'ZCOOL KuaiLe', 'Yuanti SC', 'STXingkai', 'Kaiti SC', cursive;
		--sans: 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--bg);
		color: var(--ink);
		font: 300 16px/1.95 var(--sans);
		letter-spacing: 0.05em;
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
	.blk {
		padding: 68px 26px;
		text-align: center;
	}
	.hd {
		font: 400 31px/1.4 var(--disp);
		color: var(--deep);
		letter-spacing: 0.14em;
	}
	.hh {
		display: block;
		width: 22px;
		height: 20px;
		margin: 8px auto 28px;
		fill: var(--rose);
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	.pill {
		display: inline-block;
		padding: 10px 30px;
		border: 0;
		border-radius: 99px;
		background: var(--rose);
		color: #fff;
		font: inherit;
		font-size: 15px;
		letter-spacing: 0.2em;
		text-decoration: none;
		transition: background 0.2s;
	}
	.pill:hover {
		background: var(--deep);
	}
	.pill:focus-visible {
		outline: 3px solid var(--deep);
		outline-offset: 3px;
	}
	.pill:disabled {
		opacity: 0.6;
	}

	/* 开屏：信封 */
	#se-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 44px;
		cursor: pointer;
		outline: none;
		will-change: opacity, transform;
		background:
			radial-gradient(circle at 25% 18%, #ffe1e5, transparent 55%),
			radial-gradient(circle at 82% 85%, #ffe9d6, transparent 55%),
			#fff4f1;
	}
	#se-cv:global(.go) {
		opacity: 0;
		transform: scale(1.05);
		pointer-events: none;
		transition:
			opacity 0.9s,
			transform 0.9s;
	}
	.env {
		position: relative;
		width: min(78vw, 300px);
		aspect-ratio: 3/2;
		perspective: 900px;
	}
	.env > * {
		position: absolute;
	}
	.flap,
	.cin,
	.seal {
		will-change: transform;
		backface-visibility: hidden;
	}
	.back {
		inset: 0;
		background: #f0a9b7;
		border-radius: 8px;
	}
	.cin {
		left: 8%;
		right: 8%;
		top: 8%;
		bottom: 8%;
		z-index: 1;
		background: #fffbf5;
		border-radius: 6px;
		display: grid;
		place-content: center;
		text-align: center;
		color: #b4506a;
		transition: transform 0.9s cubic-bezier(0.3, 0.8, 0.3, 1) 0.55s;
	}
	.cin b {
		font: 400 24px/1.3 var(--disp);
		letter-spacing: 0.12em;
	}
	.cin small {
		font-size: 13px;
		letter-spacing: 0.3em;
		color: #8c6f75;
	}
	.pocket {
		inset: 0;
		z-index: 3;
		background: linear-gradient(160deg, #f9c9d2, #f4b2bf);
		border-radius: 8px;
		clip-path: polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%);
	}
	.flap {
		left: 0;
		right: 0;
		top: 0;
		height: 56%;
		z-index: 4;
		background: #ec9fae;
		clip-path: polygon(0 0, 100% 0, 50% 100%);
		transform-origin: top;
		transition: transform 0.7s ease;
	}
	.seal {
		left: 50%;
		top: 56%;
		z-index: 5;
		width: 40px;
		height: 40px;
		margin: -20px 0 0 -20px;
		border-radius: 50%;
		background: #d9576f;
		display: grid;
		place-items: center;
		box-shadow: 0 3px 8px rgba(180, 80, 106, 0.4);
		transition: opacity 0.25s;
	}
	.seal svg {
		width: 18px;
		height: 16px;
		fill: #fff;
	}
	#se-cv:global(.open) .flap {
		transform: rotateX(180deg);
		z-index: 0;
		transition:
			transform 0.7s ease,
			z-index 0s 0.35s;
	}
	#se-cv:global(.open) .cin {
		transform: translateY(-62%);
	}
	#se-cv:global(.open) .seal {
		opacity: 0;
	}
	.tap {
		font: 400 19px var(--disp);
		color: #b4506a;
		letter-spacing: 0.2em;
		animation: bob 2s ease-in-out infinite;
	}
	#se-cv:global(.open) .tap {
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes bob {
		50% {
			transform: translateY(-6px);
		}
	}

	/* 首屏 */
	.rs {
		will-change: opacity, transform;
		animation: rise 1.1s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(16px);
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
		background:
			radial-gradient(circle at 20% 10%, var(--bg2), transparent 55%),
			radial-gradient(circle at 85% 90%, var(--bg2), transparent 55%);
	}
	.top {
		font: 400 22px var(--disp);
		color: var(--rose);
		letter-spacing: 0.3em;
	}
	.arch {
		width: min(66%, 260px);
		aspect-ratio: 3/4;
		margin: 22px 0 26px;
		border-radius: 999px 999px 14px 14px;
		overflow: hidden;
		position: relative;
		border: 6px solid #fff;
		box-shadow:
			0 0 0 2px var(--pk),
			0 18px 40px rgba(196, 95, 120, 0.25);
	}
	.arch svg,
	.arch img,
	.im svg,
	.im img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
	}
	.nm {
		display: flex;
		align-items: center;
		gap: 14px;
		font: 400 36px/1.3 var(--disp);
		letter-spacing: 0.12em;
	}
	.hs {
		width: 24px;
		height: 22px;
		flex: none;
		fill: var(--rose);
	}
	.dt {
		margin-top: 10px;
		font-size: 17px;
		letter-spacing: 0.24em;
	}
	.sub {
		margin-top: 4px;
		color: var(--mute);
		font-size: 14px;
		letter-spacing: 0.26em;
	}
	.dc {
		position: absolute;
		fill: var(--rose);
		opacity: 0.45;
	}
	.d1 {
		left: 8%;
		top: 12%;
		width: 20px;
		height: 18px;
		transform: rotate(-14deg);
	}
	.d2 {
		right: 10%;
		top: 20%;
		width: 14px;
		height: 13px;
		transform: rotate(12deg);
	}
	.d3 {
		left: 12%;
		bottom: 18%;
		width: 12px;
		height: 11px;
		transform: rotate(10deg);
	}
	.d4 {
		right: 8%;
		bottom: 12%;
		width: 22px;
		height: 20px;
		transform: rotate(-10deg);
	}

	/* 邀请语 */
	.note {
		background: var(--card);
		border-radius: 30px;
		padding: 42px 28px;
		box-shadow: 0 14px 34px rgba(196, 95, 120, 0.14);
	}
	.note p {
		max-width: 24em;
		margin: 0 auto;
		color: var(--mute);
	}
	.note p + p {
		margin-top: 14px;
	}
	.sign {
		margin-top: 26px;
		font: 400 26px var(--disp);
		color: var(--deep);
		letter-spacing: 0.16em;
	}

	/* 倒计时 */
	.cd {
		background: var(--bg2);
		border-radius: 40px 40px 0 0;
	}
	.cds {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 10px;
		max-width: 360px;
		margin: 0 auto 6px;
	}
	.cell {
		border-radius: 22px;
		padding: 16px 0 12px;
		color: #5b3f45;
	}
	.cell b {
		display: block;
		font: 400 clamp(28px, 8.5vw, 38px) / 1.2 var(--disp);
	}
	.cell span {
		font-size: 13px;
		letter-spacing: 0.2em;
	}
	.c1 {
		background: var(--pk);
	}
	.c2 {
		background: var(--pe);
		transform: translateY(10px);
	}
	.c3 {
		background: var(--bu);
	}
	.c4 {
		background: var(--sa);
		transform: translateY(10px);
	}
	.cdt {
		margin-top: 32px;
		color: var(--mute);
		font-size: 15px;
		letter-spacing: 0.2em;
	}

	/* 照片墙：拍立得 */
	.wall {
		background: var(--bg2);
		padding-top: 12px;
	}
	.poa {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 30px 16px;
	}
	.pol {
		position: relative;
		margin: 0;
		padding: 8px 8px 36px;
		background: #fff;
		box-shadow: 0 10px 22px rgba(196, 95, 120, 0.18);
		transform: rotate(var(--r));
	}
	.pol:nth-child(even) {
		margin-top: 32px;
	}
	.pol::before {
		content: '';
		position: absolute;
		z-index: 1;
		top: -10px;
		left: 50%;
		width: 56px;
		height: 18px;
		margin-left: -28px;
		background: rgba(251, 235, 181, 0.85);
		transform: rotate(-4deg);
	}
	.pol[data-lb] {
		cursor: zoom-in;
	}
	.im {
		position: relative;
		overflow: hidden;
		background: var(--pk);
	}
	.pol figcaption {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 7px;
		font: 400 16px var(--disp);
		color: #8c6f75;
		letter-spacing: 0.2em;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		padding: 0 6px;
	}

	/* 时间地点 */
	.pl {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 22px;
		text-align: left;
	}
	.cal {
		flex: none;
		width: 104px;
		background: var(--card);
		border-radius: 20px;
		overflow: hidden;
		text-align: center;
		box-shadow: 0 10px 24px rgba(196, 95, 120, 0.18);
	}
	.cal i {
		display: block;
		background: var(--rose);
		color: #fff;
		font: 400 16px/2.2 var(--disp);
		font-style: normal;
		letter-spacing: 0.2em;
	}
	.cal b {
		display: block;
		font: 400 56px/1.2 var(--disp);
		color: var(--deep);
	}
	.cal span {
		display: block;
		padding-bottom: 10px;
		font-size: 13px;
		color: var(--mute);
		letter-spacing: 0.2em;
	}
	.v1 {
		font: 400 24px/1.4 var(--disp);
		letter-spacing: 0.12em;
	}
	.v2,
	.v3 {
		color: var(--mute);
		font-size: 14px;
		line-height: 1.8;
	}
	.acts {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 30px;
	}

	/* 流程 */
	.sched {
		padding-top: 12px;
	}
	.tl {
		list-style: none;
		padding: 0;
		max-width: 280px;
		margin: 0 auto;
		position: relative;
		text-align: left;
	}
	.tl::before {
		content: '';
		position: absolute;
		left: 9px;
		top: 16px;
		bottom: 16px;
		border-left: 2px dotted var(--rose);
	}
	.tl li {
		position: relative;
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 12px 0;
	}
	.tl svg {
		flex: none;
		position: relative;
		width: 20px;
		height: 18px;
		fill: var(--rose);
		background: var(--bg);
		padding: 1px 0;
	}
	.tl time {
		flex: none;
		width: 54px;
		font: 400 21px var(--disp);
		color: var(--deep);
	}
	.tl span {
		letter-spacing: 0.2em;
	}
	.tl small {
		display: block;
		font-size: 13px;
		line-height: 1.6;
		color: var(--mute);
		letter-spacing: 0.1em;
	}

	/* 回执 */
	.rsvp {
		background: var(--bg2);
		border-radius: 40px 40px 0 0;
	}
	form {
		display: grid;
		gap: 22px;
		max-width: 320px;
		margin: 0 auto;
		text-align: left;
	}
	label,
	.lab {
		display: block;
		font-size: 14px;
		color: var(--mute);
		letter-spacing: 0.2em;
		margin-left: 6px;
	}
	input[type='text'],
	textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 18px;
		border: 2px solid transparent;
		border-radius: 18px;
		background: var(--card);
		color: var(--ink);
		font: inherit;
		resize: none;
	}
	input:focus-visible,
	textarea:focus-visible {
		outline: none;
		border-color: var(--rose);
	}
	.pick {
		display: flex;
		gap: 10px;
		margin-top: 6px;
	}
	.pick button {
		flex: 1;
		padding: 11px 0;
		border: 2px solid var(--rose);
		border-radius: 99px;
		background: transparent;
		color: var(--deep);
		letter-spacing: 0.2em;
	}
	.pick button[aria-pressed='true'] {
		background: var(--rose);
		color: #fff;
	}
	.pick button:focus-visible {
		outline: 3px solid var(--deep);
		outline-offset: 2px;
	}
	.send {
		padding: 14px;
		font-size: 17px;
		letter-spacing: 0.4em;
		padding-left: calc(14px + 0.4em);
	}
	#ok {
		display: none;
		font: 400 25px/1.8 var(--disp);
		color: var(--deep);
		letter-spacing: 0.1em;
	}
	footer {
		padding: 40px 26px 70px;
		text-align: center;
		font: 400 22px var(--disp);
		color: var(--deep);
		letter-spacing: 0.2em;
		background: var(--bg2);
	}
	footer small {
		display: block;
		font: 300 13px var(--sans);
		color: var(--mute);
		letter-spacing: 0.3em;
	}
	footer .icp {
		margin-top: 16px;
		font: 300 11px var(--sans);
		letter-spacing: 0.1em;
		color: var(--mute);
		opacity: 0.75;
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}

	.mb {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: max(14px, calc(50% - 226px));
		z-index: 50;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 0;
		background: rgba(255, 255, 255, 0.9);
		box-shadow: 0 4px 12px rgba(196, 95, 120, 0.2);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--rose);
	}
	.mb:global(.on) svg {
		animation: spin 3s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rs,
		.tap {
			animation: none;
		}
		.cin,
		.flap,
		.seal,
		#se-cv {
			transition: none !important;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #f5e1e0;
		}
		main {
			background: var(--bg);
			box-shadow: 0 0 40px rgba(196, 95, 120, 0.1);
		}
		#se-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
