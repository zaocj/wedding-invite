<!--
  地中海柠檬 · 白墙、钴蓝百叶窗、柠檬和手绘瓷砖
  柠檬图是 Köhler《药用植物图谱》（1887，公有领域）抠成的透明 webp，放在 COS assets/flowers/（decorUrl，见 docs/DECOR.md）。
  开屏（src/lib/scripts/lemon.js）：蓝色百叶窗推开、窗外是海 → 阳光斜照进来 → 柠檬枝从上面垂下晃两下 → 瓷砖名牌弹出来；
  轻触后镜头穿过窗口推进去，露出正文。
  字体：Cormorant Garamond（英文斜体、数字）+ Caveat（明信片手写）+ 思源宋体，都是 COS 上已托管的切片。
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
	import coverJs from '$lib/scripts/lemon.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 瓷砖白边方图两列，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	const f = (name: string) => decorUrl(`flowers/${name}.webp`);

	/** 马略卡瓷砖：白底钴蓝四瓣花，中间一点柠檬黄 */
	const tileSvg = `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><rect width='48' height='48' fill='#fbf8f1'/><g fill='#1d4ea6'><path d='M24 5c5.5 7 5.5 12 0 19c-5.5-7-5.5-12 0-19zM24 43c5.5-7 5.5-12 0-19c-5.5 7-5.5 12 0 19zM5 24c7-5.5 12-5.5 19 0c-7 5.5-12 5.5-19 0zM43 24c-7-5.5-12-5.5-19 0c7 5.5 12 5.5 19 0z'/><path d='M0 0h9a9 9 0 0 1-9 9zM48 0v9a9 9 0 0 1-9-9zM0 48v-9a9 9 0 0 1 9 9zM48 48h-9a9 9 0 0 1 9-9z'/></g><circle cx='24' cy='24' r='3.2' fill='#f2c522'/></svg>`;
	const tile = `url("data:image/svg+xml,${encodeURIComponent(tileSvg)}")`;

	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'夏天快到了，柠檬树结满了果子。',
					'我们想在阳光最好的时候，牵着手，走向往后的每一天。',
					`${t.monthDayZh || '那一天'}，留一个下午给我们吧，一起晒太阳、喝柠檬水，见证我们结婚。`
				]
	);
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');
	/** 窗外闪光的海面：固定位置 */
	const sparks = Array.from({ length: 9 }, (_, i) => ({ x: 8 + ((i * 37) % 84), y: 10 + ((i * 53) % 70), d: ((i * 0.37) % 2.4).toFixed(2) }));

	const fontLinks = fontCssUrls(['cormorant-garamond', 'caveat', 'noto-serif-sc']);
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
		<i class="hd-tile" aria-hidden="true"></i>
		<h2>{cn}</h2>
		<p>{en}</p>
	</header>
{/snippet}

<div class={['root', preview && 'preview shown']} style="--tile:{tile}" data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="lm-cv" data-cover role="button" tabindex="0" aria-label="轻触，推开夏天">
			<div class="wall">
				<div class="beam" aria-hidden="true"></div>
				<div class="win">
					<div class="view" aria-hidden="true">
						<i class="isle"></i>
						<div class="sea">
							{#each sparks as s, i (i)}<b style="left:{s.x}%;top:{s.y}%;--d:{s.d}s"></b>{/each}
						</div>
						<i class="boat"></i>
					</div>
					<div class="sh l" aria-hidden="true"></div>
					<div class="sh r" aria-hidden="true"></div>
					<i class="sill" aria-hidden="true"></i>
				</div>
				<span class="br a" aria-hidden="true"><img src={f('lemon-branch')} alt="" /></span>
				<span class="br b" aria-hidden="true"><img src={f('lemon-branch')} alt="" /></span>
				<span class="lf" aria-hidden="true"><img src={f('lemon-fruit')} alt="" /></span>
				<div class="plaque">
					<div class="pl-in">
						<p class="pl-en">Just married in summer</p>
						<p class="pl-nm">{data.groom}<span>&amp;</span>{data.bride}</p>
						<p class="pl-dt">{t.dateDot}</p>
					</div>
				</div>
				<span class="lh" aria-hidden="true"><img src={f('lemon-half')} alt="" /></span>
				<span class="lf2" aria-hidden="true"><img src={f('lemon-fruit')} alt="" /></span>
				<p class="cv-tap"><span>轻触 · 推开夏天</span></p>
			</div>
			<div class="glow" aria-hidden="true"></div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 首屏 -->
		<section class="hero">
			<span class="h-br" aria-hidden="true"><img src={f('lemon-branch')} alt="" /></span>
			<p class="h-en rs" style="--d:.15s">Save the date</p>
			<h1 class="h-nm rs" style="--d:.3s">{data.groom}<span>&amp;</span>{data.bride}</h1>
			<div class="h-pic rs" style="--d:.45s">
				<div class="h-im">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />
					{:else}
						<div class="h-ph" aria-hidden="true"><img src={f('lemon-fruit')} alt="" /></div>
					{/if}
				</div>
			</div>
			<p class="h-dt rs" style="--d:.6s">{t.dateYMD} · {t.weekZh}{data.city ? ` · ${data.city}` : ''}</p>
		</section>

		<!-- 明信片 -->
		<section class="sec">
			{@render head('A postcard for you', '写给你')}
			<div class="card rv">
				<i class="stamp" aria-hidden="true"><img src={f('lemon-half')} alt="" loading="lazy" /></i>
				<p class="card-hi">Dear friend,</p>
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<p class="card-sig">{data.groom} &amp; {data.bride}</p>
			</div>
		</section>

		<!-- 日子 -->
		<section class="sec">
			{@render head('The sunny day', '好日子')}
			<div class="day rv">
				<p class="big">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}</p>
				<p class="wk">{t.Y || ''} · {t.weekZh}{data.lunar ? ` · ${data.lunar}` : ''}</p>
			</div>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<div class="tiles" data-cd-cells>
					<p><b data-cd="d">--</b><small>天</small></p>
					<p><b data-cd="h">--</b><small>时</small></p>
					<p><b data-cd="m">--</b><small>分</small></p>
					<p><b data-cd="s">--</b><small>秒</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="就是今天，阳光正好" data-after="夏天收到了，谢谢你来"></p>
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
				{@render head('Summer moments', '我们的夏天')}
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="g rv" style="--r:{i % 2 ? 1.2 : -1.2}deg" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="g-im">
									{#if p.url}<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />{/if}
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
						label="我们的夏天"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--blue);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--blue);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 地点 -->
		<section class="sec">
			{@render head('Where', '在这里见')}
			<div class="place rv">
				<p class="vn">{data.venue}</p>
				<p class="va">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
				{#if timeLine}<p class="va">{timeLine}</p>{/if}
				<div class="acts">
					<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn blue" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航过去</a>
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
					data-ok="lm-ok"
					data-ok-yes="{'{name}'}，收到！{t.monthDayZh}，阳光下见"
					data-ok-no="{'{name}'}，谢谢你，心意收到啦"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="lm-n">你的名字</label><input id="lm-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="lm-c">出席人数</label>
						<select id="lm-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="lm-w">想对我们说</label><textarea id="lm-w" name="message" rows="3" maxlength="500"></textarea></div>
					<button class="btn blue send" type="submit">寄出回执</button>
				</form>
				<p id="lm-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<span class="f-br" aria-hidden="true"><img src={f('lemon-branch')} alt="" loading="lazy" /></span>
			<p class="see rv">See you in the sun</p>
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
		--wall: #fbf8f1;
		--ink: #1b2a44;
		--mute: #6b7486;
		--blue: #1d4ea6;
		--blue-d: #163d86;
		--sea: #2a7ed0;
		--lemon: #f2c522;
		--line: rgba(29, 78, 166, 0.2);
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--hand: 'Caveat', 'Bradley Hand', cursive;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		--u: min(1vw, 0.47vh, 4.8px);
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--wall);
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

	/* ---------- 开屏 ---------- */
	#lm-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		background: var(--wall);
		transition: opacity 0.6s ease 0.8s;
	}
	#lm-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.wall {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(60% 40% at 20% 15%, rgba(255, 244, 214, 0.9), transparent 70%),
			radial-gradient(80% 50% at 90% 90%, rgba(236, 228, 210, 0.7), transparent 70%),
			var(--wall);
		transform-origin: 50% 33%;
		transition: transform 1.3s cubic-bezier(0.6, 0, 0.3, 1);
	}
	#lm-cv:global(.open) .wall {
		transform: scale(3.2);
	}
	.glow {
		position: absolute;
		inset: 0;
		background: #fffdf5;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.6s ease 0.45s;
	}
	#lm-cv:global(.open) .glow {
		opacity: 1;
	}

	/* 窗：拱顶，窗外是海 */
	.win {
		--ww: calc(var(--u) * 66);
		position: absolute;
		left: 50%;
		top: calc(8vh + env(safe-area-inset-top, 0px));
		width: var(--ww);
		height: calc(var(--ww) * 1.42);
		transform: translateX(-50%);
		perspective: 900px;
	}
	.view {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-radius: calc(var(--ww) / 2) calc(var(--ww) / 2) 0 0;
		background: linear-gradient(180deg, #a9dbf5 0%, #d9f0fa 52%, #f3fafc 58%);
		box-shadow:
			0 0 0 calc(var(--u) * 2.4) #fff,
			0 0 0 calc(var(--u) * 2.4 + 2px) var(--blue),
			inset 0 10px 24px rgba(20, 60, 120, 0.18);
	}
	.isle {
		position: absolute;
		left: -10%;
		right: 35%;
		top: 51%;
		height: 9%;
		border-radius: 50% 60% 0 0 / 100% 100% 0 0;
		background: #8fb4c9;
	}
	.sea {
		position: absolute;
		left: 0;
		right: 0;
		top: 58%;
		bottom: 0;
		background: linear-gradient(180deg, #3d8fd8 0%, #1f63b5 70%, #18509a 100%);
	}
	.sea b {
		position: absolute;
		width: 14px;
		height: 2px;
		border-radius: 2px;
		background: #fff;
		opacity: 0;
		animation: spark 2.4s ease-in-out var(--d) infinite;
	}
	@keyframes spark {
		50% {
			opacity: 0.85;
		}
	}
	.boat {
		position: absolute;
		left: 12%;
		top: 47%;
		width: 9%;
		aspect-ratio: 0.8;
		background: linear-gradient(90deg, #fff 0 48%, transparent 48% 52%, #eef4f8 52%);
		clip-path: polygon(50% 0, 50% 80%, 100% 80%, 85% 100%, 15% 100%, 0 80%, 50% 80%, 6% 76%);
		animation: sail 24s linear infinite;
	}
	@keyframes sail {
		to {
			transform: translateX(calc(var(--ww) * 0.8));
		}
	}
	/* 百叶窗：两扇，向外推开 */
	.sh {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		background:
			linear-gradient(90deg, var(--blue-d) 0 6%, transparent 6% 94%, var(--blue-d) 94%),
			repeating-linear-gradient(180deg, #2459b6 0 8px, #173f8a 8px 10px, #3769c4 10px 11px);
		box-shadow: inset 0 0 0 2px var(--blue-d);
	}
	.sh.l {
		left: 0;
		border-top-left-radius: calc(var(--ww) / 2) calc(var(--ww) / 2);
		transform-origin: 0 50%;
	}
	.sh.r {
		right: 0;
		border-top-right-radius: calc(var(--ww) / 2) calc(var(--ww) / 2);
		transform-origin: 100% 50%;
	}
	#lm-cv:global(.play) .sh.l {
		animation: shut-l 1.5s cubic-bezier(0.3, 0, 0.2, 1) 0.6s forwards;
	}
	#lm-cv:global(.play) .sh.r {
		animation: shut-r 1.5s cubic-bezier(0.3, 0, 0.2, 1) 0.75s forwards;
	}
	@keyframes shut-l {
		0% {
			transform: rotateY(0);
		}
		70% {
			transform: rotateY(-172deg);
		}
		100% {
			transform: rotateY(-160deg);
		}
	}
	@keyframes shut-r {
		0% {
			transform: rotateY(0);
		}
		70% {
			transform: rotateY(172deg);
		}
		100% {
			transform: rotateY(160deg);
		}
	}
	.sill {
		position: absolute;
		left: -8%;
		right: -8%;
		bottom: calc(var(--u) * -4);
		height: calc(var(--u) * 4);
		background: #fff;
		border-bottom: 3px solid var(--blue);
		box-shadow: 0 8px 14px rgba(27, 42, 68, 0.12);
	}
	/* 阳光：从窗口斜照到墙上 */
	.beam {
		position: absolute;
		left: 10%;
		right: -30%;
		top: calc(30vh + env(safe-area-inset-top, 0px));
		height: 75vh;
		background: linear-gradient(170deg, rgba(255, 226, 140, 0.5), rgba(255, 236, 180, 0) 70%);
		clip-path: polygon(14% 0, 66% 0, 100% 100%, 24% 100%);
		opacity: 0;
	}
	#lm-cv:global(.play) .beam {
		animation: fade 1.6s ease 1.3s forwards;
	}

	/* 柠檬枝：从上面垂下来，晃两下停住 */
	.br {
		position: absolute;
		top: 0;
		width: calc(var(--u) * 54);
		transform-origin: 50% 0;
		opacity: 0;
	}
	.br img {
		width: 100%;
		transform: rotate(180deg);
		filter: drop-shadow(0 10px 12px rgba(27, 42, 68, 0.18));
	}
	.br.a {
		left: calc(var(--u) * -14);
		--r0: 18deg;
	}
	.br.b {
		right: calc(var(--u) * -16);
		--r0: -14deg;
		width: calc(var(--u) * 46);
	}
	#lm-cv:global(.play) .br {
		animation: hang 2.2s cubic-bezier(0.3, 0.6, 0.3, 1) forwards;
	}
	#lm-cv:global(.play) .br.a {
		animation-delay: 1.5s;
	}
	#lm-cv:global(.play) .br.b {
		animation-delay: 1.75s;
	}
	@keyframes hang {
		0% {
			opacity: 1;
			transform: translateY(-105%) rotate(var(--r0));
		}
		45% {
			transform: translateY(-14%) rotate(calc(var(--r0) * -0.5));
		}
		70% {
			transform: translateY(-14%) rotate(calc(var(--r0) * 0.25));
		}
		100% {
			opacity: 1;
			transform: translateY(-14%) rotate(0);
		}
	}
	.lf {
		position: absolute;
		right: calc(var(--u) * 6);
		top: calc(var(--u) * 26);
		width: calc(var(--u) * 15);
		transform-origin: 50% 0;
		opacity: 0;
	}
	.lf img {
		width: 100%;
		filter: drop-shadow(0 8px 10px rgba(27, 42, 68, 0.2));
	}
	#lm-cv:global(.play) .lf {
		animation:
			drop 0.9s cubic-bezier(0.3, 1.5, 0.5, 1) 2.3s forwards,
			swing 3.6s ease-in-out 3.2s infinite alternate;
	}
	@keyframes drop {
		from {
			opacity: 1;
			transform: translateY(-60vh);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes swing {
		from {
			opacity: 1;
			transform: rotate(-5deg);
		}
		to {
			opacity: 1;
			transform: rotate(5deg);
		}
	}

	/* 瓷砖名牌 */
	.plaque {
		position: absolute;
		left: 50%;
		top: calc(8vh + var(--u) * 66 * 1.42 - var(--u) * 10 + env(safe-area-inset-top, 0px));
		width: calc(var(--u) * 78);
		padding: calc(var(--u) * 4.2);
		background: var(--tile) 0 0 / calc(var(--u) * 8.4) calc(var(--u) * 8.4);
		box-shadow:
			0 18px 30px rgba(27, 42, 68, 0.22),
			0 0 0 1px rgba(29, 78, 166, 0.35);
		transform: translateX(-50%) scale(0.5) rotate(-8deg);
		opacity: 0;
	}
	#lm-cv:global(.play) .plaque {
		animation: pop 0.9s cubic-bezier(0.3, 1.6, 0.5, 1) 2.6s forwards;
	}
	@keyframes pop {
		to {
			opacity: 1;
			transform: translateX(-50%) scale(1) rotate(-2deg);
		}
	}
	.pl-in {
		padding: calc(var(--u) * 4) calc(var(--u) * 3);
		background: var(--wall);
		text-align: center;
		box-shadow: inset 0 0 0 1.5px var(--blue);
	}
	.pl-en {
		font: 600 calc(var(--u) * 6) / 1 var(--hand);
		color: var(--blue);
	}
	.pl-nm {
		margin-top: calc(var(--u) * 2.4);
		font: 700 calc(var(--u) * 7.4) / 1.2 var(--cn);
		letter-spacing: 0.06em;
		color: var(--ink);
	}
	.pl-nm span {
		margin: 0 0.3em;
		font: italic 500 1em/1 var(--latin);
		color: var(--blue);
	}
	.pl-dt {
		margin-top: calc(var(--u) * 2);
		font: 500 calc(var(--u) * 4.6) / 1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.24em;
		padding-left: 0.24em;
		color: var(--blue);
	}
	.lh {
		position: absolute;
		left: calc(var(--u) * -6);
		bottom: calc(var(--u) * 14 + env(safe-area-inset-bottom, 0px));
		width: calc(var(--u) * 30);
		opacity: 0;
		transform: translateX(-60%) rotate(-40deg);
	}
	.lh img {
		width: 100%;
		filter: drop-shadow(0 10px 12px rgba(27, 42, 68, 0.2));
	}
	#lm-cv:global(.play) .lh {
		animation: roll 1.1s cubic-bezier(0.2, 0.8, 0.3, 1) 3.1s forwards;
	}
	@keyframes roll {
		to {
			opacity: 1;
			transform: rotate(12deg);
		}
	}
	.lf2 {
		position: absolute;
		right: calc(var(--u) * 2);
		bottom: calc(var(--u) * 24 + env(safe-area-inset-bottom, 0px));
		width: calc(var(--u) * 15);
		opacity: 0;
		transform: translateX(80vw) rotate(260deg);
	}
	.lf2 img {
		width: 100%;
		filter: drop-shadow(0 10px 10px rgba(27, 42, 68, 0.2));
	}
	#lm-cv:global(.play) .lf2 {
		animation: roll2 1.2s cubic-bezier(0.2, 0.8, 0.3, 1) 3.3s forwards;
	}
	@keyframes roll2 {
		to {
			opacity: 1;
			transform: rotate(-62deg);
		}
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(28px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		opacity: 0;
	}
	.cv-tap span {
		display: inline-block;
		padding: 11px 24px;
		border-radius: 99px;
		background: var(--blue);
		color: #fff;
		font: 600 13px/1.3 var(--sans);
		letter-spacing: 0.24em;
		box-shadow: 0 8px 18px rgba(29, 78, 166, 0.3);
	}
	#lm-cv:global(.play) .cv-tap {
		animation:
			fade 0.8s ease 3.6s forwards,
			bob 2.2s ease-in-out 4.4s infinite;
	}
	#lm-cv:global(.open) .cv-tap {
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
		padding: 64px 28px 30px;
		text-align: center;
	}
	.h-br {
		position: absolute;
		right: -18%;
		top: -6%;
		width: 52%;
		pointer-events: none;
	}
	.h-br img {
		width: 100%;
		transform: rotate(200deg);
		filter: drop-shadow(0 8px 10px rgba(27, 42, 68, 0.15));
	}
	.h-en {
		font: italic 500 22px/1.2 var(--latin);
		color: var(--blue);
	}
	.h-nm {
		margin-top: 8px;
		font: 700 34px/1.3 var(--cn);
		letter-spacing: 0.06em;
	}
	.h-nm span {
		margin: 0 0.35em;
		font: italic 500 34px/1 var(--latin);
		color: var(--blue);
	}
	.h-pic {
		position: relative;
		margin: 28px auto 0;
		width: 86%;
		padding: 14px;
		background: var(--tile) 0 0 / 28px 28px;
		box-shadow: 0 16px 30px rgba(27, 42, 68, 0.14);
	}
	.h-im {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: linear-gradient(180deg, #a9dbf5, #e9f6fb 60%, #3d8fd8 60%, #1f63b5);
		box-shadow: 0 0 0 1.5px var(--blue);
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
	.h-ph img {
		width: 46%;
		filter: drop-shadow(0 14px 16px rgba(20, 40, 80, 0.3));
	}
	.h-dt {
		margin-top: 22px;
		font: 500 13px/1.6 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}

	/* ---------- 节 ---------- */
	.sec {
		padding: 56px 24px 10px;
	}
	.hd {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 22px;
	}
	.hd-tile {
		flex: none;
		width: 30px;
		height: 30px;
		background: var(--tile) center / 30px 30px;
		box-shadow: 0 0 0 1px var(--line);
	}
	.hd h2 {
		font: 700 21px/1.3 var(--cn);
		letter-spacing: 0.08em;
		color: var(--blue);
	}
	.hd p {
		font: italic 500 17px/1 var(--latin);
		color: var(--mute);
	}

	.card {
		position: relative;
		padding: 26px 22px 24px;
		background: #fff;
		box-shadow:
			0 12px 28px rgba(27, 42, 68, 0.1),
			inset 0 0 0 6px #fff,
			inset 0 0 0 7px var(--line);
	}
	.card p + p {
		margin-top: 0.6em;
	}
	.card-hi {
		font: 600 26px/1.2 var(--hand);
		color: var(--blue);
		padding-right: 70px;
	}
	.card-sig {
		text-align: right;
		font: 600 24px/1.3 var(--hand);
		color: var(--blue);
	}
	.stamp {
		position: absolute;
		top: 14px;
		right: 14px;
		width: 62px;
		height: 74px;
		padding: 6px;
		background: #fff8dc;
		border: 2px dashed rgba(29, 78, 166, 0.45);
		transform: rotate(4deg);
	}
	.stamp img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	.day {
		text-align: center;
	}
	.big {
		font: 500 96px/0.95 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--blue);
	}
	.wk {
		margin-top: 6px;
		font: 500 13px/1.6 var(--sans);
		letter-spacing: 0.14em;
		color: var(--mute);
	}
	.cd {
		margin-top: 22px;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 8px;
	}
	.tiles p {
		padding: 6px;
		background: var(--tile) 0 0 / 24px 24px;
	}
	.tiles b,
	.tiles small {
		display: block;
		background: var(--wall);
		text-align: center;
	}
	.tiles b {
		padding-top: 10px;
		font: 600 28px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--ink);
	}
	.tiles small {
		padding: 4px 0 8px;
		font: 500 11px/1 var(--sans);
		color: var(--mute);
		letter-spacing: 0.2em;
	}
	.cdt {
		text-align: center;
		font: 700 20px/1.6 var(--cn);
		color: var(--blue);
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
		position: relative;
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 20px;
		padding: 12px 0 12px 22px;
		border-left: 2px solid var(--line);
	}
	.flow li::before {
		content: '';
		position: absolute;
		left: -8px;
		top: 20px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--lemon);
		box-shadow: 0 0 0 3px var(--wall);
	}
	.flow time {
		font: 600 22px/1.3 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--blue);
	}
	.flow span {
		font: 600 16px/1.7 var(--cn);
	}
	.flow small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.gal {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 20px 14px;
	}
	.g {
		margin: 0;
		padding: 8px 8px 0;
		background: #fff;
		box-shadow: 0 8px 20px rgba(27, 42, 68, 0.12);
		transform: rotate(var(--r));
		cursor: zoom-in;
	}
	.g-im {
		aspect-ratio: 1;
		background: linear-gradient(160deg, #cfe9f7, #7fb6e2);
	}
	.g-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.g figcaption {
		padding: 4px 0 6px;
		text-align: center;
		font: 600 18px/1.3 var(--hand);
		color: var(--blue);
	}
	.g:not(:has(figcaption)) {
		padding-bottom: 8px;
	}
	.hint {
		margin-top: 18px;
		text-align: center;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.place {
		padding: 22px;
		background: var(--blue);
		color: #fff;
	}
	.vn {
		font: 700 24px/1.4 var(--cn);
	}
	.va {
		margin-top: 4px;
		font: 400 14px/1.8 var(--sans);
		color: rgba(255, 255, 255, 0.8);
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
		font: 600 14px/1 var(--sans);
		letter-spacing: 0.12em;
		text-decoration: none;
	}
	.btn.line {
		border: 1.5px solid currentColor;
		background: transparent;
		color: inherit;
	}
	.btn.blue {
		border: 0;
		background: var(--blue);
		color: #fff;
	}
	.place .btn.blue {
		background: var(--lemon);
		color: var(--ink);
	}

	form {
		display: grid;
		gap: 16px;
	}
	.f label {
		display: block;
		font: 600 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
		color: var(--blue);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 1.5px solid var(--line);
		border-radius: 12px;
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
		background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%231d4ea6' stroke-width='1.4'/%3E%3C/svg%3E") right 14px center / 11px 7px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-color: var(--blue);
	}
	.send {
		width: 100%;
		min-height: 52px;
		margin-top: 4px;
	}
	.ok {
		display: none;
		font: 700 20px/1.7 var(--cn);
		color: var(--blue);
	}

	footer {
		position: relative;
		margin-top: 70px;
		padding: 120px 24px 70px;
		background: var(--blue);
		color: #fff;
		text-align: center;
		overflow: hidden;
	}
	.f-br {
		position: absolute;
		left: -12%;
		top: -10%;
		width: 40%;
		pointer-events: none;
	}
	.f-br img {
		width: 100%;
		transform: rotate(160deg);
	}
	.see {
		font: italic 500 42px/1.1 var(--latin);
	}
	.ft {
		margin-top: 14px;
		font: 700 17px/1.6 var(--cn);
		letter-spacing: 0.1em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		color: rgba(255, 255, 255, 0.75);
	}
	footer :global(.credit) {
		color: rgba(255, 255, 255, 0.85);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(255, 255, 255, 0.6);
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
		background: var(--blue);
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
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		#lm-cv:global(.play) *,
		.rs {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		.wall,
		.glow {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #e9e3d6;
		}
		main {
			background: var(--wall);
			box-shadow: 0 0 40px rgba(27, 42, 68, 0.1);
		}
		#lm-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
