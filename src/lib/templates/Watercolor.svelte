<!--
  水彩花园 · 粉紫水彩花卉请帖
  原稿：wedding-watercolor-v2.html。开屏「轻触晕开一场花事」在 src/lib/scripts/watercolor.js，公共交互在 src/lib/scripts/invite.js。
  花草插画原稿是浏览器里随机现画的，这里由 watercolor-art.ts 用固定种子在服务端画好（{@html} 输出），
  所以插画里的 .wc-pp / .wc-sm / .wc-bd 样式（加前缀，免得和别的模板的全局 class 撞名）都写成 :global(...)。
  原稿的文案全部换成 props.data；补了音乐按钮、导航按钮、备案号；原稿的深色模式没有移植（和其它模板一致）。
  原稿里时间线和左上角花束都叫 .tl，会互相影响布局，这里时间线改名 .sch。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, clock12, dateTexts, parseDate } from './format';
	import { FRAME_TONES, watercolorArt } from './watercolor-art';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/watercolor.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册样式和参数来自 data.album；不填 = 原稿的两列花框，最多 6 张 */
	const album = $derived(albumOptions(data.album, 6));
	const gallery = $derived(data.gallery.slice(0, album.max));
	const pad = (n: number) => String(n).padStart(2, '0');
	/** 2027 · 05 · 29 */
	const dotDate = $derived(t.Y ? `${t.Y} · ${pad(t.M)} · ${pad(t.D)}` : '');
	/** Saturday · 4 pm */
	const enLine = $derived.by(() => {
		const p = parseDate(data.date);
		if (!p) return '';
		const wk = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][p.wd];
		const h = p.H % 12 || 12;
		return `${wk} · ${h}${p.MI === '00' ? '' : ':' + p.MI} ${p.H < 12 ? 'am' : 'pm'}`;
	});
	/** 下午 4:00 入场：有迎宾时间用迎宾时间，没有用婚礼时间 */
	const entry = $derived.by(() => {
		const m = (data.receptionTime || t.hm).match(/^(\d{1,2}):(\d\d)$/);
		return m ? `${clock12(+m[1], m[2])} 入场` : '';
	});
	const letter = $derived(
		data.letter?.length
			? data.letter
			: ['花开有时，遇见有期。', '愿把往后的日子，\n过成一座四季不谢的花园。', '诚邀您来到花间，\n见证我们的婚礼。']
	);
	const place = $derived([data.city, data.venue].filter(Boolean).join(' · '));

	const art = watercolorArt();
	const fontLinks = fontCssUrls(['long-cang', 'pinyon-script', 'noto-serif-sc']);
	const icp = icpNumber();

	/** 开屏的五团水彩晕染（原稿参数） */
	const WASH: [string, string, string, number, number, number, number, number][] = [
		['p', '56% 44% 52% 48%/47% 55% 45% 53%', '0px', 0, 0, 1.05, 8, 0.05],
		['l', '46% 54% 48% 52%/55% 42% 58% 45%', '38px', 30, 0, 0.9, -14, 0.25],
		['g', '58% 42% 55% 45%/44% 58% 42% 56%', '-42px', 34, 0, 0.85, 20, 0.4],
		['p', '48% 52% 40% 60%/54% 46% 54% 46%', '-30px', -40, 0, 0.8, -6, 0.55],
		['l', '52% 48% 60% 40%/40% 60% 40% 60%', '44px', -34, 0, 0.75, 30, 0.7]
	];
</script>

<svelte:head>
	<!-- 标题、描述和分享 meta 在 $lib/ShareHead.svelte（请帖页统一输出） -->
	{#each fontLinks as href (href)}
		<link rel="stylesheet" {href} />
	{/each}
	{@html `<style>${art.orbitCss}</style>`}
	{#if !preview}
		<script src={inviteJs} defer></script>
		<script src={coverJs} defer></script>
	{/if}
</svelte:head>

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="wc-cover" data-cover role="button" tabindex="0" aria-label="轻触，花开">
			{#each WASH as w, i (i)}
				<i class="wb {w[0]}" style="--br:{w[1]};--tx:{w[2]};--ty:{w[3]}px;--s:{w[5]};--r:{w[6]}deg;--dl:{w[7]}s"></i>
			{/each}
			<svg class="bud" viewBox="-70 -90 140 160" aria-hidden="true">{@html art.bud}</svg>
			<div class="bf">
				<div class="bfo">
					<svg viewBox="-30 -30 60 60" aria-hidden="true">
						<defs>
							<linearGradient id="wc-bfa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6bfce" /><stop offset="1" stop-color="#bda8e4" /></linearGradient>
							<linearGradient id="wc-bfb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cdbcea" /><stop offset="1" stop-color="#9fcba7" /></linearGradient>
							<g id="wc-wp">
								<path d="M0 -2C6 -22 24 -30 28 -16C31 -4 14 5 0 2Z" fill="url(#wc-bfa)" fill-opacity=".9" stroke="#c0709a" stroke-opacity=".55" stroke-width=".8" />
								<path d="M0 3C14 6 22 16 17 25C11 31 2 19 0 3Z" fill="url(#wc-bfb)" fill-opacity=".9" stroke="#7d6bb8" stroke-opacity=".5" stroke-width=".8" />
								<circle cx="17" cy="-14" r="2.6" fill="#fff" fill-opacity=".55" /><circle cx="12" cy="17" r="1.8" fill="#fff" fill-opacity=".5" />
							</g>
						</defs>
						<g class="wg"><use href="#wc-wp" /></g><g class="wg"><use href="#wc-wp" transform="scale(-1 1)" /></g>
						<ellipse cx="0" cy="0" rx="1.9" ry="10" fill="#6b4a6e" /><path d="M0 -9Q-3 -15 -6 -16M0 -9Q3 -15 6 -16" fill="none" stroke="#6b4a6e" stroke-width=".8" stroke-linecap="round" />
					</svg>
				</div>
			</div>
			<div class="bf b2">
				<div class="bfo">
					<svg viewBox="-30 -30 60 60" aria-hidden="true">
						<defs>
							<linearGradient id="wc-bfc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd2b8" /><stop offset="1" stop-color="#f0a4bb" /></linearGradient>
							<linearGradient id="wc-bfd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9d2f2" /><stop offset="1" stop-color="#bda8e4" /></linearGradient>
							<g id="wc-wp2">
								<path d="M0 -2C6 -22 24 -30 28 -16C31 -4 14 5 0 2Z" fill="url(#wc-bfc)" fill-opacity=".9" stroke="#c0709a" stroke-opacity=".55" stroke-width=".8" />
								<path d="M0 3C14 6 22 16 17 25C11 31 2 19 0 3Z" fill="url(#wc-bfd)" fill-opacity=".9" stroke="#7d6bb8" stroke-opacity=".5" stroke-width=".8" />
								<circle cx="17" cy="-14" r="2.6" fill="#fff" fill-opacity=".55" /><circle cx="12" cy="17" r="1.8" fill="#fff" fill-opacity=".5" />
							</g>
						</defs>
						<g class="wg"><use href="#wc-wp2" /></g><g class="wg"><use href="#wc-wp2" transform="scale(-1 1)" /></g>
						<ellipse cx="0" cy="0" rx="1.9" ry="10" fill="#6b4a6e" /><path d="M0 -9Q-3 -15 -6 -16M0 -9Q3 -15 6 -16" fill="none" stroke="#6b4a6e" stroke-width=".8" stroke-linecap="round" />
					</svg>
				</div>
			</div>
			<svg class="bq tl" viewBox="0 0 300 300" aria-hidden="true">{@html art.q1}</svg>
			<svg class="bq br" viewBox="0 0 300 300" aria-hidden="true">{@html art.q2}</svg>
			<svg class="bq tr" viewBox="0 0 300 300" aria-hidden="true">{@html art.q3}</svg>
			<svg class="bq bl" viewBox="0 0 300 300" aria-hidden="true">{@html art.q4}</svg>
			<div class="cnm">
				<div class="s">We’re getting married</div>
				<div class="n">{data.groom}<i>&amp;</i>{data.bride}</div>
				<div class="d">{dotDate}</div>
			</div>
			<div class="hint">轻触，晕开一场花事<small>tap to bloom</small></div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main class="wrap">
		<section id="wc-hero">
			<svg class="hb tl" viewBox="0 0 300 300" aria-hidden="true">{@html art.h1}</svg>
			<svg class="hb br" viewBox="0 0 300 300" aria-hidden="true">{@html art.h2}</svg>
			<div class="hz">
				{#if data.coverPhoto}
					<div class="ph"><img src={data.coverPhoto} alt="" /></div>
				{/if}
				<div class="k">We’re getting married</div>
				<h1>{data.groom}<i>&amp;</i>{data.bride}</h1>
				<div class="dt">{dotDate}</div>
				<div class="sb">{enLine}</div>
			</div>
		</section>

		<section>
			<div class="sc rv">Invitation</div>
			<h2 class="rv">诚挚邀请</h2>
			<div class="dv rv"><i></i></div>
			<div class="card rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<div class="sg">with love</div>
			</div>
		</section>

		<section data-countdown={data.date}>
			<div class="sc rv">Countdown</div>
			<h2 class="rv">距离花开</h2>
			<div class="dv rv"><i></i></div>
			<div class="cd rv" data-cd-cells>
				<div><b data-cd="d">--</b><span>天</span></div>
				<div><b data-cd="h">--</b><span>时</span></div>
				<div><b data-cd="m">--</b><span>分</span></div>
				<div><b data-cd="s">--</b><span>秒</span></div>
			</div>
		</section>

		{#if gallery.length}
			<section>
				<div class="sc rv">Our Garden</div>
				<h2 class="rv">花间相册</h2>
				<div class="dv rv"><i></i></div>
				{#if album.style === 'carousel'}
					<div class="gr rv" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = p.title || p.caption || ''}
							<figure class="fm" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="pic {FRAME_TONES[i % 6]}">
									{#if p.url}
										<img src={p.url} alt="" loading="lazy" decoding="async" />
									{:else}
										<svg viewBox="0 0 100 100" aria-hidden="true">{@html art.frames[i % 6]}</svg>
									{/if}
								</div>
								{#if cap}<figcaption>{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="花间相册"
						theme="--al-ink:var(--ink);--al-muted:var(--muted);--al-accent:var(--pkd);--al-card:var(--paper);--al-card-accent:var(--lvd);--al-font:var(--hand)"
					/>
				{/if}
			</section>
		{/if}

		<section class="info">
			<div class="sc rv">When &amp; Where</div>
			<h2 class="rv">时间与地点</h2>
			<div class="dv rv"><i></i></div>
			<div class="card rv">
				<p class="s">{t.dateYMD} · {t.weekZh}</p>
				{#if entry}<h3>{entry}</h3>{/if}
				<p class="s gap">{place}</p>
				<p class="s">{data.address}</p>
				<div class="acts">
					<a class="btn" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航</a>
					{#if data.rsvp}<a class="btn" href="#rsvp">我会到场</a>{/if}
				</div>
			</div>
		</section>

		{#if data.schedule.length}
			<section>
				<div class="sc rv">Schedule</div>
				<h2 class="rv">花事流程</h2>
				<div class="dv rv"><i></i></div>
				<ol class="sch rv">
					{#each data.schedule as s, i (i)}
						<li>
							<b>{s.time}</b><span>{s.title}</span>
							{#if s.note}<p>{s.note}</p>{/if}
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if data.rsvp}
			<section id="rsvp">
				<div class="sc rv">RSVP</div>
				<h2 class="rv">回执</h2>
				<div class="dv rv"><i></i></div>
				<div class="card rv">
					<form
						class="f"
						method="post"
						action="/api/rsvp"
						autocomplete="off"
						data-rsvp
						data-ok="ok"
						data-ok-yes="谢谢你，{'{name}'}，花园里见 ✿"
						data-ok-no="谢谢你，{'{name}'}，心意收到啦"
					>
						<input type="hidden" name="invitationId" value={invitationId} />
						<input type="hidden" name="attending" value="yes" />
						<div>
							<label for="wc-n">姓名</label>
							<input id="wc-n" name="name" type="text" maxlength="40" placeholder="请输入您的姓名" required />
						</div>
						<div>
							<span class="lab">是否出席</span>
							<div class="seg" data-pick="attending">
								<button type="button" aria-pressed="true" data-v="yes">欣然赴约</button>
								<button type="button" aria-pressed="false" data-v="no">遗憾缺席</button>
							</div>
						</div>
						<div>
							<label for="wc-c">出席人数</label>
							<input id="wc-c" name="guests" type="number" inputmode="numeric" min="1" max="20" value="1" />
						</div>
						<div>
							<label for="wc-w">想对我们说</label>
							<textarea id="wc-w" name="message" rows="3" maxlength="500" placeholder="写下你的祝福"></textarea>
						</div>
						<button class="btn fill" type="submit">提交回执</button>
					</form>
					<p id="ok" role="status"></p>
				</div>
			</section>
		{/if}

		<footer>
			forever in bloom
			<small>{data.groom} &amp; {data.bride} · {t.dateDot}</small>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--paper: #fcf9f5;
		--paper2: #f6eee9;
		--ink: #5b4660;
		--muted: #9a8aa0;
		--line: #e8dcea;
		--name: #5b3f63;
		--pk: #f0a4bb;
		--lv: #bda8e4;
		--gr: #8fb996;
		--pkd: #e07a98;
		--lvd: #8e74c4;
		--grd: #5f8f70;
		--sh: rgba(150, 120, 170, 0.16);
		--hand: 'Long Cang', 'STKaiti', 'KaiTi', cursive;
		--script: 'Pinyon Script', 'Snell Roundhand', cursive;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--paper);
		color: var(--ink);
		font-family: var(--serif);
		font-weight: 400;
		line-height: 1.9;
		-webkit-font-smoothing: antialiased;
	}
	:global(body.lock) {
		overflow: hidden;
		height: 100vh;
	}
	* {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}
	.wrap {
		max-width: 480px;
		margin: 0 auto;
		overflow-x: hidden;
	}
	section {
		padding: 70px 26px;
		text-align: center;
		position: relative;
	}
	h2 {
		font-weight: 600;
		font-size: 22px;
		letter-spacing: 0.35em;
		padding-left: 0.35em;
	}
	.sc {
		font-family: var(--script);
		font-size: 22px;
		color: var(--lvd);
		line-height: 1.2;
		margin: 0 0 6px;
	}
	.dv {
		display: flex;
		align-items: center;
		gap: 10px;
		justify-content: center;
		max-width: 190px;
		margin: 8px auto 26px;
	}
	.dv::before,
	.dv::after {
		content: '';
		flex: 1;
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--lv));
	}
	.dv::after {
		transform: scaleX(-1);
	}
	.dv i {
		width: 9px;
		height: 9px;
		border-radius: 50% 0 50% 0;
		background: var(--pk);
		transform: rotate(45deg);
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
	svg {
		overflow: visible;
	}
	/* 插画里会动的部件（watercolor-art.ts 生成，{@html} 输出） */
	.root :global(.wc-pp) {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		opacity: 0;
		transform: scale(0);
	}
	.root :global(.wc-sm) {
		opacity: 0;
	}
	button {
		font: inherit;
		color: inherit;
		cursor: pointer;
	}

	/* 开屏 */
	#wc-cover {
		position: fixed;
		inset: 0;
		z-index: 100;
		cursor: pointer;
		outline: none;
		background: var(--paper);
		overflow: hidden;
		transition: opacity 1.1s ease;
	}
	#wc-cover:global(.out) {
		opacity: 0;
		pointer-events: none;
	}
	.wb {
		position: absolute;
		left: 50%;
		top: 46%;
		width: 290px;
		height: 290px;
		margin: -145px 0 0 -145px;
		border-radius: var(--br);
		filter: blur(2px);
		opacity: 0;
		transform: translate(var(--tx), var(--ty)) scale(0.08);
		will-change: transform, opacity;
	}
	.wb.p {
		background: radial-gradient(circle at 46% 44%, rgba(247, 196, 212, 0.55) 0, rgba(243, 170, 194, 0.5) 52%, rgba(232, 128, 163, 0.62) 74%, rgba(232, 128, 163, 0) 79%);
	}
	.wb.l {
		background: radial-gradient(circle at 54% 50%, rgba(212, 198, 240, 0.55) 0, rgba(190, 168, 228, 0.5) 52%, rgba(150, 124, 206, 0.55) 74%, rgba(150, 124, 206, 0) 79%);
	}
	.wb.g {
		background: radial-gradient(circle at 50% 52%, rgba(190, 220, 194, 0.5) 0, rgba(160, 200, 168, 0.45) 52%, rgba(112, 162, 128, 0.5) 74%, rgba(112, 162, 128, 0) 79%);
	}
	#wc-cover:global(.lit) .wb {
		animation: wash 2.8s cubic-bezier(0.2, 0.7, 0.25, 1) forwards;
		animation-delay: var(--dl);
	}
	@keyframes wash {
		to {
			opacity: 1;
			transform: translate(var(--tx), var(--ty)) scale(var(--s)) rotate(var(--r));
		}
	}
	.bud {
		position: absolute;
		z-index: 1;
		left: 50%;
		top: calc(46% - 66px);
		width: 150px;
		height: auto;
		margin-left: -75px;
		transform-origin: 50% 88%;
		animation: sway 4.2s ease-in-out infinite;
	}
	@keyframes sway {
		50% {
			transform: rotate(2.6deg);
		}
	}
	.bud :global(.wc-bd) {
		transition: opacity 0.4s ease;
	}
	#wc-cover:global(.lit) .bud {
		transform-origin: 50% 39%;
		animation: bdo 0.9s ease 1.8s forwards;
	}
	#wc-cover:global(.lit) .bud :global(.wc-bd) {
		opacity: 0;
	}
	@keyframes bdo {
		to {
			opacity: 0;
			transform: scale(1.3);
		}
	}
	.bf {
		position: absolute;
		left: 50%;
		top: 46%;
		width: 0;
		height: 0;
		z-index: 3;
		pointer-events: none;
	}
	.bfo {
		position: absolute;
		left: -23px;
		top: -23px;
		width: 46px;
		height: 46px;
		/* wc-orb / wc-orb2 是在 <svelte:head> 里输出的全局关键帧（watercolor-art.ts 算好的轨迹） */
		animation: wc-orb 12s linear infinite;
		will-change: transform;
	}
	.bfo svg {
		width: 100%;
		height: 100%;
		display: block;
		filter: drop-shadow(0 3px 3px rgba(120, 80, 140, 0.25));
	}
	.bf.b2 .bfo {
		width: 38px;
		height: 38px;
		left: -19px;
		top: -19px;
		animation: wc-orb2 10s linear infinite;
		animation-delay: -5s;
	}
	.wg {
		animation: flap 0.34s ease-in-out infinite alternate;
	}
	.bf.b2 .wg {
		animation-duration: 0.4s;
		animation-delay: -0.15s;
	}
	@keyframes flap {
		from {
			transform: scaleX(1);
		}
		to {
			transform: scaleX(0.2);
		}
	}
	#wc-cover:global(.lit) .bf {
		animation: bout 2.8s cubic-bezier(0.5, 0, 0.8, 0.6) 1.9s forwards;
	}
	@keyframes bout {
		to {
			transform: translate(150px, -480px) scale(1.5);
			opacity: 0;
		}
	}
	#wc-cover:global(.lit) .bf.b2 {
		animation: bout2 2.8s cubic-bezier(0.5, 0, 0.8, 0.6) 2.05s forwards;
	}
	@keyframes bout2 {
		to {
			transform: translate(-170px, -440px) scale(1.4);
			opacity: 0;
		}
	}
	.bq {
		position: absolute;
		pointer-events: none;
		width: min(78vw, 330px);
		height: auto;
	}
	.bq.tl {
		left: -5vw;
		top: -3vh;
	}
	.bq.br {
		right: -5vw;
		bottom: -3vh;
		transform: rotate(180deg);
	}
	.bq.tr {
		width: min(44vw, 190px);
		right: -6vw;
		top: -1vh;
		transform: scaleX(-1);
	}
	.bq.bl {
		width: min(44vw, 190px);
		left: -6vw;
		bottom: -1vh;
		transform: scaleY(-1);
	}
	#wc-cover:global(.lit) :global(.wc-pp) {
		animation: wc-pop 0.9s cubic-bezier(0.3, 1.5, 0.5, 1) forwards;
		animation-delay: var(--d);
	}
	#wc-cover:global(.lit) :global(.wc-sm) {
		animation: wc-fi 1.2s ease forwards;
		animation-delay: 0.9s;
	}
	@keyframes -global-wc-pop {
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	@keyframes -global-wc-fi {
		to {
			opacity: 1;
		}
	}
	.cnm {
		position: absolute;
		left: 0;
		right: 0;
		top: 46%;
		z-index: 2;
		transform: translateY(-52%);
		text-align: center;
		opacity: 0;
		filter: blur(6px);
	}
	#wc-cover:global(.lit) .cnm {
		animation: ink 1.6s ease 2.5s forwards;
	}
	@keyframes ink {
		to {
			opacity: 1;
			filter: blur(0);
		}
	}
	.cnm .s {
		font-family: var(--script);
		font-size: 22px;
		color: var(--lvd);
	}
	.cnm .n {
		font-family: var(--hand);
		font-size: 54px;
		line-height: 1.2;
		color: var(--name);
		letter-spacing: 0.06em;
	}
	.cnm .n i,
	.hz h1 i {
		font-family: var(--script);
		font-style: normal;
		font-size: 30px;
		color: var(--pkd);
		margin: 0 0.25em;
	}
	.cnm .d {
		font-size: 13px;
		letter-spacing: 0.35em;
		padding-left: 0.35em;
		color: var(--ink);
		margin-top: 4px;
	}
	.hint {
		position: absolute;
		z-index: 3;
		left: 0;
		right: 0;
		bottom: 8%;
		text-align: center;
		font-size: 14px;
		letter-spacing: 0.45em;
		padding-left: 0.45em;
		color: var(--muted);
		animation: pl 2.6s ease-in-out infinite;
		transition: opacity 0.3s;
	}
	.hint small {
		display: block;
		font-family: var(--script);
		font-size: 16px;
		letter-spacing: 0.08em;
		color: var(--lvd);
		margin-top: 2px;
	}
	@keyframes pl {
		50% {
			opacity: 0.45;
		}
	}
	#wc-cover:global(.lit) .hint {
		opacity: 0;
		animation: none;
	}

	/* 首屏 */
	#wc-hero {
		min-height: 100vh;
		min-height: 100svh;
		padding: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}
	.hb {
		position: absolute;
		width: min(72vw, 300px);
		height: auto;
		opacity: 0;
		pointer-events: none;
	}
	.hb.tl {
		left: -4vw;
		top: -2vh;
	}
	.hb.br {
		right: -4vw;
		bottom: -2vh;
		transform: rotate(180deg);
	}
	.preview .hb {
		opacity: 1;
	}
	.hz {
		position: relative;
		z-index: 2;
		text-align: center;
		padding: 30px;
	}
	.hz::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 46%;
		width: 310px;
		height: 310px;
		margin: -155px 0 0 -155px;
		border-radius: 52% 48% 55% 45%/47% 55% 45% 53%;
		z-index: -1;
		filter: blur(3px);
		background: radial-gradient(circle at 46% 44%, rgba(247, 196, 212, 0.42) 0, rgba(243, 170, 194, 0.34) 52%, rgba(232, 128, 163, 0.4) 74%, rgba(232, 128, 163, 0) 79%);
	}
	.ph {
		width: 168px;
		aspect-ratio: 1;
		margin: 0 auto 14px;
		border-radius: 52% 48% 55% 45%/47% 55% 45% 53%;
		overflow: hidden;
		border: 5px solid rgba(255, 255, 255, 0.85);
		box-shadow: 0 10px 26px var(--sh);
	}
	.ph img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.hz .k {
		font-family: var(--script);
		font-size: 24px;
		color: var(--lvd);
	}
	.hz h1 {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 62px;
		line-height: 1.2;
		letter-spacing: 0.06em;
		color: var(--name);
		margin: 4px 0;
	}
	.hz h1 i {
		font-size: 34px;
	}
	.hz .dt {
		font-size: 15px;
		letter-spacing: 0.35em;
		padding-left: 0.35em;
	}
	.hz .sb {
		font-family: var(--script);
		font-size: 18px;
		color: var(--muted);
	}
	#wc-hero:global(.hero-in) .hb {
		animation: fi 1.8s ease 0.2s forwards;
	}
	@keyframes fi {
		to {
			opacity: 1;
		}
	}
	#wc-hero:global(.hero-in) .hz > * {
		animation: ink 1.4s ease 0.5s both;
	}
	#wc-hero:global(.hero-in) .hz h1 {
		animation-delay: 0.7s;
	}
	#wc-hero:global(.hero-in) .hz .dt {
		animation-delay: 0.95s;
	}
	#wc-hero:global(.hero-in) .hz .sb {
		animation-delay: 1.1s;
	}

	.card {
		position: relative;
		border-radius: 26px;
		border: 1px solid var(--line);
		padding: 34px 22px;
		box-shadow: 0 12px 30px var(--sh);
		background:
			radial-gradient(circle at 0 0, rgba(247, 196, 212, 0.45), transparent 55%),
			radial-gradient(circle at 100% 100%, rgba(212, 198, 240, 0.45), transparent 55%),
			var(--paper);
	}
	.card p {
		font-size: 15px;
		margin-bottom: 10px;
		white-space: pre-line;
	}
	.card .sg {
		font-family: var(--script);
		font-size: 22px;
		color: var(--pkd);
	}

	.cd {
		display: flex;
		gap: 10px;
		justify-content: center;
	}
	.cd div {
		width: 74px;
		height: 74px;
		border-radius: 50% 46% 52% 48%/48% 52% 46% 50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		line-height: 1.1;
		background: radial-gradient(circle, rgba(247, 196, 212, 0.55) 0, rgba(243, 170, 194, 0.45) 62%, rgba(232, 128, 163, 0.55) 94%);
	}
	.cd div:nth-child(2) {
		background: radial-gradient(circle, rgba(212, 198, 240, 0.6) 0, rgba(190, 168, 228, 0.45) 62%, rgba(150, 124, 206, 0.55) 94%);
	}
	.cd div:nth-child(3) {
		background: radial-gradient(circle, rgba(190, 220, 194, 0.6) 0, rgba(160, 200, 168, 0.45) 62%, rgba(112, 162, 128, 0.5) 94%);
	}
	.cd b {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 30px;
		color: var(--name);
		font-variant-numeric: tabular-nums;
	}
	.cd span {
		font-size: 11px;
		letter-spacing: 0.2em;
		color: var(--ink);
	}

	/* 相册：两列花框 */
	.gr {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 20px 14px;
	}
	.fm {
		background: var(--paper);
		border-radius: 14px;
		padding: 8px 8px 6px;
		box-shadow: 0 8px 20px var(--sh);
		transform: rotate(var(--a, -1.5deg));
	}
	.fm:nth-child(2n) {
		--a: 1.5deg;
		margin-top: 16px;
	}
	.fm:nth-child(3n) {
		--a: -0.6deg;
	}
	.fm[data-lb] {
		cursor: zoom-in;
	}
	.pic {
		position: relative;
		aspect-ratio: 3/4;
		border-radius: 10px;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.pic svg {
		width: 88%;
		height: 88%;
	}
	.pic img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.w1 {
		background: linear-gradient(160deg, rgba(247, 196, 212, 0.5), rgba(212, 198, 240, 0.35));
	}
	.w2 {
		background: linear-gradient(160deg, rgba(212, 198, 240, 0.55), rgba(190, 220, 194, 0.35));
	}
	.w3 {
		background: linear-gradient(160deg, rgba(190, 220, 194, 0.5), rgba(247, 196, 212, 0.35));
	}
	.fm figcaption {
		display: block;
		font-family: var(--hand);
		font-size: 18px;
		color: var(--name);
	}

	.info h3 {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 32px;
		color: var(--name);
		line-height: 1.4;
	}
	.info p.s {
		color: var(--muted);
		font-size: 14px;
		margin: 0;
	}
	.info p.gap {
		margin-top: 12px;
	}
	.acts {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0 12px;
	}
	.btn {
		display: inline-block;
		margin-top: 18px;
		padding: 10px 30px 10px calc(30px + 0.3em);
		border-radius: 99px;
		border: 1px solid var(--lvd);
		color: var(--lvd);
		background: transparent;
		font-size: 14px;
		letter-spacing: 0.3em;
		text-decoration: none;
		line-height: 1.9;
	}
	.btn.fill {
		background: linear-gradient(135deg, #f0a4bb, #bda8e4);
		border-color: transparent;
		color: #fff;
		justify-self: center;
	}
	.btn:disabled {
		opacity: 0.6;
	}

	/* 流程（原稿叫 .tl，和花束重名，改成 .sch） */
	.sch {
		list-style: none;
		text-align: left;
		position: relative;
		max-width: 300px;
		margin: 0 auto;
		padding-left: 34px;
	}
	.sch::before {
		content: '';
		position: absolute;
		left: 11px;
		top: 10px;
		bottom: 12px;
		border-left: 1.5px dashed var(--lv);
	}
	.sch li {
		position: relative;
		margin-bottom: 22px;
	}
	.sch li::before {
		content: '';
		position: absolute;
		left: -30px;
		top: 7px;
		width: 13px;
		height: 13px;
		border-radius: 50%;
		background: radial-gradient(circle, #f9c3d4, #e8809f);
		box-shadow: 0 0 0 4px rgba(240, 164, 187, 0.25);
	}
	.sch b {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 24px;
		color: var(--pkd);
		margin-right: 12px;
	}
	.sch span {
		font-size: 16px;
	}
	.sch p {
		font-size: 13px;
		color: var(--muted);
		margin: 0;
	}

	/* 回执 */
	.f {
		text-align: left;
		display: grid;
		gap: 14px;
	}
	.f label,
	.f .lab {
		display: block;
		font-size: 13px;
		color: var(--muted);
		letter-spacing: 0.15em;
	}
	.f input,
	.f textarea {
		width: 100%;
		margin-top: 4px;
		padding: 10px 14px;
		border-radius: 14px;
		border: 1px solid var(--line);
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		font-size: 15px;
		outline: 0;
		resize: none;
	}
	.f input:focus,
	.f textarea:focus {
		border-color: var(--lv);
	}
	.seg {
		display: flex;
		gap: 10px;
		margin-top: 4px;
	}
	.seg button {
		flex: 1;
		padding: 10px;
		border-radius: 14px;
		border: 1px solid var(--line);
		background: var(--paper);
		color: var(--ink);
	}
	.seg button[aria-pressed='true'] {
		background: rgba(240, 164, 187, 0.3);
		border-color: var(--pk);
	}
	#ok {
		display: none;
		padding: 18px 0;
		font-family: var(--hand);
		font-size: 28px;
		line-height: 1.5;
		color: var(--name);
		text-align: center;
	}
	footer {
		padding: 34px 20px 100px;
		text-align: center;
		font-family: var(--script);
		font-size: 24px;
		color: var(--lvd);
	}
	footer small {
		display: block;
		font: 400 13px var(--serif);
		letter-spacing: 0.2em;
		color: var(--muted);
	}
	footer .icp {
		margin-top: 16px;
		font: 400 11px var(--serif);
		letter-spacing: 0.1em;
		color: var(--muted);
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
		border: 1px solid var(--lv);
		background: rgba(252, 249, 245, 0.9);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--lvd);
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
		.bud,
		.hint,
		.bfo,
		.wg {
			animation: none;
		}
		.bf.b2 {
			display: none;
		}
		.rv {
			transition: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #efe7ee;
		}
		.wrap {
			background: var(--paper);
			box-shadow: 0 0 40px rgba(120, 90, 140, 0.08);
		}
		#wc-cover {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.bq.tl {
			left: -24px;
		}
		.bq.br {
			right: -24px;
		}
		.bq.tr {
			right: -29px;
		}
		.bq.bl {
			left: -29px;
		}
		.hb.tl {
			left: -19px;
		}
		.hb.br {
			right: -19px;
		}
	}
</style>
