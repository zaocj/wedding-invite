<!--
  黑胶唱片 · 把婚礼做成一张 LP
  开屏（src/lib/scripts/vinyl.js）：聚光灯亮起 → 封套升上来 → 唱片滑出、转起来 → 标题逐行出现；
  轻触后唱臂摆到唱片上、音乐响起、频谱跳动，整块向上收起露出正文。
  正文：A 面大封套、唱片内页（致辞）、曲目单（流程）、发行日（倒计时）、B 面（相册，每张照片后面露出半张唱片）、现场（地点）、点歌台（回执）。
  字体：Cormorant Garamond（英文斜体、数字）+ 思源宋体（中文大字），小标签用系统黑体。
  JS 运行时才加的 class（play / open / go / in / shown / lock / on / has）写成 :global(...)。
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
	import coverJs from '$lib/scripts/vinyl.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = B 面方形封套两列，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const title = $derived(data.tagline || '我们的婚礼');
	const md = $derived(t.M ? `${pad(t.M)}:${pad(t.D)}` : '');
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'这张唱片，我们录了很多年。',
					'有初见时的慌张，有一起走过的四季，也有说不出口、只好写进歌里的喜欢。',
					`${t.monthDayZh || '那一天'}，它终于要发行了。想请你来现场，听我们唱最重要的那一首。`
				]
	);
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');
	/** 唱片标签上的环形文字 */
	const ring = $derived(`${data.groom} & ${data.bride} · ${t.dateDot} · SIDE A · `);

	const fontLinks = fontCssUrls(['cormorant-garamond', 'noto-serif-sc']);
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

{#snippet head(no: string, en: string, cn: string)}
	<header class="hd rv">
		<b>{no}</b>
		<p><i>{en}</i>{cn}</p>
	</header>
{/snippet}

{#snippet disc(cls: string)}
	<div class={['disc', cls]} aria-hidden="true">
		<div class="spin">
			<div class="label">
				<svg viewBox="0 0 100 100">
					<defs><path id="vy-ring-{cls}" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" /></defs>
					<text><textPath href="#vy-ring-{cls}">{ring}{ring}</textPath></text>
				</svg>
				<span>{data.groom}<br /><small>&amp;</small><br />{data.bride}</span>
			</div>
		</div>
		<div class="sheen"></div>
	</div>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="vy-cv" data-cover role="button" tabindex="0" aria-label="轻触，放下唱针">
			<div class="cv-bg"></div>
			<div class="cv-top">
				<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
				<span>NOW SPINNING · SIDE A</span>
				<span>33⅓ RPM</span>
			</div>
			<div class="deck">
				<div class="rec">{@render disc('cv')}</div>
				<div class="sleeve">
					{#if data.coverPhoto}
						<img class="sl-img" src={data.coverPhoto} alt="" />
					{/if}
					<div class="sl-art">
						<p class="sl-lp">LP · {t.Y || ''}</p>
						<p class="sl-t">{data.groom}<br />&amp; {data.bride}</p>
						<p class="sl-b">THE WEDDING<br />RECORD</p>
					</div>
				</div>
				<svg class="arm" viewBox="0 0 60 230" aria-hidden="true">
					<circle cx="30" cy="22" r="17" class="arm-base" />
					<circle cx="30" cy="22" r="6" class="arm-dot" />
					<path d="M30 22 L30 168 L18 196" class="arm-rod" />
					<rect x="6" y="190" width="18" height="30" rx="3" transform="rotate(25 15 205)" class="arm-head" />
				</svg>
			</div>
			<div class="cv-txt">
				<p class="l1"><b>{title}</b></p>
				<p class="l2">{data.groom} &amp; {data.bride}</p>
				<div class="l3">
					<span>00:00</span>
					<i><em></em></i>
					<span>{md}</span>
				</div>
				<p class="l4">{[t.dateDot, data.city, data.venue].filter(Boolean).join(' · ')}</p>
			</div>
			<p class="cv-tap"><span>▶ 轻触 · 放下唱针</span></p>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- A 面：大封套 -->
		<section class="hero">
			<div class="h-rec rs" style="--d:.2s">{@render disc('hero')}</div>
			<div class="h-sl rs">
				{#if data.coverPhoto}<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />{/if}
				<div class="h-art">
					<p class="h-lp">SIDE A · LP {t.Y || ''}</p>
					<h1>{title}</h1>
					<p class="h-nm">{data.groom} &amp; {data.bride}</p>
				</div>
			</div>
			<p class="h-dt rs" style="--d:.45s"><span>发行</span>{t.dateYMD} {t.weekZh}</p>
		</section>

		<!-- 唱片内页 -->
		<section class="sec">
			{@render head('01', 'Liner notes', '唱片内页')}
			<div class="notes rv">
				{#each letter as line, i (i)}<p class={[i === 0 && 'lead']}>{line}</p>{/each}
			</div>
			<p class="sig rv">— {data.groom} &amp; {data.bride}</p>
		</section>

		<!-- 曲目单 -->
		{#if data.schedule.length}
			<section class="sec">
				{@render head('02', 'Tracklist', '曲目单')}
				<ol class="tracks rv">
					{#each data.schedule as s, i (i)}
						<li>
							<b>A{i + 1}</b>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
							<time>{s.time}</time>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		<!-- 发行日 -->
		<section class="sec rel">
			{@render head('03', 'Release date', '发行日')}
			<p class="big rv">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}<small>{t.Y || ''}</small></p>
			<p class="dl rv">{[t.weekZh, timeLine].filter(Boolean).join(' · ')}</p>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<div class="lcd" data-cd-cells>
					<p><b data-cd="d">--</b><small>DAYS</small></p>
					<p><b data-cd="h">--</b><small>HRS</small></p>
					<p><b data-cd="m">--</b><small>MIN</small></p>
					<p><b data-cd="s">--</b><small>SEC</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="今天发行 · 正在播放" data-after="已发行 · 谢谢收听"></p>
			</div>
		</section>

		<!-- B 面：相册 -->
		{#if gallery.length}
			<section class="sec">
				{@render head('04', 'Side B', '照片')}
				{#if album.style === 'carousel'}
					<div class="bside" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="cov rv" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="cov-im" style="--h:{(i * 47) % 360}">
									{#if p.url}
										<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />
									{:else}
										<span>B{i + 1}</span>
									{/if}
								</div>
								<figcaption><b>B{i + 1}</b>{cap}</figcaption>
							</figure>
						{/each}
					</div>
					{#if album.hint && gallery.some((p) => p.url)}<p class="hint">轻触照片，查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="照片"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--red);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--red);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 现场 -->
		<section class="sec live">
			{@render head('05', 'Live at', '现场')}
			<p class="vn rv">{data.venue}</p>
			<p class="va rv">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
			<div class="acts rv">
				<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
				<a class="btn red" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航过去</a>
			</div>
		</section>

		<!-- 点歌台 -->
		{#if data.rsvp}
			<section class="sec">
				{@render head('06', 'Request', '点歌台')}
				<p class="req rv">告诉我们你会来，顺便点一首想在婚礼上听到的歌。</p>
				<form
					class="rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="vy-ok"
					data-ok-yes="{'{name}'}，收到！{t.monthDayZh}，现场见"
					data-ok-no="{'{name}'}，谢谢你，心意已收到"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="vy-n">你的名字</label><input id="vy-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="vy-c">出席人数</label>
						<select id="vy-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="vy-w">点歌 / 想说的话</label><textarea id="vy-w" name="message" rows="3" maxlength="500" placeholder="如：《小幸运》，祝你们百年好合"></textarea></div>
					<button class="btn ink send" type="submit">▶ 提交点歌</button>
				</form>
				<p id="vy-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<p class="see rv">Thanks for listening</p>
			<p class="ft rv">{data.groom} &amp; {data.bride}<small>{[t.dateDot, data.venue].filter(Boolean).join(' · ')}</small></p>
			<p class="cat">CAT. NO. WED-{t.Y || ''}{t.M ? pad(t.M) : ''}{t.D ? pad(t.D) : ''} · ℗ {t.Y || ''} WITH LOVE</p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--paper: #ede5d6;
		--ink: #1b1714;
		--mute: #6f665a;
		--line: rgba(27, 23, 20, 0.16);
		--red: #d4442a;
		--cream: #f3ead8;
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		--u: 1vw;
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

	/* ---------- 唱片（开屏和首屏共用） ---------- */
	.disc {
		position: relative;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #121010;
		box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
	}
	.spin {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background:
			radial-gradient(circle, transparent 0 33%, rgba(255, 255, 255, 0.05) 33.5%, transparent 34.5%, transparent 70%, rgba(255, 255, 255, 0.06) 70.5%, transparent 71.5%),
			repeating-radial-gradient(circle, #161313 0 1.2px, #0d0b0b 1.6px 2.6px);
	}
	.label {
		position: absolute;
		inset: 31%;
		border-radius: 50%;
		background: var(--red);
		color: var(--cream);
		display: grid;
		place-items: center;
		text-align: center;
	}
	.label::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 7%;
		height: 7%;
		margin: -3.5% 0 0 -3.5%;
		border-radius: 50%;
		background: #0d0b0b;
	}
	.label svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.label text {
		font: 500 6.6px/1 var(--sans);
		letter-spacing: 0.08em;
		fill: var(--cream);
		opacity: 0.85;
	}
	.label span {
		position: relative;
		font: 700 calc(var(--lab, 12px)) / 1.15 var(--cn);
		letter-spacing: 0.08em;
		padding-bottom: 14%;
	}
	.label small {
		font: italic 500 0.9em/1 var(--latin);
	}
	.sheen {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: conic-gradient(
			from 20deg,
			transparent 0deg,
			rgba(255, 255, 255, 0.13) 25deg,
			transparent 55deg,
			transparent 180deg,
			rgba(255, 255, 255, 0.1) 205deg,
			transparent 235deg
		);
		-webkit-mask: radial-gradient(circle, transparent 31%, #000 31.5%);
		mask: radial-gradient(circle, transparent 31%, #000 31.5%);
		pointer-events: none;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ---------- 开屏 ---------- */
	#vy-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		color: var(--cream);
		background: #15110e;
		transition: transform 1s cubic-bezier(0.7, 0, 0.25, 1);
	}
	#vy-cv:global(.go) {
		transform: translateY(-100%);
	}
	.cv-bg {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(60% 40% at 50% 38%, rgba(255, 214, 160, 0.2), transparent 70%),
			radial-gradient(120% 70% at 50% 100%, #2a211a, transparent 70%);
		opacity: 0;
	}
	#vy-cv:global(.play) .cv-bg {
		animation: fade 1.4s ease forwards;
	}
	.cv-top {
		position: absolute;
		left: 22px;
		right: 22px;
		top: calc(22px + env(safe-area-inset-top, 0px));
		display: flex;
		align-items: center;
		gap: 10px;
		font: 500 11px/1 var(--sans);
		letter-spacing: 0.16em;
		color: rgba(243, 234, 216, 0.75);
		opacity: 0;
	}
	.cv-top span:last-child {
		margin-left: auto;
	}
	#vy-cv:global(.play) .cv-top {
		animation: fade 1s ease 0.6s forwards;
	}
	.eq {
		display: inline-flex;
		align-items: flex-end;
		gap: 2px;
		height: 12px;
	}
	.eq i {
		width: 3px;
		height: 3px;
		background: var(--red);
	}
	#vy-cv:global(.open) .eq i {
		animation: eq 0.6s ease-in-out infinite alternate;
	}
	.eq i:nth-child(2) {
		animation-delay: -0.2s !important;
	}
	.eq i:nth-child(3) {
		animation-delay: -0.45s !important;
	}
	.eq i:nth-child(4) {
		animation-delay: -0.1s !important;
	}
	.eq i:nth-child(5) {
		animation-delay: -0.35s !important;
	}
	@keyframes eq {
		from {
			height: 3px;
		}
		to {
			height: 12px;
		}
	}

	/* 唱机：封套在左，唱片从封套里滑到右边，唱臂在右上 */
	.deck {
		position: absolute;
		left: 50%;
		top: calc(17vh + env(safe-area-inset-top, 0px));
		width: calc(var(--u) * 72);
		aspect-ratio: 1;
		transform: translateX(-50%);
	}
	.rec,
	.sleeve {
		position: absolute;
		inset: 0;
	}
	.rec {
		--lab: calc(var(--u) * 3.6);
		transform: translateX(0) scale(0.96);
		opacity: 0;
		transition: transform 1.2s cubic-bezier(0.5, 0, 0.2, 1);
	}
	#vy-cv:global(.play) .rec {
		animation: slide-out 1.3s cubic-bezier(0.55, 0, 0.2, 1) 1.25s forwards;
	}
	@keyframes slide-out {
		0% {
			opacity: 1;
			transform: translateX(0) scale(0.96);
		}
		100% {
			opacity: 1;
			transform: translateX(42%) scale(0.96);
		}
	}
	#vy-cv:global(.play) .rec .spin {
		animation: spin 3.6s linear 1.5s infinite;
	}
	#vy-cv:global(.open) .rec .spin {
		animation-duration: 1.8s;
	}
	.sleeve {
		overflow: hidden;
		background: var(--red);
		box-shadow:
			0 24px 50px rgba(0, 0, 0, 0.5),
			inset 0 0 0 1px rgba(255, 255, 255, 0.08);
		transform: translateY(110vh) rotate(-10deg);
	}
	#vy-cv:global(.play) .sleeve {
		animation:
			rise-in 1s cubic-bezier(0.2, 0.8, 0.25, 1) 0.2s forwards,
			nudge 1.3s cubic-bezier(0.55, 0, 0.2, 1) 1.25s forwards;
	}
	@keyframes rise-in {
		to {
			transform: translateY(0) rotate(0);
		}
	}
	@keyframes nudge {
		from {
			transform: translateX(0);
		}
		to {
			transform: translateX(-14%);
		}
	}
	.sl-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.1);
		mix-blend-mode: multiply;
		opacity: 0.9;
	}
	.sl-art {
		position: absolute;
		inset: 0;
		padding: calc(var(--u) * 5);
		display: flex;
		flex-direction: column;
	}
	.sl-lp {
		font: 600 calc(var(--u) * 2.8) / 1 var(--sans);
		letter-spacing: 0.2em;
	}
	.sl-t {
		margin-top: auto;
		font: 900 calc(var(--u) * 9.4) / 1.08 var(--cn);
		letter-spacing: 0.02em;
	}
	.sl-b {
		margin-top: calc(var(--u) * 3);
		font: italic 500 calc(var(--u) * 4) / 1.1 var(--latin);
		letter-spacing: 0.04em;
	}
	.arm {
		position: absolute;
		left: calc(var(--u) * 76);
		top: calc(var(--u) * -9);
		width: calc(var(--u) * 8);
		overflow: visible;
		transform-origin: 50% 9.57%;
		transform: rotate(-38deg);
		opacity: 0;
		transition: transform 0.75s cubic-bezier(0.4, 0, 0.2, 1);
	}
	#vy-cv:global(.play) .arm {
		animation: fade 0.8s ease 2.1s forwards;
	}
	#vy-cv:global(.open) .arm {
		transform: rotate(0deg);
	}
	.arm-base {
		fill: #2b2520;
		stroke: #6b5f53;
		stroke-width: 1.5;
	}
	.arm-dot {
		fill: #c9bba5;
	}
	.arm-rod {
		fill: none;
		stroke: #c9bba5;
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.arm-head {
		fill: #2b2520;
		stroke: #c9bba5;
		stroke-width: 1.5;
	}

	.cv-txt {
		position: absolute;
		left: 26px;
		right: 26px;
		top: calc(17vh + var(--u) * 72 + 44px + env(safe-area-inset-top, 0px));
	}
	.cv-txt > * {
		opacity: 0;
		transform: translateY(14px);
	}
	#vy-cv:global(.play) .cv-txt > * {
		animation: up 0.9s ease forwards;
	}
	#vy-cv:global(.play) .l1 {
		animation-delay: 2.1s !important;
	}
	#vy-cv:global(.play) .l2 {
		animation-delay: 2.3s !important;
	}
	#vy-cv:global(.play) .l3 {
		animation-delay: 2.5s !important;
	}
	#vy-cv:global(.play) .l4 {
		animation-delay: 2.65s !important;
	}
	.l1 b {
		font: 900 calc(var(--u) * 10) / 1.15 var(--cn);
		letter-spacing: 0.02em;
	}
	.l2 {
		margin-top: 6px;
		font: italic 500 22px/1.3 var(--latin);
		color: rgba(243, 234, 216, 0.8);
	}
	.l3 {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 22px;
		font: 500 12px/1 var(--sans);
		font-variant-numeric: tabular-nums;
		color: rgba(243, 234, 216, 0.65);
	}
	.l3 i {
		position: relative;
		flex: 1;
		height: 2px;
		background: rgba(243, 234, 216, 0.18);
	}
	.l3 em {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 0;
		background: var(--red);
	}
	.l3 em::after {
		content: '';
		position: absolute;
		right: -5px;
		top: -4px;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--cream);
	}
	#vy-cv:global(.open) .l3 em {
		width: 14%;
		transition: width 1.6s linear 0.6s;
	}
	.l4 {
		margin-top: 14px;
		font: 400 12px/1.6 var(--sans);
		letter-spacing: 0.14em;
		color: rgba(243, 234, 216, 0.65);
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(30px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		opacity: 0;
	}
	.cv-tap span {
		display: inline-block;
		padding: 11px 24px;
		border-radius: 99px;
		background: var(--cream);
		color: var(--ink);
		font: 600 13px/1.3 var(--sans);
		letter-spacing: 0.2em;
	}
	#vy-cv:global(.play) .cv-tap {
		animation:
			fade 0.8s ease 3s forwards,
			pulse 2s ease-in-out 3.8s infinite;
	}
	#vy-cv:global(.open) .cv-tap {
		animation: none;
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes fade {
		to {
			opacity: 1;
		}
	}
	@keyframes up {
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes pulse {
		0%,
		100% {
			transform: scale(1);
		}
		50% {
			transform: scale(1.05);
		}
	}

	/* ---------- 进场 ---------- */
	.rs {
		animation: up0 1s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes up0 {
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

	/* ---------- A 面 ---------- */
	.hero {
		position: relative;
		padding: 56px 22px 34px;
	}
	.h-sl {
		position: relative;
		width: 78%;
		aspect-ratio: 1;
		overflow: hidden;
		background: var(--red);
		color: var(--cream);
		box-shadow: 0 20px 40px rgba(27, 23, 20, 0.25);
	}
	.h-sl img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.1);
		mix-blend-mode: multiply;
	}
	.h-art {
		position: absolute;
		inset: 0;
		padding: 20px;
		display: flex;
		flex-direction: column;
	}
	.h-lp {
		font: 600 11px/1 var(--sans);
		letter-spacing: 0.2em;
	}
	.h-art h1 {
		margin-top: auto;
		font: 900 34px/1.15 var(--cn);
	}
	.h-nm {
		margin-top: 6px;
		font: italic 500 20px/1.2 var(--latin);
	}
	.h-rec {
		position: absolute;
		right: -14%;
		top: 70px;
		width: 72%;
		--lab: 13px;
	}
	.h-rec .spin {
		animation: spin 9s linear infinite;
	}
	.h-dt {
		margin-top: 26px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
	}
	.h-dt span {
		margin-right: 10px;
		padding: 3px 8px;
		background: var(--ink);
		color: var(--paper);
		font-size: 11px;
	}

	/* ---------- 节 ---------- */
	.sec {
		padding: 60px 22px 10px;
	}
	.hd {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		align-items: end;
		gap: 14px;
		padding-bottom: 12px;
		margin-bottom: 24px;
		border-bottom: 1px solid var(--ink);
	}
	.hd b {
		font: 500 54px/0.8 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--red);
	}
	.hd p {
		font: 700 20px/1.3 var(--cn);
		letter-spacing: 0.08em;
	}
	.hd i {
		display: block;
		font: italic 500 15px/1.2 var(--latin);
		letter-spacing: 0.02em;
		color: var(--mute);
	}
	.notes p + p {
		margin-top: 0.8em;
	}
	.notes .lead {
		font: 700 21px/1.6 var(--cn);
	}
	.sig {
		margin-top: 18px;
		font: italic 500 18px/1.4 var(--latin);
		color: var(--mute);
	}

	.tracks {
		list-style: none;
		padding: 0;
	}
	.tracks li {
		display: grid;
		grid-template-columns: 34px minmax(0, 1fr) max-content;
		gap: 10px;
		align-items: baseline;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
	}
	.tracks b {
		font: 600 12px/1 var(--sans);
		color: var(--red);
		letter-spacing: 0.06em;
	}
	.tracks span {
		font: 700 16px/1.5 var(--cn);
	}
	.tracks small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}
	.tracks time {
		font: 500 20px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
	}

	.big {
		font: 500 96px/0.9 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: -0.01em;
	}
	.big small {
		margin-left: 10px;
		font-size: 22px;
		color: var(--red);
		letter-spacing: 0.1em;
	}
	.dl {
		margin-top: 12px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.08em;
		color: var(--mute);
	}
	.cd {
		margin-top: 26px;
	}
	.lcd {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 6px;
		padding: 8px;
		border-radius: 6px;
		background: var(--ink);
	}
	.lcd p {
		padding: 12px 0 8px;
		text-align: center;
		border-radius: 3px;
		background: #26201b;
	}
	.lcd b {
		display: block;
		font: 500 30px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: #ff9a6e;
	}
	.lcd small {
		display: block;
		margin-top: 6px;
		font: 600 9px/1 var(--sans);
		letter-spacing: 0.2em;
		color: rgba(243, 234, 216, 0.55);
	}
	.cdt {
		font: 700 20px/1.6 var(--cn);
		color: var(--red);
	}
	.cdt:empty {
		display: none;
	}

	/* B 面：方形封套，后面露出半张唱片 */
	.bside {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 26px 22px;
		padding-right: 18px;
	}
	.cov {
		position: relative;
		isolation: isolate;
		margin: 0;
		cursor: zoom-in;
	}
	.cov-im {
		position: relative;
		z-index: 1;
		aspect-ratio: 1;
		background: hsl(var(--h) 22% 72%);
	}
	.cov::before {
		content: '';
		position: absolute;
		top: 3%;
		right: -16%;
		width: 92%;
		aspect-ratio: 1;
		border-radius: 50%;
		background:
			radial-gradient(circle, var(--red) 0 15%, #0d0b0b 15.5% 17%, transparent 17.5%),
			repeating-radial-gradient(circle, #161313 0 1.2px, #0d0b0b 1.6px 2.6px);
		z-index: 0;
		transition: right 0.6s ease;
	}
	.cov:hover::before {
		right: -24%;
	}
	.cov-im img {
		position: relative;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.cov-im span {
		position: absolute;
		left: 10px;
		bottom: 8px;
		font: italic 500 28px/1 var(--latin);
		color: rgba(255, 255, 255, 0.75);
	}
	.cov figcaption {
		margin-top: 8px;
		font: 400 12px/1.5 var(--sans);
		color: var(--mute);
	}
	.cov figcaption b {
		margin-right: 6px;
		color: var(--red);
		font-weight: 600;
	}
	.hint {
		margin-top: 18px;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.vn {
		font: 900 28px/1.35 var(--cn);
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
		border-radius: 99px;
		font: 600 14px/1 var(--sans);
		letter-spacing: 0.1em;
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
		color: var(--cream);
	}
	.btn.ink {
		border: 0;
		background: var(--ink);
		color: var(--cream);
	}

	.req {
		margin-bottom: 18px;
		color: var(--mute);
		font-size: 14px;
	}
	form {
		display: grid;
		gap: 16px;
	}
	.f label {
		display: block;
		font: 600 12px/1.4 var(--sans);
		letter-spacing: 0.1em;
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 1.5px solid var(--ink);
		border-radius: 10px;
		background: #f6f0e5;
		color: var(--ink);
		font: 400 16px/1.5 var(--cn);
		resize: none;
	}
	.f textarea::placeholder {
		color: #a59b8c;
	}
	.f select {
		min-height: 50px;
		-webkit-appearance: none;
		appearance: none;
		padding-right: 36px;
		background: #f6f0e5 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%231b1714' stroke-width='1.4'/%3E%3C/svg%3E") right 14px center / 11px 7px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-color: var(--red);
	}
	.send {
		width: 100%;
		min-height: 52px;
		margin-top: 4px;
	}
	.ok {
		display: none;
		font: 700 20px/1.7 var(--cn);
		color: var(--red);
	}

	footer {
		margin-top: 60px;
		padding: 56px 22px 70px;
		background: var(--ink);
		color: var(--cream);
		text-align: center;
	}
	.see {
		font: italic 500 44px/1.1 var(--latin);
	}
	.ft {
		margin-top: 14px;
		font: 700 17px/1.6 var(--cn);
		letter-spacing: 0.1em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		color: rgba(243, 234, 216, 0.6);
	}
	.cat {
		margin-top: 22px;
		font: 500 10px/1.6 var(--sans);
		letter-spacing: 0.2em;
		color: rgba(243, 234, 216, 0.5);
	}
	footer :global(.credit) {
		color: rgba(243, 234, 216, 0.7);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(243, 234, 216, 0.5);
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
		fill: var(--cream);
	}
	.mb:global(.on) svg {
		animation: spin 4s linear infinite;
	}

	@media (prefers-reduced-motion: reduce) {
		#vy-cv:global(.play) *,
		.h-rec .spin,
		.rs {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		#vy-cv {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			--u: 4.8px;
			background: #d9cfbd;
		}
		main {
			background: var(--paper);
			box-shadow: 0 0 40px rgba(27, 23, 20, 0.15);
		}
		#vy-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
