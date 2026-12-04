<!--
  信封 · 蜡封请帖
  原稿：envelope.html。开屏动画在 src/lib/scripts/envelope.js，公共交互在 src/lib/scripts/invite.js。
  JS 运行时才加的 class（crack / open / rise / fade / in / stp / on / has / shown / lock / js）在 CSS 里写成 :global(...)。
-->
<script lang="ts" module>
	// 蜡封的不规则边缘：只算一次（原稿里的公式）
	let d = "";
	for (let i = 0; i < 120; i++) {
		const t = (i / 120) * Math.PI * 2;
		const r =
			45 +
			2.2 * Math.cos(9 * t + 0.6) +
			1.4 * Math.cos(5 * t + 2) +
			0.8 * Math.cos(17 * t);
		d +=
			(i ? "L" : "M") +
			(50 + r * Math.cos(t)).toFixed(1) +
			" " +
			(50 + r * Math.sin(t)).toFixed(1);
	}
	const SEAL_PATH = d + "Z";
</script>

<script lang="ts">
	import type { TemplateProps } from "./types";
	import { albumOptions, autoScrollAttr, normalize } from "./types";
	import Album from "./Album.svelte";
	import { fontCssUrls, withMedia } from "$lib/media";
	import { amapUrl, dateTexts, TONES } from "./format";
	import { ICONS } from "./icons";
	import { ICP_URL, icpNumber } from "$lib/site";
	import Credit from "./Credit.svelte";
	import inviteJs from "$lib/scripts/invite.js?url&no-inline";
	import coverJs from "$lib/scripts/envelope.js?url&no-inline";

	let {
		data: raw,
		invitationId = "",
		preview = false,
	}: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	const couple = $derived(`${data.groom} & ${data.bride}`);
	const sealText = $derived(
		data.seal || `${data.groom.slice(0, 1)}&${data.bride.slice(0, 1)}`,
	);
	/** 相册样式和参数来自 data.album（见 types.ts 的 AlbumConfig）；不填 = 原来的轮播，最多 4 张 */
	const album = $derived(albumOptions(data.album, 4));
	const gallery = $derived(data.gallery.slice(0, album.max));
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					"展信佳。",
					"我们要结婚了，",
					"想把这个好消息，",
					"亲手交到你手上。",
					"愿你能来，",
					"为我们的故事，",
					"添上最温柔的一笔。",
				],
	);

	const GAL_TONES = [TONES[0], TONES[1], TONES[2], TONES[5]];
	const ROT = [-2.5, 2, 1.5, -2];
	const fontLinks = fontCssUrls([
		"cormorant-garamond",
		"long-cang",
		"ma-shan-zheng",
		"noto-serif-sc",
	]);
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

{#snippet seal(txt: string)}
	{@const size = txt.length > 3 ? 20 : 26}
	<svg viewBox="0 0 100 100" aria-hidden="true">
		<path d={SEAL_PATH} fill="url(#wx)" />
		<circle
			cx="50"
			cy="50"
			r="33"
			fill="none"
			stroke="rgba(255,255,255,.3)"
			stroke-width="1.6"
		/>
		<circle
			cx="50"
			cy="50"
			r="30"
			fill="none"
			stroke="rgba(0,0,0,.22)"
			stroke-width="1"
		/>
		<text
			x="50.9"
			y="59.4"
			font-family="Ma Shan Zheng,Cormorant Garamond,serif"
			text-anchor="middle"
			font-style="italic"
			font-size={size}
			fill="rgba(60,10,16,.5)"
		>
			{txt}
		</text>
		<text
			x="50"
			y="58.5"
			font-family="Ma Shan Zheng,Cormorant Garamond,serif"
			text-anchor="middle"
			font-style="italic"
			font-size={size}
			fill="#FBE4DF"
		>
			{txt}
		</text>
	</svg>
{/snippet}

{#snippet photo(url: string | undefined, eager = false, style = "")}
	<div class={["pi", !url && "empty"]} {style}>
		{#if url}<img
				src={url}
				alt=""
				loading={eager ? "eager" : "lazy"}
				decoding="async"
				draggable="false"
			/>{/if}
	</div>
{/snippet}

<div
	class={["root", preview && "preview shown"]}
	data-autoscroll={autoScrollAttr(data.autoScroll, preview)}
>
	<svg width="0" height="0" style="position:absolute" aria-hidden="true">
		<defs>
			<radialGradient id="wx" cx="35%" cy="30%" r="85%">
				<stop offset="0" stop-color="#CF5A63" /><stop
					offset=".55"
					stop-color="#A3333F"
				/><stop offset="1" stop-color="#6F1E28" />
			</radialGradient>
		</defs>
	</svg>

	{#if !preview}
		<div id="cv" data-cover>
			<div
				class="env"
				id="env"
				role="button"
				tabindex="0"
				aria-label="轻触封蜡，拆开请柬"
			>
				<div class="eb"></div>
				<div class="letter">
					<div class="t">WEDDING INVITATION</div>
					<div class="n">
						<span>{data.groom}</span><i>&amp;</i><span>
							{data.bride}
						</span>
					</div>
				</div>
				<svg
					class="pk"
					viewBox="0 0 400 276"
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<path d="M0 0L200 160L400 0V276H0Z" fill="#EFE0CC" />
					<path
						d="M0 276L200 150L400 276"
						fill="none"
						stroke="rgba(120,90,60,.2)"
						stroke-width="1.2"
					/>
					<path
						d="M0 0L200 160L400 0"
						fill="none"
						stroke="rgba(120,90,60,.12)"
						stroke-width="1"
					/>
				</svg>
				<div class="to">To：亲爱的你</div>
				<div class="flap">
					<div class="ff"></div>
					<div class="fb"></div>
				</div>
				<div class="sl">
					<span class="sh l seal">{@render seal(sealText)}</span>
					<span class="sh r seal">{@render seal(sealText)}</span>
				</div>
			</div>
			<div class="hn">轻触封蜡，拆开我们的信</div>
		</div>

		<button
			class="mb"
			id="mb"
			type="button"
			aria-label="音乐"
			data-src={data.music || null}
		>
			<svg viewBox="0 0 24 24">
				<path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" />
			</svg>
		</button>
	{/if}

	<main>
		<section class="sheet s1 rv" style="--r:-.6deg">
			<div class="lb">Wedding Invitation</div>
			<div class="nm">
				<span>{data.groom}</span><i>&amp;</i><span>{data.bride}</span>
			</div>
			<div class="iv">诚挚邀请您参加我们的婚礼</div>
			<div class="ph2">{@render photo(data.coverPhoto, true)}</div>
			<div class="dt">{t.dateEn}</div>
			<div class="dz">{t.dateZh}</div>
			<span class="seal stk">{@render seal(sealText)}</span>
		</section>

		<section class="sheet hw rv" style="--r:.7deg">
			<div class="lb">A Letter to You</div>
			<p>亲爱的你：</p>
			{#each letter as line, i (i)}<p>{line}</p>{/each}
			<p class="sg">爱你的 {data.groom} &amp; {data.bride}</p>
		</section>

		<section
			class="sheet cd rv"
			style="--r:-.5deg"
			data-countdown={data.date}
		>
			<div class="pm"><span>{t.dateShort}</span><small>寄出</small></div>
			<div class="lb" style="text-align:left">Save the Date</div>
			<div class="d"><span data-cd="d">0</span><small>天</small></div>
			<div class="t">
				<b data-cd="h">00</b> : <b data-cd="m">00</b> :
				<b data-cd="s">00</b>
			</div>
		</section>

		{#if gallery.length}
			<section class="sheet rv" style="--r:.5deg">
				<div class="lb">Our Moments</div>
				<h2 class="h2">夹在信里的照片</h2>
				{#if album.style === 'carousel'}
				<div
					class="gal"
					data-carousel
					data-autoplay={album.autoplay}
					role="region"
					aria-label="夹在信里的照片，可左右滑动查看"
				>
					<div class="track" data-track>
						{#each gallery as p, i (i)}
							<figure class="slide" style="--r:{ROT[i]}deg">
								<div class="ph2">
									{@render photo(
										p.url,
										false,
										`--a:${GAL_TONES[i][0]};--b:${GAL_TONES[i][1]}`,
									)}
								</div>
								<figcaption>{p.caption ?? ""}</figcaption>
							</figure>
						{/each}
					</div>
					{#if gallery.length > 1}
						<button
							type="button"
							class="nav prev"
							data-prev
							aria-label="上一张"
						>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								{@html ICONS.chevronLeft}
							</svg>
						</button>
						<button
							type="button"
							class="nav next"
							data-next
							aria-label="下一张"
						>
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								{@html ICONS.chevronRight}
							</svg>
						</button>
						<div class="dots">
							{#each gallery as _, i (i)}<button
									type="button"
									data-dot
									aria-label="跳转到第 {i + 1} 张照片"
								></button>{/each}
						</div>
					{/if}
				</div>
				{:else}
					<Album photos={gallery} options={album} label="夹在信里的照片" theme="--al-ink:var(--ink);--al-muted:var(--mu);--al-accent:var(--wx);--al-card:#fffefb;--al-font:var(--hd)" />
				{/if}
			</section>
		{/if}

		<section class="sheet rv" style="--r:-.6deg">
			<div class="lb">When &amp; Where</div>
			<h2 class="h2">时间与地点</h2>
			<div class="card">
				<div class="l">DATE</div>
				<div class="v">{t.dateZh}</div>
				<div class="v">{t.timeZh}</div>
				<hr />
				<div class="l">VENUE</div>
				<div class="v">{data.venue}</div>
				<div class="a">{data.address}</div>
				<div class="bts">
					<a
						class="bt"
						href={amapUrl(data.address)}
						target="_blank"
						rel="noopener"
					>
						导航
					</a>
					<button class="bt" type="button" data-copy={data.address}>
						复制地址
					</button>
					{#if data.phoneBride}<a
							class="bt"
							href="tel:{data.phoneBride}"
						>
							联系新娘
						</a>{/if}
					{#if data.phoneGroom}<a
							class="bt"
							href="tel:{data.phoneGroom}"
						>
							联系新郎
						</a>{/if}
				</div>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="sheet pg rv" style="--r:.6deg">
				<div class="lb">Program</div>
				<h2 class="h2">当天流程</h2>
				<ul>
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time><i class="dots"></i><span
								class="x"
							>
								{s.title}
							</span>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="sheet rv" style="--r:-.4deg" id="rsvp">
				<div class="lb">R.S.V.P.</div>
				<h2 class="h2">请回信</h2>
				<form
					class="rp"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="ok"
					data-stamp-delay="550"
					data-ok-yes="{'{name}'}，信已收到！{t.M}月{t.D}日，我们等你"
					data-ok-no="{'{name}'}，谢谢告知，心意收到啦"
				>
					<input
						type="hidden"
						name="invitationId"
						value={invitationId}
					/>
					<div class="f">
						<label for="ev-n">NAME · 你的名字</label><input
							id="ev-n"
							name="name"
							type="text"
							maxlength="40"
							required
						/>
					</div>
					<div class="f">
						<label for="ev-c">GUESTS · 出席人数</label>
						<select id="ev-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f">
						<label for="ev-w">MESSAGE · 想说的话</label><textarea
							id="ev-w"
							name="message"
							rows="2"
							maxlength="500"></textarea>
					</div>
					<button class="sb seal" type="submit" aria-label="寄回回执">
						{@render seal("寄回")}
					</button>
				</form>
				<div id="ok" role="status">
					<span class="seal">{@render seal(sealText)}</span>
					<p data-ok-text></p>
				</div>
			</section>
		{/if}

		<section class="sheet end rv" style="--r:.5deg">
			<div class="rd">{@render photo(data.endPhoto)}</div>
			<h3>期待与你相见</h3>
			<div class="nn">{data.groom} &amp; {data.bride}</div>
			<div
				class="dz"
				style="color:var(--mu);font-size:14px;letter-spacing:.2em"
			>
				{t.dateZh}
			</div>
			<span class="seal sel">{@render seal(sealText)}</span>
		</section>
		<Credit show={data.credit} {preview} />
		{#if !preview && icp}
			<p class="icp">
				<a href={ICP_URL} target="_blank" rel="noopener noreferrer">
					{icp}
				</a>
			</p>
		{/if}
	</main>
</div>

<style>
	.root {
		--pp: #fffbf4;
		--ink: #3b2f2b;
		--mu: #8a766a;
		--wx: #a3333f;
		--gd: #b8935a;
		--ms: "Ma Shan Zheng", "Long Cang", "KaiTi", "STKaiti", cursive;
		--hd: "Long Cang", "Ma Shan Zheng", "KaiTi", "STKaiti", cursive;
		--lat: "Cormorant Garamond", "Noto Serif SC", serif;
		--sf: "Noto Serif SC", "Songti SC", "STSong", serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: #e6d6c8;
		color: var(--ink);
		font: 400 15px/2 var(--sf);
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
		position: relative;
		overflow-x: clip;
		padding: 18px 0 40px;
		background: repeating-linear-gradient(
				45deg,
				rgba(255, 255, 255, 0.14) 0 2px,
				transparent 2px 7px
			),
			linear-gradient(180deg, #f3e8de, #eadacd);
	}
	button,
	input,
	textarea,
	select {
		font: inherit;
		color: inherit;
	}
	button {
		cursor: pointer;
		border: 0;
		background: none;
	}
	:focus-visible {
		outline: 2px solid var(--wx);
		outline-offset: 3px;
	}
	.rv {
		opacity: 0;
		transform: translateY(34px) rotate(calc(var(--r, 0deg) * 1.8));
		transition:
			opacity 1s ease var(--d, 0s),
			transform 1s cubic-bezier(0.2, 0.9, 0.25, 1) var(--d, 0s);
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: rotate(var(--r, 0deg));
	}

	/* 信笺 */
	.sheet {
		position: relative;
		margin: 26px 14px;
		padding: 44px 26px;
		background: radial-gradient(
				circle at 20% 10%,
				rgba(255, 255, 255, 0.7),
				transparent 50%
			),
			var(--pp);
		box-shadow:
			0 1px 2px rgba(60, 40, 30, 0.14),
			0 14px 30px rgba(60, 40, 30, 0.13);
	}
	.sheet::before {
		content: "";
		position: absolute;
		inset: 10px;
		border: 1px solid rgba(184, 147, 90, 0.55);
		pointer-events: none;
	}
	.lb {
		font: 500 13px var(--lat);
		letter-spacing: 0.4em;
		color: var(--gd);
		text-transform: uppercase;
	}
	.h2 {
		font: 400 34px/1.3 var(--ms);
		margin: 4px 0 26px;
	}
	.pi {
		position: relative;
		overflow: hidden;
		background:
			radial-gradient(
				ellipse at 70% 25%,
				rgba(255, 255, 255, 0.55),
				transparent 60%
			),
			linear-gradient(160deg, var(--a, #eedfcb), var(--b, #d0b59b))
				center/cover;
	}
	.pi img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.pi.empty::after {
		content: "PHOTO";
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		font: 500 14px var(--lat);
		letter-spacing: 0.4em;
		color: rgba(255, 255, 255, 0.85);
	}
	.ph2 {
		position: relative;
		padding: 8px;
		background: #fff;
		box-shadow: 0 6px 14px rgba(60, 40, 30, 0.16);
	}
	.ph2::before,
	.ph2::after {
		content: "";
		position: absolute;
		z-index: 1;
		width: 26px;
		height: 26px;
		background: linear-gradient(135deg, #d8b87c, #a98450);
	}
	.ph2::before {
		left: -3px;
		top: -3px;
		clip-path: polygon(0 0, 100% 0, 0 100%);
	}
	.ph2::after {
		right: -3px;
		bottom: -3px;
		clip-path: polygon(100% 0, 100% 100%, 0 100%);
	}
	.seal {
		display: block;
	}
	.seal svg {
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 3px 4px rgba(80, 20, 25, 0.35));
	}

	/* 开屏：蜡封信封 */
	#cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 40px;
		cursor: pointer;
		background: radial-gradient(circle at 50% 40%, #f9efe6, #ead8ca);
		transition: opacity 1s ease;
	}
	#cv:global(.fade) {
		opacity: 0;
		pointer-events: none;
	}
	.env {
		position: relative;
		width: min(88vw, 420px);
		aspect-ratio: 1.45/1;
		perspective: 1300px;
		animation: envin 1.2s cubic-bezier(0.2, 0.9, 0.25, 1.1) both;
		outline: none;
		transition: transform 1s ease;
	}
	@keyframes envin {
		from {
			opacity: 0;
			transform: translateY(40px) scale(0.94);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	#cv:global(.fade) .env {
		transform: translateY(40px) scale(0.94);
	}
	.eb {
		position: absolute;
		inset: 0;
		background: #e7d6c1;
		border-radius: 3px;
		box-shadow: 0 20px 44px rgba(70, 45, 35, 0.25);
	}
	.letter {
		position: absolute;
		left: 5%;
		width: 90%;
		top: 9%;
		height: 86%;
		z-index: 1;
		background: var(--pp);
		padding: 20px 16px;
		text-align: center;
		box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
		transition: transform 1.3s cubic-bezier(0.4, 0, 0.2, 1);
	}
	.letter::before {
		content: "";
		position: absolute;
		inset: 6px;
		border: 1px solid rgba(184, 147, 90, 0.5);
	}
	.letter .t {
		font: 500 12px var(--lat);
		letter-spacing: 0.35em;
		color: var(--gd);
	}
	.letter .n {
		margin-top: 6px;
		font: 400 30px/1.25 var(--ms);
	}
	.letter .n i {
		font: italic 500 22px var(--lat);
		color: var(--wx);
		padding: 0 6px;
	}
	#cv:global(.rise) .letter {
		transform: translateY(-64%);
	}
	.pk {
		position: absolute;
		inset: 0;
		z-index: 3;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.to {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 11%;
		z-index: 3;
		text-align: center;
		font: 400 24px var(--hd);
		color: var(--mu);
	}
	.flap {
		position: absolute;
		left: 0;
		top: 0;
		width: 100%;
		height: 58%;
		z-index: 4;
		transform-origin: top center;
		transform-style: preserve-3d;
		transition: transform 1s cubic-bezier(0.5, 0, 0.3, 1);
	}
	.flap div {
		position: absolute;
		inset: 0;
		clip-path: polygon(0 0, 100% 0, 50% 100%);
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.ff {
		background: linear-gradient(180deg, #f6ebdc, #ebdcc7);
	}
	.flap .fb {
		transform: rotateX(180deg);
		clip-path: polygon(0 100%, 100% 100%, 50% 0);
		background:
			radial-gradient(
					circle,
					rgba(255, 255, 255, 0.6) 2px,
					transparent 3px
				)
				0 0/16px 16px,
			#e2b5ae;
	}
	#cv:global(.open) .flap {
		transform: rotateX(180deg);
		z-index: 0;
		transition:
			transform 1s cubic-bezier(0.5, 0, 0.3, 1),
			z-index 0s 0.5s;
	}
	.sl {
		position: absolute;
		left: 50%;
		top: 58%;
		width: 23%;
		aspect-ratio: 1;
		transform: translate(-50%, -50%);
		z-index: 6;
		animation: beat 2.2s ease-in-out 1.4s infinite;
	}
	@keyframes beat {
		50% {
			transform: translate(-50%, -50%) scale(1.07);
		}
	}
	.sh {
		position: absolute;
		inset: 0;
		transition:
			transform 0.8s cubic-bezier(0.3, 0.7, 0.3, 1),
			opacity 0.7s ease;
	}
	.sh.l {
		clip-path: polygon(0 0, 52% 0, 46% 30%, 54% 60%, 48% 100%, 0 100%);
	}
	.sh.r {
		clip-path: polygon(
			52% 0,
			100% 0,
			100% 100%,
			48% 100%,
			54% 60%,
			46% 30%
		);
	}
	#cv:global(.crack) .sl {
		animation: none;
	}
	#cv:global(.crack) .sh.l {
		transform: translate(-30%, 40%) rotate(-26deg);
		opacity: 0;
	}
	#cv:global(.crack) .sh.r {
		transform: translate(30%, 46%) rotate(22deg);
		opacity: 0;
	}
	.hn {
		font: 400 25px var(--hd);
		color: var(--mu);
		opacity: 0;
		animation:
			fi 1s ease 1.4s forwards,
			bob 2.4s ease-in-out 2.4s infinite;
	}
	#cv:global(.crack) .hn {
		animation: none;
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes fi {
		to {
			opacity: 1;
		}
	}
	@keyframes bob {
		50% {
			transform: translateY(-5px);
		}
	}

	/* 第一页 */
	.s1 .nm {
		font: 400 clamp(60px, 20vw, 82px) / 1.08 var(--ms);
		margin: 6px 0 4px;
	}
	.s1 .nm i {
		display: inline-block;
		font: italic 500 36px var(--lat);
		color: var(--wx);
		margin: 0 10px;
		vertical-align: middle;
	}
	.s1 .iv {
		font-size: 15px;
		letter-spacing: 0.3em;
		color: var(--mu);
	}
	.s1 .ph2 {
		margin: 28px 0 0 auto;
		width: 78%;
	}
	.s1 .pi {
		aspect-ratio: 4/5;
	}
	.s1 .dt {
		margin-top: 22px;
		font: 500 28px var(--lat);
		letter-spacing: 0.14em;
	}
	.s1 .dz {
		font-size: 14px;
		color: var(--mu);
		letter-spacing: 0.2em;
	}
	.s1 .stk {
		position: absolute;
		left: 30px;
		bottom: 108px;
		width: 92px;
		height: 92px;
		transform: rotate(-12deg);
		z-index: 2;
	}

	/* 邀请信 */
	.hw p {
		font: 400 25px/36px var(--hd);
		color: #35405e;
	}
	.hw .sg {
		margin-top: 18px;
		text-align: right;
		font-size: 28px;
		color: var(--wx);
	}

	/* 倒计时 */
	.cd {
		text-align: center;
	}
	.cd .d {
		font: 500 clamp(100px, 32vw, 132px) / 1 var(--lat);
		color: var(--wx);
		margin-top: 4px;
	}
	.cd .d small {
		font: 400 32px var(--ms);
		color: var(--ink);
		margin-left: 6px;
	}
	.cd .t {
		font: 500 24px var(--lat);
		letter-spacing: 0.1em;
	}
	.cd .t b {
		font-size: 32px;
		margin: 0 2px;
	}
	.pm {
		position: absolute;
		right: 22px;
		top: 26px;
		width: 96px;
		height: 96px;
		border-radius: 50%;
		border: 2px solid rgba(163, 51, 64, 0.5);
		display: grid;
		place-content: center;
		text-align: center;
		transform: rotate(14deg);
		color: rgba(163, 51, 64, 0.65);
		font: 500 22px/1.15 var(--lat);
	}
	.pm::before {
		content: "";
		position: absolute;
		inset: 5px;
		border-radius: 50%;
		border: 1px dashed rgba(163, 51, 64, 0.45);
	}
	.pm small {
		font: 400 12px var(--sf);
		letter-spacing: 0.2em;
	}

	/* 照片轮播 */
	.gal {
		position: relative;
		margin: 0 -14px;
		overflow: hidden;
	}
	.track {
		position: relative;
		display: flex;
		gap: 16px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding: 14px calc(50% - 105px) 16px;
		-webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.slide {
		flex: none;
		width: 210px;
		scroll-snap-align: center;
		transform: rotate(var(--r, 0deg));
		transition:
			transform 0.45s,
			opacity 0.45s;
	}
	.gal:global(.js) .slide {
		opacity: 0.5;
		transform: rotate(var(--r, 0deg)) scale(0.88);
	}
	.gal:global(.js) .slide:global(.on) {
		opacity: 1;
		transform: rotate(calc(var(--r, 0deg) * 0.5)) scale(1);
	}
	.gal .pi {
		aspect-ratio: 3/4;
	}
	.gal figcaption {
		margin-top: 12px;
		text-align: center;
		font: 400 22px var(--hd);
		color: var(--mu);
	}
	.nav {
		position: absolute;
		top: calc(50% - 20px);
		z-index: 2;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		margin-top: -19px;
		border-radius: 50%;
		border: 1px solid var(--gd);
		background: rgba(255, 251, 244, 0.92);
		color: var(--wx);
		box-shadow: 0 4px 10px rgba(60, 40, 30, 0.14);
	}
	.nav svg {
		width: 18px;
		height: 18px;
	}
	.prev {
		left: 8px;
	}
	.next {
		right: 8px;
	}
	.dots {
		display: flex;
		justify-content: center;
		gap: 8px;
		margin-top: 6px;
	}
	.dots button {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--gd);
		opacity: 0.35;
		transition:
			opacity 0.25s,
			transform 0.25s;
	}
	.dots button:global(.on) {
		background: var(--wx);
		opacity: 1;
		transform: scale(1.25);
	}

	/* 时间地点 */
	.card {
		position: relative;
		padding: 28px 22px;
		border: 1px solid var(--gd);
		outline: 1px solid rgba(184, 147, 90, 0.4);
		outline-offset: 4px;
	}
	.card .l {
		font: 500 12px var(--lat);
		letter-spacing: 0.4em;
		color: var(--gd);
	}
	.card .v {
		font: 600 19px/1.8 var(--sf);
		letter-spacing: 0.06em;
	}
	.card .a {
		font-size: 14px;
		color: var(--mu);
		line-height: 1.8;
	}
	.card hr {
		border: 0;
		border-top: 1px dotted var(--gd);
		margin: 18px 0;
	}
	.bts {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 16px;
	}
	.bt {
		display: inline-block;
		padding: 4px 22px;
		border: 1px solid var(--gd);
		border-radius: 99px;
		font: 400 14px var(--sf);
		letter-spacing: 0.2em;
		color: var(--ink);
		text-decoration: none;
		background: transparent;
		transition:
			background 0.2s,
			color 0.2s;
	}
	.bt:hover {
		background: var(--gd);
		color: #fff;
	}

	/* 流程 */
	.pg ul {
		padding: 0;
	}
	.pg li {
		list-style: none;
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 6px 0;
	}
	.pg time {
		font: 500 24px var(--lat);
		color: var(--wx);
	}
	.pg .dots {
		flex: 1;
		border-bottom: 2px dotted #cdbba8;
		transform: translateY(-5px);
	}
	.pg span.x {
		font: 600 17px var(--sf);
		letter-spacing: 0.2em;
	}

	/* 回信 */
	.rp {
		border-top: 2px dotted var(--gd);
		margin-top: -6px;
		padding-top: 34px;
	}
	.rp .f {
		margin-bottom: 16px;
	}
	.rp label {
		display: block;
		font: 500 12px var(--lat);
		letter-spacing: 0.35em;
		color: var(--gd);
	}
	.rp input,
	.rp textarea,
	.rp select {
		width: 100%;
		border: 0;
		border-bottom: 1px solid var(--ink);
		background: transparent;
		font: 400 24px var(--hd);
		color: #35405e;
		padding: 2px 0 4px;
		border-radius: 0;
		outline: none;
		resize: none;
	}
	.rp input:focus,
	.rp textarea:focus,
	.rp select:focus {
		border-color: var(--wx);
	}
	.sb {
		position: relative;
		width: 86px;
		height: 86px;
		margin: 10px 0 0 auto;
		display: block;
		transition: transform 0.2s;
	}
	.sb:hover {
		transform: scale(1.05);
	}
	.sb:global(.stp) {
		animation: stamp 0.5s cubic-bezier(0.3, 0.8, 0.3, 1.2);
	}
	@keyframes stamp {
		0% {
			transform: scale(1.6);
			opacity: 0.4;
		}
		100% {
			transform: scale(1);
		}
	}
	#ok {
		display: none;
		text-align: center;
	}
	#ok .seal {
		width: 90px;
		height: 90px;
		margin: 0 auto 12px;
		animation: stamp 0.6s cubic-bezier(0.3, 0.8, 0.3, 1.2) both;
	}
	#ok p {
		font: 400 26px/1.6 var(--hd);
		color: #35405e;
	}

	/* 结尾 */
	.end {
		text-align: center;
	}
	.end .rd {
		width: 128px;
		height: 128px;
		margin: 0 auto 22px;
		border-radius: 50%;
		overflow: hidden;
		box-shadow:
			0 0 0 5px #fff,
			0 0 0 6px var(--gd),
			0 8px 18px rgba(60, 40, 30, 0.2);
	}
	.end .rd .pi {
		width: 100%;
		height: 100%;
	}
	.end h3 {
		font: 400 38px var(--ms);
	}
	.end .nn {
		font: 400 26px var(--hd);
		color: var(--mu);
	}
	.end .sel {
		width: 74px;
		height: 74px;
		margin: 22px auto 0;
	}
	.icp {
		padding: 8px 0 24px;
		text-align: center;
		font-size: 11px;
		letter-spacing: 0.1em;
		color: var(--mu);
		opacity: 0.75;
	}
	.icp a {
		color: inherit;
		text-decoration: none;
	}
	.icp a:hover {
		text-decoration: underline;
	}

	.mb {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: max(14px, calc(50% - 226px));
		z-index: 50;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid var(--gd);
		background: rgba(255, 251, 244, 0.9);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--wx);
	}
	.mb:global(.on) svg {
		animation: sp 3s linear infinite;
	}
	@keyframes sp {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		* {
			animation: none !important;
			transition: none !important;
		}
		.rv {
			opacity: 1;
			transform: rotate(var(--r, 0deg));
		}
		.hn {
			opacity: 1;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		#cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
