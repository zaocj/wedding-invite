<!--
  拍立得 · 手帐风请帖
  原稿：polaroid.html。样式基本原样保留；所有文字/照片/日期都来自 props.data。
  需要 JS 的部分在 src/lib/scripts/invite.js（公共）和 src/lib/scripts/polaroid.js（开屏）。
  注意：JS 运行时才加上的 class（in / go / on / has / shown / lock / js）在 CSS 里必须写成 :global(...)，
  否则会被 Svelte 当成“没用到的选择器”删掉。
-->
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
	import coverJs from "$lib/scripts/polaroid.js?url&no-inline";

	let {
		data: raw,
		invitationId = "",
		preview = false,
	}: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	const couple = $derived(`${data.groom} & ${data.bride}`);
	/** 相册样式和参数来自 data.album（见 types.ts 的 AlbumConfig）；不填 = 原来的轮播，最多 6 张 */
	const album = $derived(albumOptions(data.album, 6));
	const wall = $derived(data.gallery.slice(0, album.max));
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					"我们要结婚啦！",
					"想把这件最开心的事，",
					"第一个告诉你。",
					"那天，请来做我们",
					"手帐里最重要的一页。",
				],
	);

	// 照片墙每张的胶带样式 / 角度（来自原稿）
	const TAPES = ["", "m", "y", "s", "m", ""];
	const ROT = [-4, 3, -2, 5, -3, 2];
	const TILT = [-5, 4, -3, 5, -4, 3];
	const fontLinks = fontCssUrls([
		"caveat",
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
		<symbol id="st" viewBox="0 0 24 24">
			<path
				d="M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7z"
			/>
		</symbol>
		<symbol id="ht" viewBox="0 0 24 24">
			<path
				d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"
			/>
		</symbol>
	</svg>

	{#if !preview}
		<div id="cv" data-cover>
			<div
				class="bk"
				id="bk"
				role="button"
				tabindex="0"
				aria-label="轻触，翻开我们的手帐"
			>
				<div class="pol cp">
					<i class="tp"></i>
					{@render photo(data.coverPhoto, true)}
					<div class="cap">{data.groom} &amp; {data.bride}</div>
				</div>
				<div class="ct">轻触，翻开我们的手帐</div>
			</div>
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
		<section class="hero">
			<div class="wa rv" style="--r:-3deg;--d:.45s">SAVE THE DATE</div>
			<h1 class="ttl rv" style="--r:-4deg;--d:.65s">
				我们<br />结婚啦
				<svg
					viewBox="0 0 250 14"
					fill="none"
					stroke="currentColor"
					stroke-width="4"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M3 9C50 2 100 13 150 6s70 3 97 0" />
				</svg>
			</h1>
			<div class="pol hp rv" style="--r:3deg;--d:.9s">
				<i class="tp m"></i>
				{@render photo(data.coverPhoto, true)}
				<div class="cap">{data.groom} &amp; {data.bride}</div>
			</div>
			<div class="stk rv" style="--r:-9deg;--d:1.2s">
				<b>{t.dateShort}</b><span>{t.yearWk}</span>
			</div>
			<svg
				class="dd"
				style="right:20px;top:46px;width:30px;color:#E8B84A"
				viewBox="0 0 24 24"
			>
				<use href="#st" />
			</svg>
			<svg
				class="dd"
				style="left:44%;top:150px;width:20px;color:var(--bl)"
				viewBox="0 0 24 24"
			>
				<use href="#st" />
			</svg>
			<svg
				class="dd"
				style="left:30px;top:56%;width:26px;color:var(--rd)"
				viewBox="0 0 24 24"
			>
				<use href="#ht" />
			</svg>
			<svg
				class="dd"
				style="right:24px;bottom:104px;width:22px;color:#E8B84A"
				viewBox="0 0 24 24"
			>
				<use href="#st" />
			</svg>
			<div class="hint">往下翻，看看我们的故事</div>
		</section>

		<section class="sec">
			<div class="note rv" style="--r:-1.4deg">
				<i class="tp s" style="--tr:3deg"></i>
				<svg
					class="clip"
					viewBox="0 0 30 70"
					fill="none"
					stroke="currentColor"
					stroke-width="3"
					stroke-linecap="round"
					aria-hidden="true"
				>
					<path d="M8 24V52a7 7 0 0 0 14 0V14a11 11 0 0 0-22 0v34" />
				</svg>
				<div class="nt">
					<p>亲爱的你：</p>
					{#each letter as line, i (i)}<p>{line}</p>{/each}
					<p class="sg">{data.groom} &amp; {data.bride}</p>
				</div>
			</div>
		</section>

		<section class="sec" style="padding-top:20px">
			<div class="sn rv" style="--r:2deg" data-countdown={data.date}>
				<i class="tp y" style="--tr:-6deg"></i>
				<div class="t1">距离婚礼还有</div>
				<div class="d"><span data-cd="d">0</span><small>天</small></div>
				<div class="t2">
					<b data-cd="h">00</b> 时 <b data-cd="m">00</b> 分
					<b data-cd="s">00</b> 秒
				</div>
			</div>
		</section>

		{#if wall.length}
			<section class="sec">
				<h2 class="h2 rv" style="--r:-2deg">我们的小故事</h2>
				{#if album.style === 'carousel'}
				<div
					class="gal rv"
					data-carousel
					data-autoplay={album.autoplay}
					role="region"
					aria-label="我们的小故事相册，可左右滑动查看"
				>
					<div class="track" data-track>
						{#each wall as p, i (i)}
							<div class="slide" style="--r:{ROT[i]}deg">
								<div class="pol">
									<i
										class={["tp", TAPES[i]]}
										style="--tr:{TILT[i]}deg"
									></i>
									{@render photo(
										p.url,
										false,
										`--a:${TONES[i % 6][0]};--b:${TONES[i % 6][1]}`,
									)}
									<div class="cap">{p.caption ?? ""}</div>
								</div>
							</div>
						{/each}
					</div>
					{#if wall.length > 1}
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
							{#each wall as _, i (i)}<button
									type="button"
									data-dot
									aria-label="跳转到第 {i + 1} 张照片"
								></button>{/each}
						</div>
					{/if}
				</div>
				{:else}
					<Album photos={wall} options={album} label="我们的小故事" theme="--al-ink:var(--ink);--al-muted:var(--mu);--al-accent:var(--rd);--al-card:var(--wh);--al-font:var(--hd)" />
				{/if}
			</section>
		{/if}

		<section class="sec">
			<h2 class="h2 rv" style="--r:-2deg">时间 &amp; 地点</h2>
			<div class="tk rv" style="--r:1.2deg">
				<div class="stp">
					<span>{t.dateShort}</span><small>不见不散</small>
				</div>
				<div class="l">婚礼时间</div>
				<div class="v">{t.dateZh}</div>
				<div class="v">{t.timeZh}</div>
				<hr />
				<div class="l">婚礼地点</div>
				<div class="v">{data.venue}</div>
				<div class="a">{data.address}</div>
				<div class="bts">
					<a
						class="bt"
						href={amapUrl(data.address)}
						target="_blank"
						rel="noopener"
					>
						导航去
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
			<section class="sec" style="padding-top:20px">
				<h2 class="h2 rv" style="--r:-2deg">当天小清单</h2>
				<ul class="todo rv" style="--r:-.8deg">
					{#each data.schedule as s, i (i)}
						<li class="rv" style="--d:{i * 0.25}s">
							<span class="ck">
								<svg viewBox="0 0 30 30">
									<path pathLength="1" d="M5 16l7 7L26 5" />
								</svg>
							</span>
							<time>{s.time}</time><span>{s.title}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="sec" style="padding-top:20px" id="rsvp">
				<form
					class="card rv"
					style="--r:.8deg"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="ok"
					data-ok-yes="{'{name}'}，收到！{t.M}月{t.D}日，我们等你"
					data-ok-no="{'{name}'}，谢谢告知，心意收到啦"
				>
					<input
						type="hidden"
						name="invitationId"
						value={invitationId}
					/>
					<div class="sq">
						<svg viewBox="0 0 24 24" fill="currentColor">
							<use href="#ht" />
						</svg>
					</div>
					<h3>寄一张回执给我们</h3>
					<div class="f">
						<label for="pl-n">你的名字</label><input
							id="pl-n"
							name="name"
							type="text"
							maxlength="40"
							required
						/>
					</div>
					<div class="f">
						<label for="pl-c">出席人数</label>
						<select id="pl-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f">
						<label for="pl-w">想对我们说的话</label><textarea
							id="pl-w"
							name="message"
							rows="2"
							maxlength="500"></textarea>
					</div>
					<button class="stm" type="submit">寄出回执</button>
					<div id="ok" role="status">
						<span class="big">已收到</span>
						<p data-ok-text></p>
					</div>
				</form>
			</section>
		{/if}

		<section class="end">
			<div class="pol rv" style="--r:-2deg">
				<i class="tp"></i>
				{@render photo(data.endPhoto)}
				<div class="cap">to be continued...</div>
			</div>
			<div class="big rv" style="--d:.2s">
				{data.groom} &amp; {data.bride}
			</div>
			<p class="rv" style="--d:.3s">{t.dateZh}</p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp">
					<a href={ICP_URL} target="_blank" rel="noopener noreferrer">
						{icp}
					</a>
				</p>
			{/if}
		</section>
	</main>
</div>

<style>
	.root {
		--pp: #f7f0e4;
		--wh: #fffefb;
		--ink: #3a322b;
		--mu: #7b6d5f;
		--rd: #d4574b;
		--bl: #2f4b7c;
		--hd: "Long Cang", "Ma Shan Zheng", "KaiTi", "STKaiti", cursive;
		--ms: "Ma Shan Zheng", "Long Cang", "KaiTi", "STKaiti", cursive;
		--lat: "Caveat", "Long Cang", cursive;
		--sf: "Noto Serif SC", "Songti SC", serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: #e9dfcf;
		color: var(--ink);
		font: 400 15px/2 var(--sf);
		letter-spacing: 0.04em;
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
		background:
			linear-gradient(rgba(139, 115, 85, 0.09) 1px, transparent 1px) 0 0/26px
				26px,
			linear-gradient(
					90deg,
					rgba(139, 115, 85, 0.09) 1px,
					transparent 1px
				)
				0 0/26px 26px,
			var(--pp);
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
		outline: 2px solid var(--bl);
		outline-offset: 3px;
	}
	.sec {
		position: relative;
		padding: 72px 22px;
	}
	.h2 {
		font: 400 36px/1.3 var(--ms);
		transform: rotate(-2deg);
		display: inline-block;
		margin-bottom: 34px;
		position: relative;
	}
	.h2::after {
		content: "";
		position: absolute;
		left: -4px;
		right: -8px;
		bottom: -4px;
		height: 8px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 8' preserveAspectRatio='none'%3E%3Cpath d='M0 5C14 1 22 8 38 4S66 1 80 5s14 0 20-2' fill='none' stroke='%23D4574B' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E")
			center/100% 100% no-repeat;
	}
	.rv {
		opacity: 0;
		transform: translateY(30px) rotate(calc(var(--r, 0deg) * 2.2));
		transition:
			opacity 0.9s ease var(--d, 0s),
			transform 0.9s cubic-bezier(0.2, 0.9, 0.25, 1.1) var(--d, 0s);
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: rotate(var(--r, 0deg));
	}

	/* 拍立得 + 胶带 */
	.pol {
		position: relative;
		background: var(--wh);
		padding: 10px 10px 44px;
		box-shadow:
			0 10px 20px rgba(80, 60, 40, 0.18),
			0 1px 2px rgba(0, 0, 0, 0.12);
	}
	.pi {
		position: relative;
		aspect-ratio: 1/1;
		overflow: hidden;
		background:
			radial-gradient(
				ellipse at 70% 25%,
				rgba(255, 255, 255, 0.5),
				transparent 60%
			),
			linear-gradient(160deg, var(--a, #ebd9c4), var(--b, #c9ae92))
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
		font: 500 18px var(--lat);
		letter-spacing: 0.3em;
		color: rgba(255, 255, 255, 0.85);
	}
	.cap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 8px;
		text-align: center;
		font: 400 21px/1.5 var(--hd);
		color: var(--ink);
	}
	.tp {
		position: absolute;
		left: 50%;
		top: -13px;
		width: 88px;
		height: 27px;
		margin-left: -44px;
		z-index: 1;
		transform: rotate(var(--tr, -4deg));
		background: rgba(243, 201, 192, 0.82);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
		clip-path: polygon(
			2% 0,
			98% 0,
			100% 14%,
			97% 28%,
			100% 42%,
			97% 56%,
			100% 70%,
			97% 84%,
			100% 100%,
			2% 100%,
			0 86%,
			3% 72%,
			0 58%,
			3% 44%,
			0 30%,
			3% 16%
		);
	}
	.tp.m {
		background: rgba(207, 227, 212, 0.88);
	}
	.tp.y {
		background: rgba(246, 227, 161, 0.88);
	}
	.tp.s {
		background: repeating-linear-gradient(
			45deg,
			rgba(176, 200, 225, 0.85) 0 7px,
			rgba(255, 255, 255, 0.7) 7px 14px
		);
	}

	/* 开屏：翻开手帐 */
	#cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		perspective: 1800px;
		pointer-events: auto;
	}
	#cv:global(.go) {
		pointer-events: none;
	}
	.bk {
		position: absolute;
		inset: 0;
		transform-origin: left center;
		cursor: pointer;
		outline: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 34px;
		background:
			linear-gradient(rgba(139, 115, 85, 0.1) 1px, transparent 1px) 0 0/26px
				26px,
			linear-gradient(90deg, rgba(139, 115, 85, 0.1) 1px, transparent 1px)
				0 0/26px 26px,
			#efe3cf;
		box-shadow: inset -14px 0 24px rgba(0, 0, 0, 0.07);
		transition:
			transform 1.6s cubic-bezier(0.65, 0, 0.25, 1),
			opacity 0.4s ease 1.2s;
	}
	.bk::before {
		content: "";
		position: absolute;
		left: 16px;
		top: 18px;
		bottom: 18px;
		border-left: 3px dashed #b9a68f;
	}
	#cv:global(.go) .bk {
		transform: rotateY(-122deg);
		opacity: 0;
	}
	.cp {
		width: min(64%, 260px);
		transform: rotate(-3deg);
		animation: drop 1.1s cubic-bezier(0.2, 0.9, 0.25, 1.15) both;
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-70px) rotate(10deg);
		}
		to {
			opacity: 1;
			transform: rotate(-3deg);
		}
	}
	.cp .pi {
		aspect-ratio: 4/5;
		animation: dev 3s ease-out 0.5s both;
	}
	@keyframes dev {
		from {
			filter: brightness(0.1) grayscale(1) blur(4px);
		}
		60% {
			filter: brightness(0.7) grayscale(0.6) blur(1px);
		}
		to {
			filter: none;
		}
	}
	.cp .cap {
		opacity: 0;
		animation: fi 1.2s ease 2.2s forwards;
	}
	@keyframes fi {
		to {
			opacity: 1;
		}
	}
	.ct {
		font: 400 24px var(--hd);
		color: var(--mu);
		opacity: 0;
		animation:
			fi 1s ease 2.8s forwards,
			bob 2.4s ease-in-out 3.8s infinite;
	}
	@keyframes bob {
		50% {
			transform: translateY(-5px);
		}
	}

	/* 首屏 */
	.hero {
		position: relative;
		padding: 64px 22px 84px;
		min-height: 100vh;
		min-height: 100svh;
		overflow: hidden;
	}
	.wa {
		display: inline-block;
		padding: 3px 18px;
		background: repeating-linear-gradient(
			45deg,
			rgba(243, 201, 192, 0.85) 0 8px,
			rgba(255, 255, 255, 0.65) 8px 16px
		);
		font: 700 22px var(--lat);
		letter-spacing: 0.1em;
		color: var(--ink);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
	}
	.ttl {
		margin: 20px 0 0;
		font: 400 clamp(58px, 19vw, 78px) / 1.1 var(--ms);
		transform: rotate(-4deg);
		transform-origin: left;
		position: relative;
	}
	.ttl svg {
		display: block;
		width: 250px;
		height: 14px;
		margin-top: 2px;
		color: var(--rd);
	}
	.hp {
		width: 74%;
		margin: 26px 0 0 auto;
	}
	.hp .pi {
		aspect-ratio: 4/5;
	}
	.stk {
		position: absolute;
		left: 22px;
		bottom: 150px;
		width: 116px;
		height: 116px;
		border-radius: 50%;
		background: var(--wh);
		border: 2px dashed var(--rd);
		display: grid;
		place-content: center;
		text-align: center;
		box-shadow: 0 6px 14px rgba(80, 60, 40, 0.18);
		color: var(--rd);
	}
	.stk b {
		font: 700 40px/1 var(--lat);
	}
	.stk span {
		font: 700 17px var(--lat);
		letter-spacing: 0.1em;
		color: var(--ink);
	}
	.dd {
		position: absolute;
		fill: currentColor;
	}
	.hint {
		margin-top: 34px;
		font: 400 24px var(--hd);
		color: var(--mu);
		animation: bob 2.2s ease-in-out infinite;
	}

	/* 邀请信 */
	.note {
		position: relative;
		background: #fffefa;
		padding: 34px 20px 30px 58px;
		box-shadow: 0 10px 22px rgba(80, 60, 40, 0.16);
		background-image: repeating-linear-gradient(
			transparent 0 33px,
			#cfddeb 33px 34px
		);
		background-position: 0 12px;
	}
	.note::before {
		content: "";
		position: absolute;
		left: 44px;
		top: 0;
		bottom: 0;
		width: 2px;
		background: #edb3ac;
	}
	.nt p {
		font: 400 23px/34px var(--hd);
		color: var(--bl);
		letter-spacing: 0.06em;
	}
	.nt .sg {
		margin-top: 20px;
		text-align: right;
		font-size: 27px;
	}
	.clip {
		position: absolute;
		right: 26px;
		top: -22px;
		width: 30px;
		height: 70px;
		color: #9aa3ad;
	}

	/* 倒计时便利贴 */
	.sn {
		position: relative;
		width: 88%;
		margin: 0 auto;
		padding: 30px 20px 26px;
		text-align: center;
		background: #fbe9a6;
		box-shadow: 0 12px 22px rgba(80, 60, 40, 0.18);
	}
	.sn::after {
		content: "";
		position: absolute;
		right: 0;
		bottom: 0;
		width: 34px;
		height: 34px;
		background: linear-gradient(
			135deg,
			transparent 50%,
			rgba(0, 0, 0, 0.1) 50%,
			#efd98a 52%
		);
	}
	.sn .t1 {
		font: 400 26px var(--hd);
	}
	.sn .d {
		font: 700 clamp(92px, 30vw, 120px) / 0.95 var(--lat);
		color: var(--rd);
		margin: 4px 0;
	}
	.sn .d small {
		font: 400 32px var(--hd);
		color: var(--ink);
		margin-left: 6px;
	}
	.sn .t2 {
		font: 400 25px var(--hd);
	}
	.sn .t2 b {
		font: 700 30px var(--lat);
		color: var(--bl);
	}

	/* 相册轮播（拍立得卡片） */
	.gal {
		position: relative;
		margin: 0 -22px;
	}
	.track {
		position: relative;
		display: flex;
		gap: 18px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding: 26px calc(50% - 125px) 22px;
		-webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.slide {
		flex: none;
		width: 250px;
		scroll-snap-align: center;
		transform: rotate(var(--r, 0deg));
		transition:
			transform 0.45s cubic-bezier(0.2, 0.9, 0.25, 1.1),
			opacity 0.45s;
	}
	.gal:global(.js) .slide {
		opacity: 0.55;
		transform: rotate(var(--r, 0deg)) scale(0.88);
	}
	.gal:global(.js) .slide:global(.on) {
		opacity: 1;
		transform: rotate(calc(var(--r, 0deg) * 0.5)) scale(1);
	}
	.nav {
		position: absolute;
		top: calc(50% - 16px);
		z-index: 2;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-top: -20px;
		border-radius: 50%;
		border: 2px dashed var(--ink);
		background: rgba(255, 254, 250, 0.9);
		color: var(--ink);
		box-shadow: 0 4px 10px rgba(80, 60, 40, 0.14);
	}
	.nav svg {
		width: 18px;
		height: 18px;
	}
	.prev {
		left: 10px;
	}
	.next {
		right: 10px;
	}
	.dots {
		display: flex;
		justify-content: center;
		gap: 8px;
		margin-top: 6px;
	}
	.dots button {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--ink);
		opacity: 0.25;
		transition:
			opacity 0.25s,
			transform 0.25s;
	}
	.dots button:global(.on) {
		background: var(--rd);
		opacity: 1;
		transform: scale(1.2);
	}

	/* 时间地点 */
	.tk {
		position: relative;
		padding: 34px 24px 28px;
		background: #e9d6b8;
		box-shadow: 0 12px 22px rgba(80, 60, 40, 0.18);
	}
	.tk::before {
		content: "";
		position: absolute;
		inset: 8px;
		border: 2px dashed rgba(90, 70, 50, 0.4);
		pointer-events: none;
	}
	.tk .l {
		font: 400 22px var(--hd);
		color: var(--mu);
	}
	.tk .v {
		font: 600 20px/1.7 var(--sf);
		letter-spacing: 0.06em;
	}
	.tk .a {
		font-size: 14px;
		color: #5f5143;
		line-height: 1.8;
	}
	.tk hr {
		border: 0;
		border-top: 2px dotted rgba(90, 70, 50, 0.45);
		margin: 20px 0;
	}
	.stp {
		position: absolute;
		right: -8px;
		top: -26px;
		width: 92px;
		height: 92px;
		border-radius: 50%;
		border: 3px double var(--rd);
		color: var(--rd);
		display: grid;
		place-content: center;
		text-align: center;
		transform: rotate(12deg);
		font: 700 20px/1.2 var(--lat);
		background: rgba(255, 254, 250, 0.4);
	}
	.stp small {
		font: 400 15px var(--hd);
	}
	.bts {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 16px;
		position: relative;
	}
	.bt {
		display: inline-block;
		padding: 4px 20px;
		border: 2px dashed var(--ink);
		border-radius: 99px;
		font: 400 21px var(--hd);
		background: rgba(255, 255, 255, 0.5);
		text-decoration: none;
		color: var(--ink);
		transition: background 0.2s;
	}
	.bt:hover {
		background: #fff;
	}

	/* 清单 */
	.todo {
		background: #fffefa;
		padding: 26px 22px 20px 24px;
		box-shadow: 0 10px 22px rgba(80, 60, 40, 0.16);
		list-style: none;
	}
	.todo li {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 10px 0;
		border-bottom: 1px dashed #d5c7b2;
	}
	.todo li:last-child {
		border: 0;
	}
	.ck {
		flex: none;
		width: 26px;
		height: 26px;
		border: 2px solid var(--ink);
		border-radius: 5px;
	}
	.ck svg {
		width: 30px;
		height: 30px;
		margin: -9px 0 0 -2px;
		overflow: visible;
	}
	.ck path {
		fill: none;
		stroke: var(--rd);
		stroke-width: 3.4;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 0.7s ease calc(var(--d, 0s) + 0.5s);
	}
	.todo li:global(.in) .ck path,
	.preview .ck path {
		stroke-dashoffset: 0;
	}
	.todo time {
		width: 64px;
		font: 700 25px var(--lat);
		color: var(--bl);
	}
	.todo span {
		font: 400 24px var(--hd);
	}

	/* 回执 */
	.card {
		position: relative;
		background: #fffefa;
		padding: 34px 22px 28px;
		box-shadow: 0 10px 22px rgba(80, 60, 40, 0.16);
	}
	.card::before {
		content: "";
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 8px;
		background: repeating-linear-gradient(
			135deg,
			#e26a5c 0 14px,
			#fff 14px 20px,
			#5d87c9 20px 34px,
			#fff 34px 40px
		);
	}
	.card .sq {
		position: absolute;
		right: 18px;
		top: 26px;
		width: 54px;
		height: 64px;
		border: 2px dashed #b9a68f;
		display: grid;
		place-items: center;
		color: var(--rd);
	}
	.card .sq svg {
		width: 26px;
		height: 26px;
	}
	.card h3 {
		font: 400 30px/1.3 var(--ms);
		margin-bottom: 18px;
	}
	.card .f {
		margin-bottom: 14px;
	}
	.card label {
		display: block;
		font: 400 21px var(--hd);
		color: var(--mu);
	}
	.card input,
	.card textarea,
	.card select {
		width: 100%;
		border: 0;
		border-bottom: 1.5px dashed var(--ink);
		background: transparent;
		font: 400 24px var(--hd);
		color: var(--bl);
		padding: 2px 0 4px;
		border-radius: 0;
		outline: none;
		resize: none;
	}
	.card input:focus,
	.card textarea:focus,
	.card select:focus {
		border-bottom-style: solid;
		border-color: var(--bl);
	}
	.stm {
		margin-top: 12px;
		padding: 6px 26px;
		border: 3px solid var(--rd);
		border-radius: 8px;
		color: var(--rd);
		font: 400 26px var(--hd);
		letter-spacing: 0.25em;
		text-indent: 0.25em;
		transform: rotate(-3deg);
		transition:
			background 0.2s,
			color 0.2s;
	}
	.stm:hover {
		background: var(--rd);
		color: #fff;
	}
	#ok {
		display: none;
		text-align: center;
		padding: 18px 0 6px;
	}
	#ok .big {
		display: inline-block;
		padding: 4px 28px;
		border: 4px solid var(--rd);
		border-radius: 10px;
		color: var(--rd);
		font: 400 44px var(--ms);
		transform: rotate(-6deg);
		animation: st 0.6s cubic-bezier(0.2, 0.9, 0.25, 1.3) both;
	}
	@keyframes st {
		from {
			opacity: 0;
			transform: scale(2.4) rotate(-14deg);
		}
		to {
			opacity: 1;
			transform: rotate(-6deg);
		}
	}
	#ok p {
		margin-top: 18px;
		font: 400 25px/1.6 var(--hd);
		color: var(--bl);
	}

	/* 结尾 */
	.end {
		padding: 30px 22px 70px;
		text-align: center;
	}
	.end .pol {
		width: 62%;
		margin: 0 auto;
	}
	.end .pi {
		aspect-ratio: 4/5;
	}
	.end .big {
		margin-top: 30px;
		font: 700 32px var(--lat);
		color: var(--mu);
	}
	.end p {
		font: 400 22px var(--hd);
		color: var(--mu);
	}
	.end p.icp {
		margin-top: 28px;
		font: 400 11px/1.6 var(--sf);
		letter-spacing: 0.1em;
		opacity: 0.7;
	}
	.end p.icp a {
		color: inherit;
		text-decoration: none;
	}
	.end p.icp a:hover {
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
		border: 2px dashed var(--ink);
		background: rgba(255, 254, 250, 0.85);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--ink);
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
		.cp .cap,
		.ct {
			opacity: 1;
		}
		.ck path {
			stroke-dashoffset: 0;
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
