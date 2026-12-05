<!--
  黑白礼服 · 高奢极简西式（Vogue Wedding / Kinfolk 风）
  开屏：象牙白底，细线圆环画出，新人英文首字母（coverSubtitle 填的英文名，不填用中文名首字）描边写出再填黑，
  日期字距收紧淡入；轻触后内容淡出、中线向两侧拉开、上下两片幕布滑走（src/lib/scripts/black-tie.js），首屏婚纱照从 1.05 缓缓缩回 1。
  正文：首屏 → 致辞 + 倒计时 → 日程（细线时间轴）+ 地点卡 → 画廊（1 大 + 2 错落）→ 回执（下划线输入、胶囊单选、人数加减）→ 落款徽章。
  只用黑、白、暖灰和 1px 细线；字体 Cormorant Garamond + 思源宋体（COS 已托管）。
  JS 运行时才加的 class（open / in / shown / lock / on / has / off）写成 :global(...)。
-->
<script lang="ts">
	import type { Photo, TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts, parseDate } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/black-tie.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	const p = $derived(parseDate(data.date));
	/** 相册：不填 album = 杂志拼贴（1 大 + 2 错落循环），最多 9 张 */
	const album = $derived(albumOptions(data.album, 9));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const WEEK = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
	const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
	function roman(n: number): string {
		const r: [number, string][] = [
			[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
			[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
		];
		let s = '';
		for (const [v, c] of r) while (n >= v) { s += c; n -= v; }
		return s;
	}

	/** 英文名（编辑器里的「英文名」= coverSubtitle），如 Zimo & Nian'an */
	const en = $derived.by(() => {
		const s = (data.coverSubtitle || '').trim();
		const parts = s.split(/\s*(?:&|＆|\+|\band\b)\s*/i).filter(Boolean);
		return parts.length === 2 && /[A-Za-z]/.test(s) ? parts : null;
	});
	/** 徽章字母：英文名首字母；没填英文名用中文名第一个字 */
	const mono = $derived(
		en ? [en[0][0].toUpperCase(), en[1][0].toUpperCase()] : [[...data.groom][0] || '', [...data.bride][0] || '']
	);
	const monoCjk = $derived(!en);
	const nameEn = $derived(en ? `${en[0]} & ${en[1]}` : '');

	/** SAT · 01 MAY 2027 */
	const dateEn = $derived(p ? `${WEEK[p.wd]} · ${pad(p.D)} ${MON[p.M - 1]} ${p.Y}` : '');
	/** 05 · 01 · 2027 */
	const dateDots = $derived(p ? `${pad(p.M)} · ${pad(p.D)} · ${p.Y}` : '');
	const yearRoman = $derived(p ? roman(p.Y) : '');

	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					`我们将在${t.monthDayZh || '那一天'}结为夫妻，`,
					'诚挚邀请您见证这一刻，',
					'与我们共度一个温柔的夜晚。'
				]
	);

	const ROMAN_I = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
	/** 日程：没填就用迎宾时间 + 仪式时间 */
	const schedule = $derived(
		data.schedule.length
			? data.schedule
			: [
					data.receptionTime ? { time: data.receptionTime, title: '迎宾签到' } : null,
					t.hm ? { time: t.hm, title: '婚礼仪式' } : null
				].filter((x) => x !== null)
	);
	const fullAddr = $derived(
		data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address
	);

	/** 拼贴：每 3 张一组，第 1 张大图通栏，后 2 张并排、右边那张往下错开；落单的一张小图居中 */
	const groups = $derived.by(() => {
		const g: { big?: { p: Photo; i: number }; small: { p: Photo; i: number }[] }[] = [];
		gallery.forEach((ph, i) => {
			if (i % 3 === 0) g.push({ big: { p: ph, i }, small: [] });
			else g[g.length - 1].small.push({ p: ph, i });
		});
		return g;
	});
	const capOf = (ph: Photo) => (album.captions ? ph.title || ph.caption || '' : '');
	const tone = (i: number) => ['#d9d6d0', '#cfcbc4', '#e0ddd7'][i % 3];

	const fontLinks = fontCssUrls(['cormorant-garamond', 'noto-serif-sc']);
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

{#snippet monogram(cls: string)}
	<svg class={cls} viewBox="0 0 220 220" aria-hidden="true">
		<circle class="ring" cx="110" cy="110" r="104" pathLength="100" />
		<circle class="ring2" cx="110" cy="110" r="97" />
		<line class="tick" x1="110" y1="2" x2="110" y2="14" />
		<line class="tick" x1="110" y1="206" x2="110" y2="218" />
		<g class={['ltr', monoCjk && 'cjk']}>
			<text class="l1" x={monoCjk ? 66 : 64} y={monoCjk ? 128 : 132} text-anchor="middle">{mono[0]}</text>
			<text class="amp" x="110" y="124" text-anchor="middle">&amp;</text>
			<text class="l2" x={monoCjk ? 154 : 156} y={monoCjk ? 128 : 132} text-anchor="middle">{mono[1]}</text>
		</g>
		<text class="yr" x="110" y="170" text-anchor="middle">{yearRoman}</text>
	</svg>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="bt-cv" data-cover role="button" tabindex="0" aria-label="开启请柬">
			<i class="half top"></i>
			<i class="half bot"></i>
			<i class="seam"></i>
			<div class="cv-in">
				<i class="frame"></i>
				<p class="cv-k">THE WEDDING OF</p>
				{@render monogram('cv-mono')}
				<p class="cv-n">{nameEn || `${data.groom} & ${data.bride}`}</p>
				{#if nameEn}<p class="cv-cn">{data.groom} · {data.bride}</p>{/if}
				<p class="cv-d">{[dateDots, data.city].filter(Boolean).join(' — ')}</p>
				<span class="cv-btn">OPEN INVITATION</span>
				<p class="cv-btn-cn">开启请柬</p>
			</div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="12" r="10.5" />
				<circle cx="12" cy="12" r="6.5" stroke-dasharray="2 3" />
				<circle cx="12" cy="12" r="2.2" />
			</svg>
			<i class="mute" aria-hidden="true"></i>
		</button>
	{/if}

	<main>
		<!-- 首屏 -->
		<section class={['hero', !data.coverPhoto && 'noph']}>
			{#if data.coverPhoto}
				<img class="hero-img" src={data.coverPhoto} alt="" />
				<i class="hero-shade"></i>
			{/if}
			<p class="hero-k">THE WEDDING OF</p>
			<div class="hero-txt">
				{#if nameEn}
					<h1 class="hero-n">{en?.[0]} <i>&amp;</i> {en?.[1]}</h1>
					<p class="hero-cn">{data.groom}　{data.bride}</p>
				{:else}
					<h1 class="hero-n cn">{data.groom} <i>&amp;</i> {data.bride}</h1>
				{/if}
				<p class="hero-d">{dateEn}</p>
				{#if data.city || data.venue}<p class="hero-v">{[data.city, data.venue].filter(Boolean).join(' · ')}</p>{/if}
			</div>
			<i class="hero-line" aria-hidden="true"></i>
		</section>

		<!-- 致辞 + 倒计时 -->
		<section class="sec inv">
			<p class="kk rv">THE INVITATION</p>
			<i class="dash rv"></i>
			<p class="quote rv">Together with their families,<br />we request the pleasure<br />of your company.</p>
			<div class="letter rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
			</div>
			<p class="sig rv">— {nameEn || `${data.groom} & ${data.bride}`}</p>

			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p class="kk">COUNTING DOWN</p>
				<div class="cells" data-cd-cells>
					<div><b data-cd="d">--</b><span>DAYS</span></div>
					<div><b data-cd="h">--</b><span>HOURS</span></div>
					<div><b data-cd="m">--</b><span>MIN</span></div>
					<div><b data-cd="s">--</b><span>SEC</span></div>
				</div>
				<p class="cdt" data-cd-text data-today="就是今天 · Today is the day" data-after="谢谢你来过 · With gratitude"></p>
				<p class="cd-date">{[t.dateYMD, t.weekZh, t.hm].filter(Boolean).join(' · ')}</p>
			</div>
		</section>

		<!-- 日程 + 地点 -->
		<section class="sec day">
			<p class="kk rv">THE ORDER OF THE DAY</p>
			<p class="kk-cn rv">婚礼日程</p>
			{#if schedule.length}
				<ol class="flow rv">
					{#each schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<div>
								<small>{ROMAN_I[i] ?? i + 1}</small>
								<p>{s.title}</p>
								{#if 'note' in s && s.note}<em>{s.note}</em>{/if}
							</div>
						</li>
					{/each}
				</ol>
			{/if}

			<div class="venue rv">
				<p class="kk">THE VENUE</p>
				<p class="vn">{data.venue}</p>
				<p class="va">{fullAddr}</p>
				<div class="acts">
					<button class="btn" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn ink" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">查看地图导航</a>
				</div>
			</div>
		</section>

		<!-- 画廊 -->
		{#if gallery.length}
			<section class="sec pic">
				<p class="kk rv">PORTRAITS</p>
				<p class="pic-h rv">A Quiet Forever</p>
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each groups as g, gi (gi)}
							{#if g.big}
								{@const cap = capOf(g.big.p)}
								<figure class="big rv" data-lb={g.big.p.url ? g.big.i : null} data-lb-cap={g.big.p.url ? cap || null : null}>
									<div class="im" style="background:{tone(g.big.i)}">
										{#if g.big.p.url}
											<img src={g.big.p.url} alt={cap || `照片 ${g.big.i + 1}`} loading="lazy" decoding="async" />
										{:else}
											<span class="ph">PHOTO {pad(g.big.i + 1)}</span>
										{/if}
									</div>
									<figcaption>No. {pad(g.big.i + 1)}{#if cap}<span>&nbsp;—&nbsp;{cap}</span>{/if}</figcaption>
								</figure>
							{/if}
							{#if g.small.length}
								<div class={['pair', g.small.length === 1 && 'solo']}>
									{#each g.small as s, si (s.i)}
										{@const cap = capOf(s.p)}
										<figure class={['sm', 'rv', si === 1 && 'low']} data-lb={s.p.url ? s.i : null} data-lb-cap={s.p.url ? cap || null : null}>
											<div class="im" style="background:{tone(s.i)}">
												{#if s.p.url}
													<img src={s.p.url} alt={cap || `照片 ${s.i + 1}`} loading="lazy" decoding="async" />
												{:else}
													<span class="ph">PHOTO {pad(s.i + 1)}</span>
												{/if}
											</div>
											<figcaption>No. {pad(s.i + 1)}{#if cap}<span>&nbsp;—&nbsp;{cap}</span>{/if}</figcaption>
										</figure>
									{/each}
								</div>
							{/if}
						{/each}
					</div>
					{#if album.hint && gallery.some((x) => x.url)}<p class="hint">轻触照片 · 查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="画廊"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--ink);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--ink);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 回执 -->
		{#if data.rsvp}
			<section class="sec rsvp">
				<p class="kk rv">R.S.V.P.</p>
				<p class="kk-cn rv">敬请回复</p>
				<form
					class="rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="bt-ok"
					data-ok-yes="{'{name}'}，已收到你的回复。{t.monthDayZh}，我们恭候光临。"
					data-ok-no="{'{name}'}，谢谢你告诉我们，心意我们收到了。"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<input type="hidden" name="attending" value="yes" />
					<input type="hidden" name="guests" value="1" />
					<label class="f">
						<span>NAME · 姓名</span>
						<input name="name" type="text" maxlength="40" required />
					</label>
					<div class="f">
						<span>ATTENDANCE · 是否出席</span>
						<div class="pick" data-pick="attending">
							<button type="button" data-v="yes" aria-pressed="true">欣然赴约</button>
							<button type="button" data-v="no" aria-pressed="false">遗憾缺席</button>
						</div>
					</div>
					<div class="f" data-bt-guests>
						<span>GUESTS · 出席人数</span>
						<div class="step">
							<button type="button" data-bt-step="-1" aria-label="减少一人">−</button>
							<output data-bt-count>1</output>
							<button type="button" data-bt-step="1" aria-label="增加一人">+</button>
						</div>
					</div>
					<label class="f">
						<span>NOTE · 饮食忌口 / 祝福</span>
						<textarea name="message" rows="2" maxlength="500"></textarea>
					</label>
					<button class="send" type="submit"><span class="lbl">SEND REPLY · 提交</span><i class="ld" aria-hidden="true"></i></button>
				</form>
				<div id="bt-ok" class="ok" role="status">
					<p class="ok-h">Thank you</p>
					<p data-ok-text></p>
				</div>
			</section>
		{/if}

		<!-- 落款 -->
		<footer>
			{@render monogram('ft-mono rv')}
			<p class="ft-n rv">{nameEn || `${data.groom} & ${data.bride}`}</p>
			<p class="ft-d rv">{[dateDots, data.venue].filter(Boolean).join(' · ')}</p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	/* Cormorant 默认是老式数字：每个用 --latin 的 font 简写后面都补一句 lnum（font 简写会把它重置掉） */
	.root {
		--paper: #faf9f6;
		--ink: #1a1a1a;
		--mute: #6b6b6b;
		--soft: #8c8c8c;
		--line: rgba(26, 26, 26, 0.12);
		--line2: rgba(26, 26, 26, 0.3);
		--ease: cubic-bezier(0.22, 1, 0.36, 1);
		--latin: 'Cormorant Garamond', 'Didot', 'Bodoni 72', Georgia, 'Times New Roman', serif;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		min-height: 100vh;
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--paper);
		color: var(--ink);
		font: 300 15px/2 var(--cn);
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
		background: var(--paper);
	}
	button {
		font: inherit;
		color: inherit;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	img {
		display: block;
	}

	/* ---------- 徽章（开屏和落款共用） ---------- */
	.ring,
	.ring2,
	.tick {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.8;
	}
	.ring2 {
		stroke-width: 0.5;
		stroke-dasharray: 1 4;
	}
	.ltr text {
		font: 300 78px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		fill: var(--ink);
	}
	.ltr.cjk text {
		font: 300 60px/1 var(--cn);
	}
	.ltr .amp,
	.ltr.cjk .amp {
		font: italic 300 28px/1 var(--latin);
		fill: var(--mute);
	}
	.yr {
		font: 400 10px/1 var(--latin);
		letter-spacing: 3px;
		fill: var(--mute);
	}

	/* ---------- 开屏 ---------- */
	#bt-cv {
		position: fixed;
		inset: 0;
		z-index: 60;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}
	#bt-cv:focus-visible {
		outline: none;
	}
	.half {
		position: absolute;
		left: 0;
		right: 0;
		height: 50.5%;
		background: var(--paper);
		transition: transform 1.15s var(--ease) 0.75s;
	}
	.half.top {
		top: 0;
	}
	.half.bot {
		bottom: 0;
	}
	.seam {
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
		background: var(--ink);
		transform: scaleX(0);
		transition:
			transform 0.55s var(--ease) 0.3s,
			opacity 0.5s ease 0.95s;
	}
	#bt-cv:global(.open) .half.top {
		transform: translateY(-100%);
	}
	#bt-cv:global(.open) .half.bot {
		transform: translateY(100%);
	}
	#bt-cv:global(.open) .seam {
		transform: scaleX(1);
		opacity: 0;
	}
	#bt-cv:global(.open) .cv-in {
		opacity: 0;
		transform: scale(0.985);
	}
	.cv-in {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: calc(40px + env(safe-area-inset-top, 0px)) 32px 40px;
		text-align: center;
		transition:
			opacity 0.45s ease,
			transform 0.6s ease;
	}
	.frame {
		position: absolute;
		inset: calc(18px + env(safe-area-inset-top, 0px)) 18px 18px;
		border: 1px solid var(--line);
		animation: fade 1.6s ease 0.1s both;
	}
	.cv-k {
		position: absolute;
		top: calc(52px + env(safe-area-inset-top, 0px));
		left: 0;
		right: 0;
		font: 400 11px/1 var(--latin);
		letter-spacing: 0.42em;
		color: var(--mute);
		animation: fade 1.2s ease 2.6s both;
	}
	.cv-mono {
		width: min(220px, 56vw);
		height: auto;
		overflow: visible;
	}
	/* 圆环画出 → 字母描边写出再填黑 → 罗马数字年份 */
	.cv-mono .ring {
		stroke-dasharray: 100;
		stroke-dashoffset: 100;
		animation: draw 1.6s var(--ease) 0.2s forwards;
	}
	.cv-mono .ring2,
	.cv-mono .tick {
		animation: fade 1s ease 1.2s both;
	}
	.cv-mono .ltr text {
		stroke: var(--ink);
		stroke-width: 0.6;
		stroke-dasharray: 400;
		stroke-dashoffset: 400;
		fill-opacity: 0;
		animation:
			draw 1.8s ease-in-out 1s forwards,
			ink 0.9s ease 2.3s forwards;
	}
	.cv-mono .ltr .l2 {
		animation-delay: 1.25s, 2.5s;
	}
	.cv-mono .ltr .amp {
		stroke: none;
		animation: ink 1s ease 2.2s forwards;
	}
	.cv-mono .yr {
		animation: fade 1s ease 2.8s both;
	}
	.cv-n {
		margin-top: 40px;
		font: 300 26px/1.25 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.06em;
		animation: track 1.6s var(--ease) 2.5s both;
	}
	.cv-cn {
		margin-top: 8px;
		font: 300 13px/1.6 var(--cn);
		letter-spacing: 0.5em;
		color: var(--mute);
		animation: fade 1.2s ease 2.8s both;
	}
	.cv-d {
		margin-top: 26px;
		font: 400 12px/1.5 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.32em;
		color: var(--mute);
		animation: track 1.6s var(--ease) 2.9s both;
	}
	.cv-btn {
		margin-top: 56px;
		display: inline-flex;
		align-items: center;
		min-height: 46px;
		padding: 0 30px;
		border: 1px solid var(--ink);
		font: 400 13px/1 var(--latin);
		letter-spacing: 0.36em;
		text-indent: 0.36em;
		animation: fade 1s ease 3.3s both;
		transition:
			background 0.3s,
			color 0.3s;
	}
	#bt-cv:hover .cv-btn {
		background: var(--ink);
		color: var(--paper);
	}
	.cv-btn-cn {
		margin-top: 12px;
		font: 300 11px/1 var(--cn);
		letter-spacing: 0.4em;
		color: var(--mute);
		animation: fade 1s ease 3.4s both;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes ink {
		to {
			fill-opacity: 1;
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	@keyframes track {
		from {
			opacity: 0;
			letter-spacing: 0.6em;
		}
	}

	/* ---------- 音乐：细线唱片 ---------- */
	.mb {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: max(16px, calc(50% - 224px));
		z-index: 50;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: #fff;
		mix-blend-mode: difference;
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 24px;
		height: 24px;
		fill: none;
		stroke: currentColor;
		stroke-width: 0.9;
	}
	.mb:global(.on) svg {
		animation: spin 6s linear infinite;
	}
	.mute {
		position: absolute;
		width: 30px;
		height: 1px;
		background: currentColor;
		transform: rotate(-45deg);
		transition: transform 0.3s var(--ease);
	}
	.mb:global(.on) .mute {
		transform: rotate(-45deg) scaleX(0);
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ---------- 首屏 ---------- */
	.hero {
		position: relative;
		height: 85vh;
		height: 85svh;
		min-height: 520px;
		overflow: hidden;
		background: #2a2927;
		color: var(--paper);
	}
	/* 没传封面照：炭黑底、象牙白字，开屏幕布拉开时仍有黑白反差 */
	.hero.noph {
		background: var(--ink);
	}
	.hero-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transform: scale(1.05);
	}
	:global(.shown) .hero-img {
		transform: scale(1);
		transition: transform 6s var(--ease);
	}
	.hero-shade {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 55%;
		background: linear-gradient(to top, rgba(26, 26, 26, 0.55), rgba(26, 26, 26, 0));
	}
	.hero-k {
		position: absolute;
		top: calc(36px + env(safe-area-inset-top, 0px));
		left: 0;
		right: 0;
		text-align: center;
		font: 400 11px/1 var(--latin);
		letter-spacing: 0.42em;
	}
	.hero-txt {
		position: absolute;
		left: 20px;
		right: 20px;
		bottom: 100px;
		text-align: center;
	}
	.noph .hero-txt {
		bottom: auto;
		top: 50%;
		transform: translateY(-50%);
	}
	.hero-k,
	.hero-txt > * {
		opacity: 0;
		transform: translateY(20px);
	}
	:global(.shown) .hero-k,
	:global(.shown) .hero-txt > * {
		opacity: 1;
		transform: none;
		transition:
			opacity 1.2s ease var(--d, 0.5s),
			transform 1.2s var(--ease) var(--d, 0.5s);
	}
	.hero-n {
		--d: 0.7s;
		font: 300 46px/1.05 var(--latin);
		font-feature-settings: 'lnum' 1;
	}
	.hero-n i {
		font-size: 0.65em;
	}
	.hero-n.cn {
		font: 300 34px/1.3 var(--cn);
		letter-spacing: 0.12em;
	}
	.hero-n.cn i {
		font: italic 300 26px/1 var(--latin);
	}
	.hero-cn {
		--d: 0.9s;
		margin-top: 14px;
		font: 300 15px/1.4 var(--cn);
		letter-spacing: 0.6em;
		text-indent: 0.6em;
	}
	.hero-d {
		--d: 1.1s;
		margin-top: 26px;
		font: 400 12px/1.5 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.34em;
	}
	.hero-v {
		--d: 1.2s;
		margin-top: 6px;
		font: 300 12px/1.6 var(--cn);
		letter-spacing: 0.3em;
		opacity: 0.85;
	}
	/* 向下引导线：一根很淡的细线里有一小段很慢地往下走 */
	.hero-line {
		position: absolute;
		left: 50%;
		bottom: 22px;
		width: 1px;
		height: 48px;
		background: color-mix(in srgb, currentColor 28%, transparent);
		overflow: hidden;
	}
	.hero-line::after {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		width: 1px;
		height: 16px;
		background: currentColor;
		animation: slide 2.8s ease-in-out infinite;
	}
	@keyframes slide {
		from {
			transform: translateY(-16px);
		}
		to {
			transform: translateY(48px);
		}
	}

	/* ---------- 滚动进入：上浮淡入 ---------- */
	.rv {
		opacity: 0;
		transform: translateY(20px);
		transition:
			opacity 0.8s var(--ease),
			transform 0.8s var(--ease);
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}

	/* ---------- 通用 ---------- */
	.sec {
		padding: 112px 40px 0;
		text-align: center;
	}
	.kk {
		font: 400 11px/1.4 var(--latin);
		letter-spacing: 0.42em;
		text-indent: 0.42em;
		color: var(--mute);
	}
	.kk-cn {
		margin-top: 10px;
		font: 300 13px/1.4 var(--cn);
		letter-spacing: 0.4em;
		text-indent: 0.4em;
		color: var(--mute);
	}
	.dash {
		display: block;
		width: 32px;
		height: 1px;
		margin: 22px auto 0;
		background: var(--line2);
	}

	/* 致辞 */
	.quote {
		margin-top: 40px;
		font: italic 300 22px/1.55 var(--latin);
	}
	.letter {
		margin-top: 32px;
		font: 300 14px/2.2 var(--cn);
		letter-spacing: 0.1em;
		color: #444;
	}
	.sig {
		margin-top: 28px;
		font: 400 15px/1.4 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.1em;
	}

	/* 倒计时 */
	.cd {
		margin-top: 88px;
		padding: 40px 0 34px;
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}
	.cells {
		margin-top: 26px;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
	.cells div {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.cells div + div {
		border-left: 1px solid var(--line);
	}
	.cells b {
		font: 300 40px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		font-variant-numeric: tabular-nums lining-nums;
	}
	.cells span {
		font: 400 10px/1 var(--latin);
		letter-spacing: 0.3em;
		text-indent: 0.3em;
		color: var(--mute);
	}
	.cdt:empty {
		display: none;
	}
	.cdt {
		margin-top: 22px;
		font: italic 300 22px/1.5 var(--latin);
	}
	.cd-date {
		margin-top: 24px;
		font: 300 12px/1.6 var(--cn);
		letter-spacing: 0.24em;
		color: var(--mute);
	}

	/* 日程 */
	.flow {
		margin-top: 44px;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--line);
		text-align: left;
	}
	.flow li {
		display: grid;
		grid-template-columns: 96px minmax(0, 1fr);
		align-items: baseline;
		padding: 24px 0;
		border-bottom: 1px solid var(--line);
	}
	.flow time {
		font: 300 30px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		font-variant-numeric: tabular-nums lining-nums;
	}
	.flow small {
		display: block;
		font: italic 400 12px/1 var(--latin);
		letter-spacing: 0.2em;
		color: var(--soft);
	}
	.flow p {
		margin-top: 6px;
		font: 400 15px/1.5 var(--cn);
		letter-spacing: 0.12em;
	}
	.flow em {
		display: block;
		font: 300 13px/1.6 var(--cn);
		font-style: normal;
		color: var(--mute);
	}

	/* 地点卡 */
	.venue {
		margin-top: 64px;
		padding: 40px 24px;
		border: 1px solid var(--line);
	}
	.vn {
		margin-top: 22px;
		font: 400 22px/1.4 var(--cn);
		letter-spacing: 0.14em;
	}
	.va {
		margin-top: 12px;
		font: 300 13px/1.9 var(--cn);
		color: #555;
	}
	.acts {
		margin-top: 28px;
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 12px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid var(--line2);
		border-radius: 0;
		background: transparent;
		font: 400 12px/1 var(--cn);
		letter-spacing: 0.2em;
		color: var(--ink);
		text-decoration: none;
		transition:
			background 0.3s,
			color 0.3s,
			border-color 0.3s;
	}
	.btn.ink {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}
	.btn:active {
		opacity: 0.7;
	}

	/* 画廊：1 大 + 2 错落 */
	.pic {
		padding-left: 0;
		padding-right: 0;
	}
	.pic-h {
		margin-top: 10px;
		font: italic 300 30px/1.3 var(--latin);
	}
	.gal {
		margin-top: 44px;
		padding: 0 24px;
		text-align: left;
	}
	figure {
		cursor: zoom-in;
	}
	.im {
		position: relative;
		overflow: hidden;
	}
	.im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(0.15);
		transition: filter 1.2s ease;
	}
	.big .im {
		aspect-ratio: 4 / 5;
	}
	.big + .pair,
	.pair + .big {
		margin-top: 18px;
	}
	.big:not(:first-child) {
		margin-top: 56px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
		align-items: start;
	}
	.pair.solo {
		grid-template-columns: minmax(0, 0.62fr);
		justify-content: end;
	}
	.sm .im {
		aspect-ratio: 3 / 4;
	}
	.sm.low {
		margin-top: 64px;
	}
	.sm.low .im {
		aspect-ratio: 4 / 5;
	}
	.ph {
		position: absolute;
		left: 12px;
		bottom: 10px;
		font: 400 10px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.3em;
		color: var(--mute);
	}
	figcaption {
		margin-top: 10px;
		font: italic 400 12px/1.5 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--mute);
	}
	figcaption span {
		font: 300 12px/1.5 var(--cn);
	}
	.hint {
		margin-top: 26px;
		font: 300 11px/1 var(--cn);
		letter-spacing: 0.3em;
		color: var(--soft);
	}

	/* 回执 */
	form {
		margin-top: 44px;
		display: flex;
		flex-direction: column;
		gap: 30px;
		text-align: left;
	}
	.f {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.f > span {
		font: 400 11px/1.4 var(--latin);
		letter-spacing: 0.28em;
		color: var(--mute);
	}
	.f input,
	.f textarea {
		width: 100%;
		padding: 8px 0;
		border: 0;
		border-bottom: 1px solid var(--line2);
		border-radius: 0;
		background: transparent;
		font: 400 16px/1.6 var(--cn);
		color: var(--ink);
		outline: none;
		resize: none;
		-webkit-appearance: none;
		appearance: none;
		transition: border-color 0.3s;
	}
	.f input:focus,
	.f textarea:focus {
		border-bottom-color: var(--ink);
	}
	.pick {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}
	.pick button {
		min-height: 44px;
		border: 1px solid var(--line2);
		border-radius: 22px;
		background: transparent;
		font: 400 13px/1 var(--cn);
		letter-spacing: 0.1em;
		transition:
			background 0.3s,
			color 0.3s,
			border-color 0.3s;
	}
	.pick button[aria-pressed='true'] {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}
	.f[data-bt-guests]:global(.off) {
		display: none;
	}
	.step {
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid var(--line2);
	}
	.step button {
		width: 44px;
		height: 44px;
		border: 0;
		background: none;
		font: 300 24px/1 var(--latin);
	}
	.step output {
		font: 300 26px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		font-variant-numeric: tabular-nums lining-nums;
	}
	.send {
		position: relative;
		min-height: 52px;
		border: 0;
		border-radius: 0;
		background: var(--ink);
		color: var(--paper);
		font: 400 13px/1 var(--latin);
		letter-spacing: 0.36em;
		text-indent: 0.36em;
		overflow: hidden;
	}
	/* 提交中：文字淡出，一根细线来回走 */
	.send .lbl {
		transition: opacity 0.3s;
	}
	.ld {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 64px;
		height: 1px;
		margin-left: -32px;
		background: rgba(250, 249, 246, 0.25);
		opacity: 0;
		overflow: hidden;
	}
	.ld::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--paper);
		transform: translateX(-100%);
		animation: load 1.1s ease-in-out infinite;
	}
	.send:disabled {
		cursor: default;
	}
	.send:disabled .lbl {
		opacity: 0;
	}
	.send:disabled .ld {
		opacity: 1;
	}
	@keyframes load {
		to {
			transform: translateX(100%);
		}
	}
	.ok {
		display: none;
		margin-top: 44px;
		padding: 40px 24px;
		border: 1px solid var(--line);
		animation: rise 0.9s var(--ease) both;
	}
	.ok-h {
		font: italic 300 32px/1.2 var(--latin);
	}
	.ok [data-ok-text] {
		margin-top: 14px;
		font: 300 14px/1.9 var(--cn);
		letter-spacing: 0.08em;
		color: #444;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	/* 落款 */
	footer {
		padding: 120px 40px 70px;
		text-align: center;
	}
	:global(.ft-mono) .ring {
		stroke-width: 1.5;
	}
	:global(.ft-mono) {
		display: block;
		width: 112px;
		height: 112px;
		margin: 0 auto;
		overflow: visible;
	}
	.ft-n {
		margin-top: 26px;
		font: 300 22px/1.3 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.06em;
	}
	.ft-d {
		margin-top: 10px;
		font: 400 11px/1.6 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.3em;
		color: var(--mute);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: var(--soft);
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}
	footer :global(.credit) {
		margin-top: 40px;
		color: var(--soft);
	}

	@media (prefers-reduced-motion: reduce) {
		.rv,
		.half,
		.seam,
		.cv-in,
		:global(.shown) .hero-img {
			transition: none;
		}
		.cv-mono *,
		.cv-k,
		.cv-n,
		.cv-cn,
		.cv-d,
		.cv-btn,
		.cv-btn-cn,
		.frame,
		.hero-line::after,
		.ld::after {
			animation: none !important;
			stroke-dashoffset: 0 !important;
			fill-opacity: 1 !important;
		}
	}

	/* 电脑端：正文和开屏收成手机宽度一列（480px）居中 */
	@media (min-width: 560px) {
		.root {
			background: #ecebe7;
		}
		main {
			box-shadow: 0 0 40px rgba(26, 26, 26, 0.08);
		}
		#bt-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
