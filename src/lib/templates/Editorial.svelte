<!--
  杂志大片 · 把婚礼做成一期杂志
  开屏是杂志封面（封面照 + 刊名 VOWS + 封面故事），轻触后封面沿左边翻过去（src/lib/scripts/editorial.js），
  正文依次是目录、卷首语、那一天（日期 + 流程）、大片（拼版相册）、地点、读者回执、封底。
  字体：Cormorant Garamond（英文刊名、数字）+ 思源宋体 900（中文大标题），都是 COS 上已托管的切片；小标签用系统黑体。
  JS 运行时才加的 class（open / in / shown / lock / on / has）写成 :global(...)。
-->
<script lang="ts">
	import type { Photo, TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/editorial.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 杂志拼版（一横两竖循环），最多 9 张 */
	const album = $derived(albumOptions(data.album, 9));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	/** 05.01 */
	const md = $derived(t.M ? `${pad(t.M)}.${pad(t.D)}` : '');
	const headline = $derived(data.tagline || '我们结婚了');
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'我们想把人生里最重要的一天，做成一期只给你看的杂志。',
					'从初见到此刻，故事写了很久。最好看的那一页，想请你来现场翻开。',
					`${t.monthDayZh || '那一天'}，诚邀你来，做这期封面故事的见证人。`
				]
	);

	/** 目录：按实际有的栏目编号 */
	const toc = $derived(
		[
			{ id: 'letter', title: '卷首语', sub: '写给你的一封信' },
			{ id: 'day', title: '那一天', sub: [t.dateYMD, t.weekZh].filter(Boolean).join(' ') },
			gallery.length ? { id: 'pictorial', title: '大片', sub: `我们的 ${gallery.length} 张照片` } : null,
			{ id: 'venue', title: '地点', sub: data.venue },
			data.rsvp ? { id: 'rsvp', title: '读者回执', sub: '告诉我们你会来' } : null
		]
			.filter((x) => x !== null)
			.map((x, i) => ({ ...x, n: pad(i + 1), page: pad(i * 2 + 2) }))
	);
	const num = (id: string) => toc.find((x) => x.id === id)?.n ?? '';

	/** 拼版：每 3 张一组，第 1 张通栏横图，后 2 张并排竖图；最后落单的竖图也改成通栏 */
	const wide = (i: number) => i % 3 === 0 || (i % 3 === 1 && i === gallery.length - 1);
	const tone = (i: number) => ['#d6cdbf', '#cfc6b7'][i % 2];
	const capOf = (p: Photo) => (album.captions ? p.title || p.caption || '' : '');

	/** 封面条形码：由日期和姓名算出来的固定条纹 */
	const barcode = $derived.by(() => {
		const seed = `${t.Y}${pad(t.M)}${pad(t.D)}${data.groom}${data.bride}`;
		const bars: { x: number; w: number }[] = [];
		let x = 0;
		for (let i = 0; i < 26; i++) {
			const c = seed.charCodeAt(i % Math.max(1, seed.length)) || 7;
			const w = 1 + ((c + i) % 3);
			bars.push({ x, w });
			x += w + 1 + ((c >> 2) % 2);
		}
		return { bars, width: x };
	});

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

{#snippet kicker(id: string, en: string, cn: string)}
	<header class="kk rv">
		<b>{num(id)}</b>
		<span>{en}<i>{cn}</i></span>
	</header>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="ed-cv" data-cover role="button" tabindex="0" aria-label="轻触封面，翻开请帖">
			<div class="pg">
				{#if data.coverPhoto}
					<img class="cv-img" src={data.coverPhoto} alt="" />
				{:else}
					<div class="cv-ph" aria-hidden="true"><span>&amp;</span></div>
				{/if}
				<div class="cv-shade"></div>
				<div class="cv-top">
					<span>VOL.{t.Y || ''} · NO.{t.M ? pad(t.M) : ''}</span>
					<span>婚礼特刊 · 定价：一份祝福</span>
				</div>
				<p class="cv-mast">VOWS</p>
				<p class="cv-sub"><span>THE WEDDING ISSUE</span><i></i><span>{t.dateDot}</span></p>
				<ul class="cv-side" aria-hidden="true">
					<li><b>P.02</b>卷首语</li>
					<li><b>P.04</b>那一天</li>
					{#if gallery.length}<li><b>P.06</b>大片</li>{/if}
				</ul>
				<div class="cv-story">
					<span class="tag">封面故事</span>
					<p class="cv-h">{data.groom} &amp; {data.bride}<br />{headline}</p>
					<p class="cv-s">{[t.M && `${t.M} 月 ${t.D} 日`, data.venue].filter(Boolean).join(' · ')}</p>
				</div>
				<div class="cv-bar" aria-hidden="true">
					<svg viewBox="0 0 {barcode.width} 30" preserveAspectRatio="none">
						{#each barcode.bars as b, i (i)}<rect x={b.x} width={b.w} height="30" />{/each}
					</svg>
					<small>{t.Y}{t.M ? pad(t.M) : ''}{t.D ? pad(t.D) : ''}</small>
				</div>
				<p class="cv-tap">轻触封面 · 翻开这一期</p>
			</div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 目录页 -->
		<section class="toc">
			<div class="meta rs" style="--d:.15s"><span>VOWS · {t.Y || ''}</span><span>{t.dateDot}</span></div>
			<h1 class="toc-h rs" style="--d:.3s">Contents</h1>
			<p class="toc-cn rs" style="--d:.4s">本期目录 · {data.groom} &amp; {data.bride} 婚礼特刊</p>
			<ol class="rs" style="--d:.55s">
				{#each toc as x (x.id)}
					<li>
						<a href="#ed-{x.id}">
							<b>{x.n}</b>
							<span>{x.title}<small>{x.sub}</small></span>
							<em>P.{x.page}</em>
						</a>
					</li>
				{/each}
			</ol>
			<p class="toc-ed rs" style="--d:.75s">本期主编 <i>{data.groom} &amp; {data.bride}</i></p>
		</section>

		<!-- 卷首语 -->
		<section class="sec" id="ed-letter">
			{@render kicker('letter', "EDITOR'S LETTER", '卷首语')}
			<p class="quote rv">{letter[0]}</p>
			<div class="body rv">
				{#each letter.slice(1) as line, i (i)}<p class={[i === 0 && 'drop']}>{line}</p>{/each}
			</div>
			<p class="sig rv">— {data.groom} &amp; {data.bride}</p>
		</section>

		<!-- 那一天 -->
		<section class="sec" id="ed-day">
			{@render kicker('day', 'THE DAY', '那一天')}
			<div class="date rv">
				<p class="big">{md}</p>
				<p class="yr">{t.Y || ''}</p>
			</div>
			<p class="dl rv">{[t.weekZh, timeLine].filter(Boolean).join(' · ')}</p>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p data-cd-cells>距离出刊还有 <b data-cd="d">--</b> 天</p>
				<p class="cdt" data-cd-text data-today="今天出刊 · 我们结婚啦" data-after="已出刊 · 谢谢你的到来"></p>
			</div>
			{#if data.schedule.length}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 大片 -->
		{#if gallery.length}
			<section class="sec pic" id="ed-pictorial">
				{@render kicker('pictorial', 'THE PICTORIAL', '大片')}
				{#if album.style === 'carousel'}
					<div class="grid" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class={['fig', 'rv', wide(i) && 'w']} data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="im" style="background:{tone(i)}">
									{#if p.url}
										<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />
									{:else}
										<span class="ph">PHOTO</span>
									{/if}
								</div>
								<figcaption><b>FIG.{pad(i + 1)}</b>{cap}</figcaption>
							</figure>
						{/each}
					</div>
					{#if album.hint && gallery.some((p) => p.url)}<p class="hint">轻触照片，查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="大片"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--red);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--red);--al-font:var(--cn)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 地点 -->
		<section class="sec venue" id="ed-venue">
			{@render kicker('venue', 'THE VENUE', '地点')}
			<p class="vn rv">{data.venue}</p>
			<p class="va rv">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
			{#if timeLine}<p class="va rv">{t.dateYMD} {timeLine}</p>{/if}
			<div class="acts rv">
				<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
				<a class="btn red" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航过去 →</a>
			</div>
		</section>

		<!-- 读者回执 -->
		{#if data.rsvp}
			<section class="sec" id="ed-rsvp">
				{@render kicker('rsvp', 'RSVP', '读者回执')}
				<div class="card rv">
					<p class="cut">沿虚线剪下 · 寄回编辑部</p>
					<form
						method="post"
						action="/api/rsvp"
						autocomplete="off"
						data-rsvp
						data-ok="ed-ok"
						data-ok-yes="{'{name}'}，回执已收到。{t.monthDayZh}，现场见！"
						data-ok-no="{'{name}'}，谢谢你告诉我们，心意已收到"
					>
						<input type="hidden" name="invitationId" value={invitationId} />
						<div class="f"><label for="ed-n">姓名 NAME</label><input id="ed-n" name="name" type="text" maxlength="40" required /></div>
						<div class="f">
							<label for="ed-c">出席人数 GUESTS</label>
							<select id="ed-c" name="guests">
								<option value="1">1 人</option>
								<option value="2">2 人</option>
								<option value="3">3 人</option>
								<option value="4">4 人</option>
								<option value="5">5 人及以上</option>
								<option value="0">这次去不了</option>
							</select>
						</div>
						<div class="f"><label for="ed-w">想对我们说 MESSAGE</label><textarea id="ed-w" name="message" rows="3" maxlength="500"></textarea></div>
						<button class="btn ink send" type="submit">寄回编辑部</button>
					</form>
					<p id="ed-ok" class="ok" role="status"></p>
				</div>
			</section>
		{/if}

		<!-- 封底 -->
		<footer>
			<p class="see rv">See you there.</p>
			<p class="ft rv">{data.groom} &amp; {data.bride}<small>{[t.dateDot, data.venue].filter(Boolean).join(' · ')}</small></p>
			<p class="printed">PRINTED WITH LOVE · {t.Y || ''}</p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	/* Cormorant 默认是老式数字（01 像 OI）：每个用 --latin 的 font 简写后面都补一句 lnum（font 简写会把它重置掉） */
	.root {
		--paper: #f4f1ea;
		--ink: #161513;
		--mute: #6a665e;
		--line: #d6d0c4;
		--red: #c33b26;
		--latin: 'Cormorant Garamond', 'Didot', 'Bodoni 72', 'Times New Roman', serif;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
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

	/* ---------- 开屏：杂志封面 ---------- */
	#ed-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		perspective: 1800px;
		cursor: pointer;
		outline: none;
	}
	.pg {
		position: absolute;
		inset: 0;
		overflow: hidden;
		color: #fff;
		background: #a39582;
		transform-origin: left center;
		transition:
			transform 1.25s cubic-bezier(0.55, 0, 0.3, 1),
			box-shadow 1.25s;
		box-shadow: 0 0 0 rgba(0, 0, 0, 0);
		will-change: transform;
	}
	#ed-cv:global(.open) .pg {
		transform: rotateY(-108deg);
		box-shadow: 30px 0 60px rgba(0, 0, 0, 0.35);
	}
	.cv-img,
	.cv-ph {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.cv-ph {
		background:
			radial-gradient(circle at 70% 38%, rgba(255, 244, 224, 0.22), transparent 50%),
			linear-gradient(175deg, #b9ad9a 0%, #9a8c78 60%, #6f6354 100%);
		overflow: hidden;
	}
	.cv-ph span {
		position: absolute;
		right: -6%;
		top: 18%;
		font: italic 500 min(120vw, 560px) / 0.8 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: rgba(255, 255, 255, 0.1);
	}
	.cv-shade {
		position: absolute;
		inset: 0;
		background: linear-gradient(rgba(0, 0, 0, 0.32), transparent 28%, transparent 52%, rgba(0, 0, 0, 0.55));
	}
	.cv-top {
		position: absolute;
		left: 20px;
		right: 20px;
		top: calc(18px + env(safe-area-inset-top, 0px));
		display: flex;
		justify-content: space-between;
		font: 500 11px/1 var(--sans);
		letter-spacing: 0.12em;
	}
	.cv-mast {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(34px + env(safe-area-inset-top, 0px));
		text-align: center;
		font: 500 31vw/0.9 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0;
	}
	.cv-sub {
		position: absolute;
		left: 20px;
		right: 20px;
		top: calc(36px + 28.5vw + env(safe-area-inset-top, 0px));
		display: flex;
		align-items: center;
		gap: 10px;
		font: 500 10px/1 var(--sans);
		letter-spacing: 0.24em;
	}
	.cv-sub i {
		flex: 1;
		border-top: 1px solid rgba(255, 255, 255, 0.7);
	}
	.cv-side {
		position: absolute;
		right: 20px;
		top: 44%;
		list-style: none;
		padding: 0;
		text-align: right;
		font: 600 13px/1.5 var(--cn);
		letter-spacing: 0.1em;
		text-shadow: 0 1px 10px rgba(0, 0, 0, 0.28);
	}
	.cv-side li + li {
		margin-top: 12px;
	}
	.cv-side b {
		display: block;
		font: italic 500 15px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.04em;
		opacity: 0.85;
	}
	.cv-story {
		position: absolute;
		left: 20px;
		right: 96px;
		bottom: calc(92px + env(safe-area-inset-bottom, 0px));
	}
	.tag {
		display: inline-block;
		padding: 0 0 5px;
		border-bottom: 1px solid currentColor;
		font: 600 11px/1.4 var(--sans);
		letter-spacing: 0.3em;
	}
	.cv-h {
		margin-top: 10px;
		font: 700 30px/1.3 var(--cn);
		letter-spacing: 0.02em;
	}
	.cv-s {
		margin-top: 10px;
		font: 400 13px/1.6 var(--sans);
		letter-spacing: 0.12em;
		opacity: 0.92;
	}
	.cv-bar {
		position: absolute;
		right: 20px;
		bottom: calc(92px + env(safe-area-inset-bottom, 0px));
		width: 56px;
		padding: 5px 6px 2px;
		background: rgba(255, 255, 255, 0.92);
		color: #111;
		text-align: center;
	}
	.cv-bar svg {
		display: block;
		width: 100%;
		height: 28px;
		fill: #111;
	}
	.cv-bar small {
		display: block;
		font: 500 8px/1.6 var(--sans);
		letter-spacing: 0.12em;
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(34px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		font: 500 12px/1 var(--sans);
		letter-spacing: 0.4em;
		padding-left: 0.4em;
		animation: blink 2.2s ease-in-out infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0.4;
		}
	}
	#ed-cv:global(.open) .cv-tap {
		opacity: 0;
		animation: none;
	}

	/* ---------- 进场 ---------- */
	.rs {
		animation: rise 1s var(--d, 0s) both paused;
	}
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(14px);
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
			opacity 0.9s ease,
			transform 0.9s ease;
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}

	/* ---------- 目录 ---------- */
	.toc {
		min-height: 100vh;
		min-height: 100svh;
		padding: 28px 22px 40px;
		display: flex;
		flex-direction: column;
	}
	.meta {
		display: flex;
		justify-content: space-between;
		padding-bottom: 8px;
		border-bottom: 1px solid var(--ink);
		font: 500 10px/1 var(--sans);
		letter-spacing: 0.2em;
	}
	.toc-h {
		margin-top: 9vh;
		font: italic 500 76px/0.95 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: -0.01em;
	}
	.toc-cn {
		margin-top: 12px;
		padding-bottom: 18px;
		border-bottom: 2px solid var(--ink);
		font: 500 13px/1.6 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
	}
	.toc ol {
		list-style: none;
		padding: 0;
	}
	.toc li {
		border-bottom: 1px solid var(--line);
	}
	.toc a {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 64px;
		padding: 10px 0;
		color: inherit;
		text-decoration: none;
	}
	.toc a b {
		flex: none;
		width: 40px;
		font: 500 34px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--red);
	}
	.toc a span {
		flex: 1;
		min-width: 0;
		font: 700 18px/1.35 var(--cn);
		letter-spacing: 0.08em;
	}
	.toc a small {
		display: block;
		font: 400 12px/1.5 var(--sans);
		color: var(--mute);
		letter-spacing: 0.06em;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.toc a em {
		font: italic 500 15px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--mute);
	}
	.toc-ed {
		margin-top: auto;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		font: 500 12px/1.6 var(--sans);
		letter-spacing: 0.2em;
		color: var(--mute);
	}
	.toc-ed i {
		font: italic 500 18px var(--latin);
		font-feature-settings: 'lnum' 1;
		font-synthesis: none;
		color: var(--ink);
		letter-spacing: 0.02em;
		margin-left: 6px;
	}

	/* ---------- 栏目 ---------- */
	.sec {
		padding: 64px 22px;
	}
	.kk {
		display: flex;
		align-items: flex-end;
		gap: 14px;
		padding-bottom: 14px;
		margin-bottom: 30px;
		border-bottom: 1px solid currentColor;
	}
	.kk b {
		font: 500 58px/0.8 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--red);
	}
	.kk span {
		font: 600 11px/1.4 var(--sans);
		letter-spacing: 0.24em;
	}
	.kk i {
		display: block;
		font: 700 20px/1.3 var(--cn);
		font-style: normal;
		letter-spacing: 0.12em;
	}

	/* 卷首语 */
	.quote {
		position: relative;
		padding-top: 30px;
		font: 600 22px/1.65 var(--cn);
		letter-spacing: 0.02em;
	}
	.quote::before {
		content: '“';
		position: absolute;
		left: -4px;
		top: -14px;
		font: 500 64px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--line);
	}
	.body {
		margin-top: 22px;
		color: #3a3833;
		text-align: justify;
	}
	.body p + p {
		margin-top: 10px;
	}
	.drop::first-letter {
		float: left;
		margin: 4px 10px 0 0;
		font: 600 44px/1 var(--cn);
		color: var(--ink);
	}
	.sig {
		margin-top: 24px;
		text-align: right;
		font: italic 500 22px var(--latin);
		font-feature-settings: 'lnum' 1;
		/* 汉字没有斜体：别让浏览器合成伪斜体，只让 & 和 — 用 Cormorant 斜体（要写在 font 简写后面） */
		font-synthesis: none;
	}

	/* 那一天 */
	.date {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}
	.big {
		font: 500 118px/0.82 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: -0.03em;
	}
	.yr {
		writing-mode: vertical-rl;
		font: 600 12px/1 var(--sans);
		letter-spacing: 0.3em;
		color: var(--red);
	}
	.dl {
		margin-top: 16px;
		font: 500 14px/1.6 var(--sans);
		letter-spacing: 0.12em;
	}
	.cd {
		margin-top: 26px;
		padding: 14px 0;
		border-top: 1px solid var(--ink);
		border-bottom: 1px solid var(--line);
		color: var(--ink);
		font: 500 13px/1.6 var(--sans);
		letter-spacing: 0.2em;
	}
	.cd b {
		font: 500 34px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--red);
		letter-spacing: 0;
		margin: 0 4px;
	}
	.cdt {
		font: 700 17px/1.6 var(--cn);
		letter-spacing: 0.1em;
	}
	.cdt:empty {
		display: none;
	}
	.flow {
		list-style: none;
		padding: 0;
		margin-top: 30px;
		border-top: 1px solid var(--ink);
	}
	.flow li {
		display: flex;
		align-items: baseline;
		gap: 18px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
	}
	.flow time {
		flex: none;
		width: 82px;
		font: 500 34px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
	}
	.flow span {
		font: 700 17px/1.4 var(--cn);
		letter-spacing: 0.08em;
	}
	.flow small {
		display: block;
		margin-top: 2px;
		font: 400 13px/1.6 var(--sans);
		color: var(--mute);
		letter-spacing: 0.04em;
	}

	/* 大片：杂志拼版 */
	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 22px 12px;
	}
	.fig {
		margin: 0;
	}
	.fig.w {
		grid-column: 1 / -1;
	}
	.fig[data-lb] {
		cursor: zoom-in;
	}
	.im {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
	}
	.fig.w .im {
		aspect-ratio: 4 / 3;
	}
	.im img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.ph {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font: italic 500 18px var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.4em;
		color: rgba(255, 255, 255, 0.6);
	}
	.fig figcaption {
		display: flex;
		gap: 10px;
		margin-top: 7px;
		font: 400 12px/1.5 var(--sans);
		letter-spacing: 0.06em;
		color: var(--mute);
	}
	.fig figcaption b {
		flex: none;
		font-weight: 600;
		color: var(--ink);
		letter-spacing: 0.14em;
	}
	.hint {
		margin-top: 18px;
		text-align: center;
		font: 500 11px/1 var(--sans);
		letter-spacing: 0.24em;
		color: var(--mute);
	}

	/* 地点：反白整版 */
	.venue {
		background: #2a2622;
		color: var(--paper);
	}
	.venue .kk {
		border-bottom-color: rgba(244, 241, 234, 0.5);
	}
	.venue .kk b {
		color: rgba(244, 241, 234, 0.55);
	}
	.venue .btn.red {
		border-color: var(--paper);
		background: var(--paper);
		color: var(--ink);
	}
	.venue .btn.line {
		border-color: rgba(244, 241, 234, 0.45);
	}
	.vn {
		font: 700 30px/1.35 var(--cn);
		letter-spacing: 0.04em;
	}
	.va {
		margin-top: 8px;
		font: 400 14px/1.7 var(--sans);
		letter-spacing: 0.06em;
		color: #cfc9bd;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 28px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 46px;
		padding: 0 22px;
		border: 1px solid currentColor;
		border-radius: 0;
		background: transparent;
		color: inherit;
		font: 600 14px/1 var(--sans);
		letter-spacing: 0.16em;
		text-decoration: none;
	}
	.btn.red {
		border-color: var(--red);
		background: var(--red);
		color: #fff;
	}
	.btn.ink {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--paper);
	}
	.btn:focus-visible {
		outline: 2px solid var(--red);
		outline-offset: 3px;
	}
	.btn:disabled {
		opacity: 0.6;
	}

	/* 读者回执 */
	.card {
		padding: 0;
		background: transparent;
	}
	.cut {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 22px;
		font: 400 12px/1 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
		white-space: nowrap;
	}
	.cut::before,
	.cut::after {
		content: '';
		flex: 1;
		border-top: 1px dashed var(--line);
	}
	form {
		display: grid;
		gap: 18px;
	}
	.f label {
		display: block;
		font: 500 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 10px 0;
		border: 0;
		border-bottom: 1px solid var(--ink);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: 400 16px/1.5 var(--cn);
		resize: none;
	}
	.f select {
		min-height: 46px;
		/* 仍是原生下拉（宾客回执的规定），只把系统箭头换成细线箭头 */
		-webkit-appearance: none;
		appearance: none;
		padding-right: 20px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23161513' stroke-width='1'/%3E%3C/svg%3E") right 2px center / 10px 6px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--red);
		box-shadow: 0 1px 0 var(--red);
	}
	.send {
		width: 100%;
		min-height: 52px;
		font-size: 15px;
		letter-spacing: 0.3em;
	}
	.ok {
		display: none;
		font: 700 20px/1.7 var(--cn);
		color: var(--red);
	}

	/* 封底 */
	footer {
		padding: 72px 22px 80px;
		border-top: 1px solid var(--ink);
		margin: 0 22px;
		padding-left: 0;
		padding-right: 0;
		text-align: center;
	}
	.see {
		font: italic 500 54px/1.05 var(--latin);
		font-feature-settings: 'lnum' 1;
	}
	.ft {
		margin-top: 18px;
		font: 700 17px/1.6 var(--cn);
		letter-spacing: 0.12em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.7 var(--sans);
		color: var(--mute);
		letter-spacing: 0.1em;
	}
	.printed {
		margin-top: 26px;
		font: 500 10px/1 var(--sans);
		letter-spacing: 0.3em;
		color: var(--mute);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: var(--mute);
		opacity: 0.8;
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}
	footer :global(.credit) {
		color: var(--mute);
	}

	/* 音乐 */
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
		.rs,
		.cv-tap {
			animation: none;
		}
		.rv,
		.pg {
			transition: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色。按 vw 算的尺寸换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #e4dfd4;
		}
		main {
			background: var(--paper);
			box-shadow: 0 0 40px rgba(22, 21, 19, 0.1);
		}
		#ed-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.cv-mast {
			font-size: 149px;
		}
		.cv-sub {
			top: calc(36px + 137px + env(safe-area-inset-top, 0px));
		}
	}
</style>
