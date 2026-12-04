<!--
  繁花 · 暗夜里的一束玫瑰
  花图是 Redouté《玫瑰图谱》抠成的透明 webp，放在 COS assets/flowers/（decorUrl，见 AGENTS.md）。
  开屏（src/lib/scripts/bloom.js）：金线画出拱门 → 四角玫瑰从花茎处长出来 → 名字逐字浮现 → 花瓣飘落；
  轻触后四角的花向外散开、拱门放大淡出，正文显出来。正文每一节旁边都有一枝花，滚到时从边上长出来。
  字体：Pinyon Script（英文花体）+ Cormorant Garamond（数字）+ 思源宋体，都是 COS 上已托管的切片。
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
	import coverJs from '$lib/scripts/bloom.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 拱门画框两列，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const f = (name: string) => decorUrl(`flowers/${name}.webp`);

	/** 开屏四角的花：x/y 是花茎根部的位置（相对屏幕，%），r 是旋转角（花朝屏幕中间），w 是宽度（vw） */
	const corners = [
		{ img: 'rose-red', x: -4, y: -3, r: 142, w: 60, d: 0.5 },
		{ img: 'rose-white-rambler', x: 104, y: -2, r: -146, w: 50, d: 0.75 },
		{ img: 'rose-pink-cluster', x: -6, y: 111, r: 34, w: 52, d: 0.95 },
		{ img: 'rose-coral', x: 108, y: 113, r: -34, w: 62, d: 0.65 },
		{ img: 'rose-blush-spray', x: -9, y: 60, r: 78, w: 30, d: 1.15 }
	];

	/** 飘落的花瓣：固定的伪随机，服务端和浏览器渲染一致 */
	const petals = Array.from({ length: 14 }, (_, i) => {
		const r = (k: number) => ((Math.sin((i + 1) * 9.13 + k * 3.7) + 1) / 2) % 1;
		return {
			x: Math.round(r(1) * 100),
			s: 9 + Math.round(r(2) * 10),
			dur: (7 + r(3) * 6).toFixed(1),
			delay: (2.2 + r(4) * 7).toFixed(1),
			drift: Math.round(-30 + r(5) * 60),
			spin: Math.round(180 + r(6) * 360),
			tone: i % 3
		};
	});

	const nameChars = $derived([...data.groom, ' & ', ...data.bride].flatMap((c) => (c === ' & ' ? ['&'] : [c])));
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'春风十里，玫瑰正好。',
					'我们决定，把往后的每一个春天都交给彼此。',
					`${t.monthDayZh || '那一天'}，想请你来，一起见证这束花开到最盛的时候。`
				]
	);
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');

	const fontLinks = fontCssUrls(['pinyon-script', 'cormorant-garamond', 'noto-serif-sc']);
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
		<p class="en">{en}</p>
		<h2>{cn}</h2>
		<i aria-hidden="true"></i>
	</header>
{/snippet}

{#snippet sprig(img: string, cls: string)}
	<span class={['sprig', cls]} aria-hidden="true"><img src={f(img)} alt="" loading="lazy" decoding="async" /></span>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="bl-cv" data-cover role="button" tabindex="0" aria-label="轻触，拆开花束">
			<div class="cv-bg"></div>
			{#each corners as c (c.img)}
				<span class="fl" style="left:{c.x}%;top:{c.y}%;--r:{c.r}deg;--w:{c.w};--d:{c.d}s" aria-hidden="true">
					<span class="grow"><img src={f(c.img)} alt="" /></span>
				</span>
			{/each}
			<svg class="arch" viewBox="0 0 240 340" aria-hidden="true">
				<path pathLength="1" d="M8 334V120A112 112 0 0 1 232 120V334Z" />
				<path pathLength="1" class="in2" d="M16 326V122A104 104 0 0 1 224 122V326Z" />
			</svg>
			<div class="cv-txt">
				<p class="cv-en">Wedding Invitation</p>
				<p class="cv-names">
					{#each nameChars as c, i (i)}<span class={[c === '&' && 'amp']} style="--i:{i}">{c}</span>{/each}
				</p>
				<p class="cv-date">{t.dateDot}</p>
				<p class="cv-sub">{[t.weekZh, data.city || data.venue].filter(Boolean).join(' · ')}</p>
			</div>
			<p class="cv-tap"><span>轻触 · 拆开花束</span></p>
			<div class="petals" aria-hidden="true">
				{#each petals as p, i (i)}
					<i class="pt t{p.tone}" style="left:{p.x}%;--s:{p.s}px;--dur:{p.dur}s;--dl:{p.delay}s;--dx:{p.drift}vw;--sp:{p.spin}deg"></i>
				{/each}
			</div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 首屏：拱门照片 + 名字 -->
		<section class="hero">
			<div class="frame rs" style="--d:.1s">
				<div class="ph">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />
					{:else}
						<span class="ph-in" aria-hidden="true"><img src={f('rose-mauve')} alt="" /></span>
					{/if}
				</div>
				<span class="h-fl a rs" style="--d:.45s" aria-hidden="true"><img src={f('rose-pink-cabbage')} alt="" /></span>
				<span class="h-fl b rs" style="--d:.65s" aria-hidden="true"><img src={f('rose-crimson')} alt="" /></span>
			</div>
			<p class="h-en rs" style="--d:.5s">We're getting married</p>
			<h1 class="h-nm rs" style="--d:.65s">{data.groom}<span>&amp;</span>{data.bride}</h1>
			<p class="h-dt rs" style="--d:.8s">{t.dateYMD} {t.weekZh}</p>
		</section>

		<!-- 致辞 -->
		<section class="sec">
			{@render sprig('rose-white-rambler', 'r')}
			{@render head('Dear friend', '致亲爱的你')}
			<div class="letter rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
			</div>
			<p class="sign rv">{data.groom} &amp; {data.bride} 敬邀</p>
		</section>

		<!-- 吉日 -->
		<section class="sec">
			{@render sprig('rose-coral-pair', 'l')}
			{@render head('Save the date', '吉日')}
			<p class="big rv">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}</p>
			<p class="yr rv">{t.Y || ''} · {t.weekZh}{data.lunar ? ` · ${data.lunar}` : ''}</p>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<div class="cells" data-cd-cells>
					<p><b data-cd="d">--</b><small>天</small></p>
					<p><b data-cd="h">--</b><small>时</small></p>
					<p><b data-cd="m">--</b><small>分</small></p>
					<p><b data-cd="s">--</b><small>秒</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="就是今天，花开正好" data-after="花已盛开，谢谢你来过"></p>
			</div>
			{#if data.schedule.length}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li><time>{s.time}</time><span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span></li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 相册 -->
		{#if gallery.length}
			<section class="sec">
				{@render sprig('rose-pink-moss', 'r')}
				{@render head('Moments', '我们')}
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="g rv" style="--k:{i % 2}" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="g-im">
									{#if p.url}
										<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />
									{/if}
								</div>
								{#if cap}<figcaption>{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
					{#if album.hint && gallery.some((p) => p.url)}<p class="hint">轻触照片，查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="我们"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--gold);--al-card:#221c16;--al-card-ink:var(--ink);--al-card-accent:var(--gold);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 地点 -->
		<section class="sec">
			{@render sprig('rose-yellow', 'l')}
			{@render head('The venue', '婚礼地点')}
			<p class="vn rv">{data.venue}</p>
			<p class="va rv">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
			{#if timeLine}<p class="va rv">{timeLine}</p>{/if}
			<div class="acts rv">
				<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
				<a class="btn gold" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
			</div>
		</section>

		<!-- 回执 -->
		{#if data.rsvp}
			<section class="sec">
				{@render sprig('rose-red', 'r')}
				{@render head('R.S.V.P.', '回复我们')}
				<form
					class="rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="bl-ok"
					data-ok-yes="{'{name}'}，收到啦。{t.monthDayZh}，花开时见"
					data-ok-no="{'{name}'}，谢谢你，心意我们收到了"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="bl-n">你的名字</label><input id="bl-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="bl-c">出席人数</label>
						<select id="bl-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="bl-w">想对我们说</label><textarea id="bl-w" name="message" rows="3" maxlength="500"></textarea></div>
					<button class="btn gold send" type="submit">送出回复</button>
				</form>
				<p id="bl-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<span class="bouquet rv" aria-hidden="true"><img src={f('rose-pink-full')} alt="" loading="lazy" decoding="async" /></span>
			<p class="see rv">See you in bloom</p>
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
		--ground: #16120e;
		--ink: #f1e8da;
		--mute: #a89b87;
		--line: rgba(200, 164, 106, 0.35);
		--gold: #c8a46a;
		--rose: #e6a5a2;
		--script: 'Pinyon Script', 'Snell Roundhand', cursive;
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--ground);
		color: var(--ink);
		font: 400 15px/2 var(--cn);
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
		background: radial-gradient(120% 60% at 50% 0%, #2a2018 0%, transparent 70%);
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	img {
		display: block;
	}

	/* ---------- 开屏 ---------- */
	#bl-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		transition: opacity 0.9s ease 0.7s;
	}
	#bl-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.cv-bg {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(70% 45% at 50% 48%, #3a2a1f 0%, rgba(22, 18, 14, 0) 70%),
			var(--ground);
	}
	/* 一枝花：外层定位到花茎根部并转向屏幕中间；.grow 负责「长出来」；img 负责微风摇摆 */
	.fl {
		position: absolute;
		/* 按屏幕宽和高里更紧的那个算：矮屏（电脑、小屏手机）上花小一点，不压住中间的字 */
		width: calc(var(--w) * min(1vw, 0.46vh, 4.8px));
		transform: translate(-50%, -100%) rotate(var(--r));
		transform-origin: 50% 100%;
		transition:
			transform 1.3s cubic-bezier(0.5, 0, 0.2, 1),
			opacity 1s ease 0.2s;
	}
	.grow {
		display: block;
		transform-origin: 50% 100%;
		transform: scale(0.2) rotate(-22deg);
		opacity: 0;
	}
	#bl-cv:global(.play) .grow {
		animation: grow 2.2s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d) both;
	}
	@keyframes grow {
		0% {
			transform: scale(0.2) rotate(-22deg);
			opacity: 0;
		}
		35% {
			opacity: 1;
		}
		100% {
			transform: none;
			opacity: 1;
		}
	}
	.fl img {
		width: 100%;
		height: auto;
		transform-origin: 50% 100%;
		filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.45));
	}
	#bl-cv:global(.play) .fl img {
		animation: sway 5.5s ease-in-out calc(var(--d) + 2.2s) infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-2.5deg);
		}
		to {
			transform: rotate(2.5deg);
		}
	}
	#bl-cv:global(.open) .fl {
		transform: translate(-50%, -100%) rotate(var(--r)) translateY(38%) scale(1.45);
		opacity: 0;
	}

	/* 金线拱门：描边一笔画出来 */
	.arch {
		position: absolute;
		left: 50%;
		top: 50%;
		width: min(66vw, 290px);
		transform: translate(-50%, -52%);
		overflow: visible;
		transition:
			transform 1.2s cubic-bezier(0.5, 0, 0.2, 1),
			opacity 0.8s ease;
	}
	.arch path {
		fill: none;
		stroke: var(--gold);
		stroke-width: 1.2;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}
	.arch .in2 {
		stroke-width: 0.6;
		opacity: 0.6;
	}
	#bl-cv:global(.play) .arch path {
		animation: draw 2.4s cubic-bezier(0.6, 0, 0.3, 1) 0.2s forwards;
	}
	#bl-cv:global(.play) .arch .in2 {
		animation-delay: 0.6s;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	#bl-cv:global(.open) .arch {
		transform: translate(-50%, -52%) scale(1.6);
		opacity: 0;
	}

	.cv-txt {
		position: absolute;
		left: 50%;
		top: 50%;
		width: min(58vw, 250px);
		transform: translate(-50%, -42%);
		text-align: center;
		transition:
			transform 1s ease,
			opacity 0.7s ease;
	}
	#bl-cv:global(.open) .cv-txt {
		transform: translate(-50%, -52%);
		opacity: 0;
	}
	.cv-en {
		font: 400 min(8.4vw, 36px) / 1.2 var(--script);
		color: var(--gold);
		opacity: 0;
	}
	#bl-cv:global(.play) .cv-en {
		animation: fade 1.4s ease 1.3s forwards;
	}
	.cv-names {
		margin-top: 18px;
		font: 600 min(8.2vw, 36px) / 1.3 var(--cn);
		letter-spacing: 0.06em;
		color: var(--ink);
	}
	.cv-names span {
		display: inline-block;
		opacity: 0;
		transform: translateY(12px);
	}
	.cv-names .amp {
		display: block;
		margin: 0;
		font: italic 500 min(8vw, 34px) / 1.1 var(--latin);
		color: var(--gold);
	}
	#bl-cv:global(.play) .cv-names span {
		animation: rise 0.9s ease calc(1.6s + var(--i) * 0.14s) forwards;
	}
	.cv-date {
		margin-top: 18px;
		font: 500 min(5.2vw, 22px) / 1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.22em;
		padding-left: 0.22em;
		color: var(--ink);
		opacity: 0;
	}
	.cv-sub {
		margin-top: 10px;
		font: 400 12px/1.6 var(--sans);
		letter-spacing: 0.24em;
		padding-left: 0.24em;
		color: var(--mute);
		opacity: 0;
	}
	#bl-cv:global(.play) .cv-date {
		animation: fade 1.2s ease 2.7s forwards;
	}
	#bl-cv:global(.play) .cv-sub {
		animation: fade 1.2s ease 2.9s forwards;
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(34px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		opacity: 0;
	}
	.cv-tap span {
		display: inline-block;
		padding: 9px 22px;
		border: 1px solid var(--line);
		border-radius: 99px;
		background: rgba(22, 18, 14, 0.55);
		font: 400 13px/1.4 var(--sans);
		letter-spacing: 0.3em;
		padding-right: calc(22px - 0.3em);
		color: var(--ink);
	}
	#bl-cv:global(.play) .cv-tap {
		animation:
			fade 1s ease 3.4s forwards,
			breathe 2.4s ease-in-out 4.4s infinite;
	}
	#bl-cv:global(.open) .cv-tap {
		animation: none;
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes fade {
		to {
			opacity: 1;
		}
	}
	@keyframes rise {
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes breathe {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.45;
		}
	}

	/* 花瓣 */
	.petals {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.pt {
		position: absolute;
		top: -6%;
		width: var(--s);
		height: calc(var(--s) * 0.8);
		border-radius: 80% 10% 80% 20%;
		opacity: 0;
		background: radial-gradient(circle at 30% 30%, #f8d3cf, #d9878a 75%);
	}
	.pt.t1 {
		background: radial-gradient(circle at 30% 30%, #fff1ea, #e7b8ae 75%);
	}
	.pt.t2 {
		background: radial-gradient(circle at 30% 30%, #f0a2a0, #b9505a 80%);
	}
	#bl-cv:global(.play) .pt {
		animation: fall var(--dur) linear var(--dl) infinite;
	}
	@keyframes fall {
		0% {
			opacity: 0;
			transform: translate3d(0, 0, 0) rotate(0);
		}
		10% {
			opacity: 0.9;
		}
		85% {
			opacity: 0.8;
		}
		100% {
			opacity: 0;
			transform: translate3d(var(--dx), 112vh, 0) rotate(var(--sp));
		}
	}

	/* ---------- 进场 ---------- */
	.rs {
		animation: up 1.1s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes up {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
		to {
			opacity: 1;
			transform: none;
		}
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

	/* ---------- 首屏 ---------- */
	.hero {
		padding: 64px 0 40px;
		text-align: center;
	}
	.frame {
		position: relative;
		width: 64%;
		margin: 0 auto;
	}
	.ph {
		position: relative;
		aspect-ratio: 3 / 4.1;
		border-radius: 999px 999px 0 0;
		overflow: hidden;
		background: linear-gradient(170deg, #4a3829, #2a1f17);
		box-shadow:
			0 0 0 1px var(--line),
			0 0 0 7px var(--ground),
			0 0 0 8px var(--line);
	}
	.ph img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.ph-in {
		position: absolute;
		inset: 8% 10% 0;
		opacity: 0.5;
	}
	.ph-in img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		object-position: 50% 100%;
	}
	.h-fl {
		position: absolute;
		pointer-events: none;
	}
	.h-fl img {
		width: 100%;
		filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.5));
	}
	.h-fl.a {
		width: 62%;
		left: -40%;
		bottom: -16%;
		transform: rotate(38deg);
	}
	.h-fl.b {
		width: 48%;
		right: -30%;
		top: 4%;
		transform: rotate(-150deg);
	}
	.h-en {
		margin-top: 44px;
		font: 400 30px/1.2 var(--script);
		color: var(--gold);
	}
	.h-nm {
		margin-top: 10px;
		font: 600 30px/1.4 var(--cn);
		letter-spacing: 0.1em;
	}
	.h-nm span {
		margin: 0 0.4em;
		font: italic 500 30px/1 var(--latin);
		color: var(--gold);
		letter-spacing: 0;
	}
	.h-dt {
		margin-top: 8px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.2em;
		color: var(--mute);
	}

	/* ---------- 节 ---------- */
	.sec {
		position: relative;
		padding: 76px 40px 20px;
		text-align: center;
	}
	.hd .en {
		font: 400 30px/1.1 var(--script);
		color: var(--gold);
	}
	.hd h2 {
		margin-top: 6px;
		font: 600 19px/1.5 var(--cn);
		letter-spacing: 0.3em;
		padding-left: 0.3em;
	}
	.hd i {
		display: block;
		width: 44px;
		height: 1px;
		margin: 18px auto 30px;
		background: var(--gold);
		opacity: 0.6;
	}
	/* 节旁的一枝花：从屏幕边上探进来 */
	.sprig {
		position: absolute;
		top: 100px;
		width: 24%;
		pointer-events: none;
		opacity: 0;
		transform-origin: 50% 100%;
		transition:
			transform 1.8s cubic-bezier(0.2, 0.7, 0.2, 1),
			opacity 1.2s ease;
	}
	.sprig img {
		width: 100%;
		filter: drop-shadow(0 8px 14px rgba(0, 0, 0, 0.45));
	}
	.sprig.r {
		left: 103%;
		transform: translate(-50%, -100%) rotate(-62deg) scale(0.3);
	}
	.sprig.l {
		left: -3%;
		transform: translate(-50%, -100%) rotate(62deg) scale(0.3);
	}
	.sec:has(:global(.in)) .sprig,
	.preview .sprig {
		opacity: 1;
	}
	.sec:has(:global(.in)) .sprig.r,
	.preview .sprig.r {
		transform: translate(-50%, -100%) rotate(-80deg);
	}
	.sec:has(:global(.in)) .sprig.l,
	.preview .sprig.l {
		transform: translate(-50%, -100%) rotate(80deg);
	}

	.letter p + p {
		margin-top: 0.9em;
	}
	.letter {
		font-size: 15px;
		line-height: 2.1;
	}
	.sign {
		margin-top: 26px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.2em;
		color: var(--mute);
	}

	.big {
		font: 500 88px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.02em;
	}
	.yr {
		margin-top: 10px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.18em;
		color: var(--mute);
	}
	.cd {
		margin: 32px auto 0;
		max-width: 300px;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		border-top: 1px solid var(--line);
		border-bottom: 1px solid var(--line);
	}
	.cells p {
		padding: 14px 0 10px;
	}
	.cells p + p {
		border-left: 1px solid var(--line);
	}
	.cells b {
		display: block;
		font: 500 30px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--gold);
	}
	.cells small {
		display: block;
		margin-top: 6px;
		font: 400 11px/1 var(--sans);
		letter-spacing: 0.2em;
		color: var(--mute);
	}
	.cdt {
		font: 400 20px/1.6 var(--cn);
		color: var(--gold);
	}
	.cdt:empty {
		display: none;
	}
	.flow {
		list-style: none;
		margin: 44px auto 0;
		padding: 0;
		max-width: 280px;
		text-align: left;
	}
	.flow li {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 22px;
		padding: 13px 0;
		border-bottom: 1px solid rgba(200, 164, 106, 0.16);
	}
	.flow time {
		font: 500 20px/1.4 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--gold);
	}
	.flow span {
		font-size: 15px;
		line-height: 1.9;
	}
	.flow small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	/* 相册：拱门画框两列，右列错开半格 */
	.gal {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 18px 14px;
		margin: 0 -14px;
	}
	.g {
		margin: 0;
		cursor: zoom-in;
	}
	.g:nth-child(even) {
		margin-top: 40px;
	}
	.g-im {
		aspect-ratio: 3 / 4;
		border-radius: 999px 999px 4px 4px;
		overflow: hidden;
		background: linear-gradient(170deg, #3f3024, #241b14);
		box-shadow: 0 0 0 1px var(--line);
	}
	.g-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.g figcaption {
		margin-top: 8px;
		font: 400 12px/1.6 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
	}
	.hint {
		margin-top: 22px;
		font: 400 12px/1.6 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}

	.vn {
		font: 600 24px/1.5 var(--cn);
		letter-spacing: 0.08em;
	}
	.va {
		margin-top: 6px;
		font: 400 14px/1.8 var(--sans);
		color: var(--mute);
	}
	.acts {
		display: flex;
		justify-content: center;
		gap: 12px;
		margin-top: 28px;
	}
	.btn {
		display: inline-grid;
		place-items: center;
		min-width: 120px;
		min-height: 46px;
		padding: 0 20px;
		border-radius: 99px;
		font: 500 14px/1 var(--sans);
		letter-spacing: 0.16em;
		text-decoration: none;
	}
	.btn.line {
		border: 1px solid var(--line);
		background: transparent;
		color: var(--ink);
	}
	.btn.gold {
		border: 0;
		background: var(--gold);
		color: #1d160f;
	}

	form {
		display: grid;
		gap: 20px;
		max-width: 300px;
		margin: 0 auto;
		text-align: left;
	}
	.f label {
		display: block;
		font: 400 12px/1.4 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 10px 0;
		border: 0;
		border-bottom: 1px solid var(--line);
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
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23c8a46a' stroke-width='1'/%3E%3C/svg%3E") right 2px center / 10px 6px no-repeat;
	}
	.f select option {
		color: #16120e;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--gold);
	}
	.send {
		width: 100%;
		margin-top: 6px;
		min-height: 50px;
	}
	.ok {
		display: none;
		font: 400 19px/1.8 var(--cn);
		color: var(--gold);
	}

	footer {
		padding: 70px 30px 72px;
		text-align: center;
	}
	.bouquet {
		display: block;
		width: 64%;
		margin: 0 auto -10px;
	}
	.bouquet img {
		width: 100%;
		filter: drop-shadow(0 12px 20px rgba(0, 0, 0, 0.5));
	}
	.see {
		margin-top: 18px;
		font: 400 38px/1.2 var(--script);
		color: var(--gold);
	}
	.ft {
		margin-top: 14px;
		font: 600 17px/1.6 var(--cn);
		letter-spacing: 0.16em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
	}
	footer :global(.credit) {
		color: var(--mute);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: var(--mute);
		opacity: 0.7;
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
		border: 1px solid var(--line);
		background: rgba(22, 18, 14, 0.7);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 20px;
		height: 20px;
		fill: var(--gold);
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
		#bl-cv:global(.play) .grow,
		#bl-cv:global(.play) .cv-names span {
			animation-duration: 0.01s;
			animation-delay: 0s;
		}
		#bl-cv:global(.play) .fl img,
		#bl-cv:global(.play) .pt,
		.rs {
			animation: none;
		}
		.rv,
		.sprig {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #0e0b09;
		}
		main {
			background-color: var(--ground);
			box-shadow: 0 0 60px rgba(0, 0, 0, 0.6);
		}
		#bl-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.cv-en {
			font-size: 36px;
		}
		.cv-names {
			font-size: 36px;
		}
	}
</style>
