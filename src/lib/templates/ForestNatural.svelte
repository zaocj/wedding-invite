<!--
  森系自然 · 牛皮纸与枝叶花环请帖
  原稿：「森系自然 · 婚礼请柬.html」。开屏「花环生长、点开叶子迸散」在 src/lib/scripts/forest.js，公共交互在 src/lib/scripts/invite.js。
  花环和飘落的叶子由 forest-art.ts 在服务端拼好（{@html} 输出），所以里面的 .fn-lf / .fn-fl 样式写成 :global(...)；
  点开时迸散的叶子 .bst 由 JS 插进 body，样式和关键帧也是全局的。
  原稿的文案全部换成 props.data；没传照片时显示原稿的小插画。补了音乐按钮、导航按钮、备案号；原稿的深色模式没有移植。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, clock12, dateTexts } from './format';
	import { fallingLeaves, wreathSvg } from './forest-art';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/forest.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册样式和参数来自 data.album；不填 = 原稿的拍立得两列，最多 6 张 */
	const album = $derived(albumOptions(data.album, 6));
	const gallery = $derived(data.gallery.slice(0, album.max));
	const pad = (n: number) => String(n).padStart(2, '0');
	/** 2027 · 10 · 16 */
	const dotDate = $derived(t.Y ? `${t.Y} · ${pad(t.M)} · ${pad(t.D)}` : '');
	/** 下午 3:00 迎宾：有迎宾时间用迎宾时间，没有用婚礼时间 */
	const welcome = $derived.by(() => {
		const m = (data.receptionTime || t.hm).match(/^(\d{1,2}):(\d\d)$/);
		return m ? `${clock12(+m[1], m[2])} 迎宾` : '';
	});
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'森林里的两棵树，\n在风里慢慢靠近，根在土里早已相连。',
					'我们决定把往后的四季，\n都种成同一片风景。',
					'诚邀您来林间草坪，\n见证我们的婚礼，与我们一起欢笑。'
				]
	);
	const place = $derived([data.city, data.venue].filter(Boolean).join(' · '));

	/** 照片占位：插画和底色（原稿 g1–g6） */
	const PICS: [string, string][] = [
		['tree', '#dfe5c4'],
		['mush', '#f0dcc9'],
		['cabin', '#e7d3b5'],
		['sprig', '#e6e8d0'],
		['bloom', '#ead2c6'],
		['moon', '#d6dcbb']
	];
	const wreath = wreathSvg();
	const leaves = fallingLeaves();
	const fontLinks = fontCssUrls(['ma-shan-zheng', 'caveat', 'noto-serif-sc']);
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
		<defs>
			<symbol id="fn-sprig" viewBox="0 0 100 160"
				><path d="M50 158C50 110 52 60 50 8" fill="none" stroke="#6b7a3a" stroke-width="3" stroke-linecap="round" />
				<g fill="#7f8f47"
					><ellipse cx="34" cy="122" rx="17" ry="7" transform="rotate(-35 34 122)" /><ellipse cx="66" cy="104" rx="17" ry="7" transform="rotate(35 66 104)" /><ellipse
						cx="33"
						cy="82"
						rx="16"
						ry="6.5"
						transform="rotate(-35 33 82)"
					/><ellipse cx="67" cy="62" rx="15" ry="6" transform="rotate(35 67 62)" /><ellipse cx="38" cy="40" rx="13" ry="5.5" transform="rotate(-35 38 40)" /><ellipse
						cx="50"
						cy="12"
						rx="6"
						ry="12"
					/></g
				></symbol
			>
			<symbol id="fn-lav" viewBox="0 0 60 160"
				><path d="M30 158V40" stroke="#7f8f47" stroke-width="3" stroke-linecap="round" />
				<g fill="#a58aa8"
					><ellipse cx="30" cy="14" rx="5" ry="9" /><ellipse cx="22" cy="28" rx="5" ry="9" transform="rotate(-20 22 28)" /><ellipse
						cx="38"
						cy="28"
						rx="5"
						ry="9"
						transform="rotate(20 38 28)"
					/><ellipse cx="22" cy="46" rx="5" ry="9" transform="rotate(-20 22 46)" /><ellipse cx="38" cy="46" rx="5" ry="9" transform="rotate(20 38 46)" /><ellipse
						cx="30"
						cy="38"
						rx="5"
						ry="9"
					/></g
				></symbol
			>
			<symbol id="fn-bloom" viewBox="0 0 100 160"
				><path d="M50 158C48 120 52 90 50 56" fill="none" stroke="#8a6f45" stroke-width="3" stroke-linecap="round" /><ellipse
					cx="68"
					cy="112"
					rx="14"
					ry="6"
					fill="#7f8f47"
					transform="rotate(35 68 112)"
				/>
				<g fill="#e0b9a5" stroke="#c98f7a" stroke-width="1.5"
					>{#each [0, 45, 90, 135, 180, 225, 270, 315] as r (r)}<ellipse cx="50" cy="26" rx="9" ry="17" transform="rotate({r} 50 44)" />{/each}</g
				><circle cx="50" cy="44" r="9" fill="#8a5a3a" /></symbol
			>
			<symbol id="fn-mush" viewBox="0 0 100 100"
				><rect x="40" y="50" width="20" height="36" rx="8" fill="#f6ecd6" stroke="#6b5a3a" stroke-width="3" /><path
					d="M14 56a36 32 0 0 1 72 0Z"
					fill="#c98f7a"
					stroke="#6b5a3a"
					stroke-width="3"
					stroke-linejoin="round"
				/><g fill="#fffdf6"><circle cx="34" cy="44" r="4" /><circle cx="52" cy="36" r="5" /><circle cx="68" cy="46" r="3.5" /></g></symbol
			>
			<symbol id="fn-tree" viewBox="0 0 100 100"
				><rect x="45" y="76" width="10" height="16" fill="#8a6f45" /><g fill="#6b7a3a" stroke="#4a5a2a" stroke-width="3" stroke-linejoin="round"
					><path d="M50 8L74 40H26Z" /><path d="M50 26L80 62H20Z" /><path d="M50 46L86 80H14Z" /></g
				></symbol
			>
			<symbol id="fn-cabin" viewBox="0 0 100 100"
				><rect x="20" y="46" width="60" height="40" fill="#e7d3b5" stroke="#6b5a3a" stroke-width="3" /><path
					d="M12 48L50 14l38 34Z"
					fill="#a9703f"
					stroke="#6b5a3a"
					stroke-width="3"
					stroke-linejoin="round"
				/><rect x="42" y="62" width="16" height="24" fill="#8a6f45" /><rect x="26" y="56" width="10" height="10" fill="#fffdf6" stroke="#6b5a3a" stroke-width="2" /></symbol
			>
			<symbol id="fn-moon" viewBox="0 0 100 100"
				><path d="M64 14A38 38 0 1 0 86 66 32 32 0 0 1 64 14Z" fill="#f6ecd6" stroke="#6b5a3a" stroke-width="3" stroke-linejoin="round" /><g fill="#6b7a3a"
					><circle cx="78" cy="30" r="3" /><circle cx="88" cy="46" r="2" /><circle cx="70" cy="16" r="2" /></g
				></symbol
			>
		</defs>
	</svg>

	{#if !preview}
		<div id="fn-cv" data-cover role="button" tabindex="0" aria-label="轻触开启请柬">
			{#each leaves as l, i (i)}
				<i
					class="pt"
					style="left:{l.left}%;--x:{l.x}px;animation-duration:{l.dur}s;animation-delay:-{l.delay}s;background:{l.dry ? 'var(--dry)' : 'var(--olive)'}"
				></i>
			{/each}
			<div class="wr">
				<svg viewBox="-150 -150 300 300" aria-hidden="true"
					><path class="vn" pathLength="1" d="M0 105A105 105 0 0 0 21.8 -102.7" /><path class="vn" pathLength="1" d="M0 105A105 105 0 0 1 -21.8 -102.7" /><g
						>{@html wreath}</g
					></svg
				>
				<div class="ct">
					<div class="a">we’re getting married</div>
					<div class="n">{data.groom}<i>&amp;</i>{data.bride}</div>
					<div class="d">{dotDate}</div>
				</div>
			</div>
			<div class="tp">tap to open</div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main class="wrap">
		<section id="fn-hero">
			<svg class="dec" viewBox="0 0 100 160" style="left:-8px;top:40px;width:90px;height:144px;--r2:5deg"><use href="#fn-sprig" /></svg>
			<svg class="dec" viewBox="0 0 60 160" style="right:10px;top:20px;width:54px;height:144px;--r2:-5deg;animation-delay:-2s"><use href="#fn-lav" /></svg>
			<svg class="dec" viewBox="0 0 100 160" style="right:-6px;bottom:90px;width:84px;height:134px;--r2:-4deg;animation-delay:-3s"><use href="#fn-bloom" /></svg>
			<svg class="dec" viewBox="0 0 60 160" style="left:14px;bottom:80px;width:48px;height:128px;--r2:4deg;animation-delay:-1s"><use href="#fn-lav" /></svg>
			{#if data.coverPhoto}
				<div class="ph"><img src={data.coverPhoto} alt="" /></div>
			{/if}
			<div class="sm">we’re getting married</div>
			<h1>{data.groom}<i>&amp;</i>{data.bride}</h1>
			<div class="dt">{dotDate}</div>
			<div class="sc">向下滑动 ↓</div>
		</section>

		<section class="kraft">
			<h2 class="rv">诚挚邀请</h2>
			<span class="en rv">invitation</span>
			<div class="card rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
			</div>
		</section>

		<section data-countdown={data.date}>
			<h2 class="rv">距离婚礼</h2>
			<span class="en rv">countdown</span>
			<div class="cd rv" data-cd-cells>
				<div><b data-cd="d">--</b><span>天</span></div>
				<div><b data-cd="h">--</b><span>时</span></div>
				<div><b data-cd="m">--</b><span>分</span></div>
				<div><b data-cd="s">--</b><span>秒</span></div>
			</div>
		</section>

		{#if gallery.length}
			<section class="kraft">
				<h2 class="rv">我们的时光</h2>
				<span class="en rv">our moments</span>
				{#if album.style === 'carousel'}
					<div class="grid rv" data-lightbox>
						{#each gallery as p, i (i)}
							{@const ph = PICS[i % 6]}
							{@const cap = p.title || p.caption || ''}
							<figure class="po" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="pic" style="background:{ph[1]}">
									{#if p.url}
										<img src={p.url} alt="" loading="lazy" decoding="async" />
									{:else}
										<svg viewBox={ph[0] === 'sprig' || ph[0] === 'bloom' ? '0 0 100 160' : '0 0 100 100'} aria-hidden="true"><use href="#fn-{ph[0]}" /></svg>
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
						label="我们的时光"
						theme="--al-ink:var(--ink);--al-muted:var(--muted);--al-accent:var(--olive);--al-card:#fffdf6;--al-card-accent:var(--dry);--al-font:var(--hand)"
					/>
				{/if}
			</section>
		{/if}

		<section class="info">
			<h2 class="rv">时间与地点</h2>
			<span class="en rv">when &amp; where</span>
			<div class="card rv">
				<p class="s">{t.dateYMD} · {t.weekZh}</p>
				{#if welcome}<h3>{welcome}</h3>{/if}
				<p class="s gap">{place}</p>
				<p class="s">{data.address}</p>
				<div class="acts">
					<a class="btn" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航</a>
					{#if data.rsvp}<a class="btn" href="#rsvp">我会到场</a>{/if}
				</div>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="kraft">
				<h2 class="rv">当天流程</h2>
				<span class="en rv">schedule</span>
				<ol class="tl rv">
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
				<h2 class="rv">回执</h2>
				<span class="en rv">rsvp</span>
				<div class="card rv">
					<form
						class="f"
						method="post"
						action="/api/rsvp"
						autocomplete="off"
						data-rsvp
						data-ok="ok"
						data-ok-yes="谢谢你，{'{name}'}，林间见 🌿"
						data-ok-no="谢谢你，{'{name}'}，心意收到啦"
					>
						<input type="hidden" name="invitationId" value={invitationId} />
						<input type="hidden" name="attending" value="yes" />
						<div>
							<label for="fn-n">姓名</label>
							<input id="fn-n" name="name" type="text" maxlength="40" placeholder="请输入您的姓名" required />
						</div>
						<div>
							<span class="lab">是否出席</span>
							<div class="seg" data-pick="attending">
								<button type="button" aria-pressed="true" data-v="yes">欣然赴约</button>
								<button type="button" aria-pressed="false" data-v="no">遗憾缺席</button>
							</div>
						</div>
						<div>
							<label for="fn-c">出席人数</label>
							<input id="fn-c" name="guests" type="number" inputmode="numeric" min="1" max="20" value="1" />
						</div>
						<div>
							<label for="fn-w">想对我们说</label>
							<textarea id="fn-w" name="message" rows="3" maxlength="500" placeholder="写下你的祝福"></textarea>
						</div>
						<button class="btn fill" type="submit">提交回执</button>
					</form>
					<p id="ok" role="status"></p>
				</div>
			</section>
		{/if}

		<footer>
			forever &amp; always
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
		--bg: #f6f0e2;
		--card: #fbf7ec;
		--wood: #b98a5a;
		--wood2: #e7d3b5;
		--wood3: #d8bd96;
		--olive: #6b7a3a;
		--olive2: #4a5a2a;
		--dry: #c98f7a;
		--ink: #3b3a28;
		--muted: #7c7a5c;
		--line: #dccfae;
		--hand: 'Ma Shan Zheng', 'STKaiti', 'KaiTi', cursive;
		--latin: 'Caveat', 'Segoe Script', cursive;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background-color: var(--bg);
		background-image: radial-gradient(var(--line) 1px, transparent 1px);
		background-size: 22px 22px;
		color: var(--ink);
		font-family: var(--serif);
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
		padding: 64px 28px;
		text-align: center;
		position: relative;
	}
	h2 {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 34px;
		color: var(--olive2);
		line-height: 1.2;
	}
	.en {
		font-family: var(--latin);
		font-weight: 500;
		color: var(--wood);
		font-size: 20px;
		display: block;
		margin-bottom: 24px;
	}
	.rv {
		opacity: 0;
		transform: translateY(20px);
		transition:
			opacity 0.8s ease,
			transform 0.8s ease;
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	.dec {
		position: absolute;
		pointer-events: none;
		transform-origin: 50% 100%;
		animation: sway 6s ease-in-out infinite;
		will-change: transform;
	}
	@keyframes sway {
		50% {
			transform: rotate(var(--r2, 4deg));
		}
	}

	/* 开屏：花环 */
	#fn-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		cursor: pointer;
		outline: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: radial-gradient(ellipse at 50% 42%, var(--card) 0%, var(--bg) 58%, var(--wood2) 130%);
		transition: opacity 1s ease 0.35s;
	}
	#fn-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.wr {
		position: relative;
		width: min(88vw, 380px);
		height: min(88vw, 380px);
		transition:
			transform 1.3s cubic-bezier(0.5, 0, 0.9, 0.4),
			opacity 1s ease 0.2s;
		will-change: transform;
	}
	#fn-cv:global(.open) .wr {
		transform: scale(2.6);
		opacity: 0;
	}
	.wr svg {
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.vn {
		fill: none;
		stroke: var(--olive);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		animation: draw 1.5s ease-out 0.1s forwards;
	}
	@keyframes draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	.wr :global(.fn-lf),
	.wr :global(.fn-fl) {
		transform-box: fill-box;
		opacity: 0;
		animation: fn-grow 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) forwards;
	}
	.wr :global(.fn-lf) {
		transform-origin: 50% 100%;
		animation-delay: calc(0.2s + var(--i) * 0.018s);
	}
	.wr :global(.fn-fl) {
		transform-origin: 50% 50%;
		animation-delay: calc(0.9s + var(--i) * 0.1s);
	}
	@keyframes -global-fn-grow {
		from {
			opacity: 0;
			transform: scale(0);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	.ct {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		transition:
			opacity 0.5s ease,
			transform 0.8s ease;
	}
	#fn-cv:global(.open) .ct {
		opacity: 0;
		transform: scale(1.15);
	}
	.ct > * {
		opacity: 0;
		animation: rise 1s ease forwards;
	}
	.ct .a {
		font-family: var(--latin);
		font-size: 20px;
		color: var(--wood);
		animation-delay: 1.2s;
	}
	.ct .n {
		font-family: var(--hand);
		font-size: 48px;
		line-height: 1.2;
		color: var(--olive2);
		animation-delay: 1.4s;
	}
	.ct .n i {
		display: block;
		font-style: normal;
		font-size: 26px;
		color: var(--dry);
		line-height: 1;
	}
	.ct .d {
		font-size: 13px;
		letter-spacing: 0.3em;
		color: var(--muted);
		margin-top: 8px;
		animation-delay: 1.7s;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.tp {
		margin-top: 18px;
		font-family: var(--latin);
		font-size: 24px;
		color: var(--wood);
		opacity: 0;
		animation:
			rise 1s ease 2.2s forwards,
			pulse 2.2s ease-in-out 3.4s infinite;
	}
	#fn-cv:global(.open) .tp {
		animation: none;
		opacity: 0;
	}
	@keyframes pulse {
		50% {
			opacity: 0.35;
		}
	}
	.pt {
		position: absolute;
		top: -30px;
		width: 14px;
		height: 9px;
		border-radius: 0 100% 0 100%;
		opacity: 0;
		animation: fall linear infinite;
		will-change: transform;
	}
	@keyframes fall {
		0% {
			transform: translate3d(0, 0, 0) rotate(0);
			opacity: 0;
		}
		10% {
			opacity: 0.7;
		}
		100% {
			transform: translate3d(var(--x), 105vh, 0) rotate(540deg);
			opacity: 0.4;
		}
	}
	/* 点开时迸散的叶子：forest.js 插进 body，样式和关键帧必须全局 */
	:global(.fn-bst) {
		position: fixed;
		left: 50%;
		top: 44%;
		width: 14px;
		height: 9px;
		border-radius: 0 100% 0 100%;
		z-index: 101;
		pointer-events: none;
		animation: fn-burst 1.3s cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
	}
	@keyframes -global-fn-burst {
		to {
			transform: translate(var(--x), var(--y)) rotate(var(--r));
			opacity: 0;
		}
	}

	/* 首屏 */
	#fn-hero {
		min-height: 100vh;
		min-height: 100svh;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		overflow: hidden;
	}
	#fn-hero .sm {
		font-family: var(--latin);
		font-weight: 500;
		font-size: 24px;
		color: var(--wood);
	}
	#fn-hero h1 {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 62px;
		line-height: 1.25;
		color: var(--olive2);
		margin: 8px 0;
	}
	#fn-hero h1 i {
		font-style: normal;
		color: var(--dry);
		font-size: 38px;
		display: block;
		line-height: 1;
	}
	#fn-hero .dt {
		font-size: 15px;
		letter-spacing: 0.3em;
		color: var(--muted);
		margin-top: 10px;
	}
	#fn-hero .sc {
		position: absolute;
		bottom: 36px;
		font-size: 12px;
		letter-spacing: 0.3em;
		color: var(--muted);
	}
	.ph {
		position: relative;
		z-index: 1;
		width: 170px;
		aspect-ratio: 4/5;
		margin-bottom: 16px;
		padding: 8px 8px 22px;
		background: #fffdf6;
		box-shadow: 0 6px 14px rgba(70, 50, 20, 0.18);
		transform: rotate(-2deg);
	}
	.ph img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	#fn-hero:global(.hero-in) .sm,
	#fn-hero:global(.hero-in) h1,
	#fn-hero:global(.hero-in) .dt,
	#fn-hero:global(.hero-in) .ph {
		animation: rise 1s ease 0.5s both;
	}
	#fn-hero:global(.hero-in) h1 {
		animation-delay: 0.7s;
	}
	#fn-hero:global(.hero-in) .dt {
		animation-delay: 0.9s;
	}

	/* 卡片 */
	.card {
		background: var(--card);
		border: 1.5px dashed var(--wood);
		border-radius: 6px;
		padding: 30px 22px;
		position: relative;
	}
	.card p {
		font-size: 16px;
		margin-bottom: 10px;
		white-space: pre-line;
	}
	.kraft {
		background: var(--wood2);
	}
	.kraft .card {
		background: transparent;
	}

	/* 倒计时 */
	.cd {
		display: flex;
		gap: 10px;
		justify-content: center;
	}
	.cd div {
		width: 74px;
		height: 74px;
		border-radius: 50%;
		background: var(--wood2);
		border: 2px solid var(--wood);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		line-height: 1.1;
	}
	.cd b {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 28px;
		color: var(--olive2);
		font-variant-numeric: tabular-nums;
	}
	.cd span {
		font-size: 11px;
		color: var(--muted);
		letter-spacing: 0.2em;
	}

	/* 照片：拍立得两列 */
	.grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 22px 16px;
		padding: 0 4px;
	}
	.po {
		background: #fffdf6;
		padding: 10px 10px 30px;
		box-shadow: 0 6px 14px rgba(70, 50, 20, 0.18);
		position: relative;
		transform: rotate(var(--a, -2deg));
	}
	.po:nth-child(2n) {
		--a: 2.5deg;
		margin-top: 14px;
	}
	.po:nth-child(3n) {
		--a: -1deg;
	}
	.po::before {
		content: '';
		position: absolute;
		z-index: 1;
		top: -9px;
		left: 50%;
		width: 46px;
		height: 16px;
		margin-left: -23px;
		background: rgba(201, 143, 122, 0.5);
		transform: rotate(-3deg);
	}
	.po[data-lb] {
		cursor: zoom-in;
	}
	.pic {
		position: relative;
		aspect-ratio: 1/1.1;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
	}
	.pic svg {
		width: 62%;
		height: 62%;
	}
	.pic img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.po figcaption {
		position: absolute;
		bottom: 4px;
		left: 0;
		right: 0;
		font-family: var(--hand);
		font-size: 17px;
		color: #6b5a3a;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		padding: 0 6px;
	}

	/* 时间地点 */
	.info h3 {
		font-family: var(--hand);
		font-weight: 400;
		font-size: 28px;
		color: var(--olive2);
	}
	.info p.s {
		color: var(--muted);
		font-size: 14px;
		margin: 0;
	}
	.info p.gap {
		margin-top: 14px;
	}
	.acts {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 0 12px;
	}
	.btn {
		display: inline-block;
		margin-top: 16px;
		padding: 9px 30px;
		border-radius: 4px;
		border: 1.5px solid var(--olive);
		color: var(--olive2);
		background: transparent;
		font-size: 15px;
		letter-spacing: 0.2em;
		text-decoration: none;
		line-height: 1.9;
	}
	.btn.fill {
		background: var(--olive);
		color: #fff;
		border-color: var(--olive);
		justify-self: center;
	}
	.btn:disabled {
		opacity: 0.6;
	}

	/* 流程 */
	.tl {
		list-style: none;
		text-align: left;
		position: relative;
		margin: 0 auto;
		max-width: 300px;
		padding-left: 34px;
	}
	.tl::before {
		content: '';
		position: absolute;
		left: 9px;
		top: 6px;
		bottom: 10px;
		border-left: 2px dotted var(--olive);
	}
	.tl li {
		position: relative;
		margin-bottom: 22px;
	}
	.tl li::before {
		content: '';
		position: absolute;
		left: -32px;
		top: 8px;
		width: 16px;
		height: 10px;
		border-radius: 0 100% 0 100%;
		background: var(--olive);
		transform: rotate(-20deg);
	}
	.tl b {
		font-family: var(--latin);
		font-size: 24px;
		font-weight: 500;
		color: var(--dry);
		margin-right: 10px;
	}
	.tl span {
		font-size: 16px;
	}
	.tl p {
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
		padding: 10px 12px;
		border-radius: 4px;
		border: 1.5px solid var(--line);
		background: var(--bg);
		color: var(--ink);
		font: inherit;
		font-size: 15px;
		resize: none;
	}
	.f input:focus,
	.f textarea:focus {
		outline: none;
		border-color: var(--olive);
	}
	.seg {
		display: flex;
		gap: 10px;
		margin-top: 4px;
	}
	.seg button {
		flex: 1;
		padding: 10px;
		border-radius: 4px;
		border: 1.5px solid var(--line);
		background: var(--bg);
		color: var(--ink);
	}
	.seg button[aria-pressed='true'] {
		background: var(--olive);
		border-color: var(--olive);
		color: #fff;
	}
	#ok {
		display: none;
		padding: 20px 0;
		font-family: var(--hand);
		font-size: 24px;
		line-height: 1.6;
		color: var(--olive2);
		text-align: center;
	}
	footer {
		padding: 40px 20px 90px;
		text-align: center;
		font-family: var(--latin);
		font-weight: 500;
		color: var(--wood);
		font-size: 26px;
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
		border: 1.5px solid var(--olive);
		background: rgba(251, 247, 236, 0.92);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--olive2);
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
		.dec,
		.tp,
		.pt {
			animation: none;
		}
		.vn {
			animation: none;
			stroke-dashoffset: 0;
		}
		.wr :global(.fn-lf),
		.wr :global(.fn-fl) {
			animation: none;
			opacity: 1;
		}
		.ct > * {
			animation: none;
			opacity: 1;
		}
		.rv {
			transition: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #e8dfc9;
		}
		.wrap {
			background-color: var(--bg);
			background-image: radial-gradient(var(--line) 1px, transparent 1px);
			background-size: 22px 22px;
			box-shadow: 0 0 40px rgba(70, 50, 20, 0.1);
		}
		#fn-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
