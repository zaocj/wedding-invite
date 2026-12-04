<!--
  花园微光 · 清新花园风请帖
  原稿：garden-light.html。开屏动画在 src/lib/scripts/garden.js，公共交互在 src/lib/scripts/invite.js。
  原稿是写死的文案，这里全部换成 props.data；原稿没有音乐按钮和导航按钮，为了和其它模板一致补上了。
  JS 运行时才加的 class（open / go / shown / lock / on / has / js）和 JS 动态创建的花瓣 .pt 写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from "./types";
	import { albumOptions, autoScrollAttr, normalize } from "./types";
	import Album from "./Album.svelte";
	import { fontCssUrls, withMedia } from "$lib/media";
	import { amapUrl, clock12, dateTexts } from "./format";
	import { ICONS } from "./icons";
	import { ICP_URL, icpNumber } from "$lib/site";
	import Credit from "./Credit.svelte";
	import inviteJs from "$lib/scripts/invite.js?url&no-inline";
	import coverJs from "$lib/scripts/garden.js?url&no-inline";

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
	const gallery = $derived(data.gallery.slice(0, album.max));
	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					"晚风穿过花园，我们在其中遇见彼此。",
					`${t.monthDayZh}，${[data.city, data.venue].filter(Boolean).join("，")}，诚邀你来见证我们携手走进新的篇章。`,
					"愿那天花开正好，你也在场。",
				],
	);
	// “下午 4:30 开始入席”：取流程第一项的时间
	const seatTime = $derived.by(() => {
		const m = data.schedule[0]?.time.match(/^(\d{1,2}):(\d\d)$/);
		return m ? `${clock12(+m[1], m[2])} 开始入席` : t.timeZh;
	});

	// 画框墙：每格的占位色和比例（来自原稿）
	const FRAMES: [string, string, string][] = [
		["#FDF0D2", "#C4D5B6", "4/5"],
		["#F8E6E1", "#E3A8A5", "4/5"],
		["#E7EEDD", "#A5BE98", "1/1"],
		["#FBE8CC", "#E3A8A5", "1/1"],
		["#E7EEDD", "#8FA683", "4/5"],
		["#FDF0D2", "#E3A8A5", "4/5"],
	];
	const fontLinks = fontCssUrls(["cormorant-garamond", "noto-serif-sc"]);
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

<div
	class={["root", preview && "preview shown"]}
	data-autoscroll={autoScrollAttr(data.autoScroll, preview)}
>
	<svg width="0" height="0" style="position:absolute" aria-hidden="true">
		<symbol id="lf" viewBox="0 0 24 12">
			<path class="lf" d="M0 6C5-3 17-3 24 6 17 15 5 15 0 6Z" /><path
				d="M2 6H22"
				stroke="#F4EBD9"
				stroke-opacity=".5"
				fill="none"
			/>
		</symbol>
		<symbol
			id="sprig"
			viewBox="0 0 120 120"
			fill="none"
			stroke="currentColor"
			stroke-width="1.2"
			stroke-linecap="round"
		>
			<path d="M6 114C30 100 52 70 66 8" />
			<g fill="currentColor" fill-opacity=".85" stroke="none">
				<path
					d="M22 100c-8-4-14-2-16 4 7 3 13 1 16-4zM36 86c-9-2-14 1-15 7 8 1 13-1 15-7zM46 72c-9 0-13 4-12 9 8-1 12-4 12-9zM54 56c-8 0-12 5-10 10 7-2 11-5 10-10zM60 40c-7 1-10 6-8 10 6-3 9-6 8-10zM27 92c4-8 10-10 15-8-1 7-6 10-15 8zM41 76c5-8 11-9 16-6-2 6-7 9-16 6zM50 60c5-7 10-8 14-5-2 6-6 8-14 5zM57 44c4-6 9-7 12-3-2 5-6 7-12 3z"
				/>
			</g>
		</symbol>
		<symbol
			id="dv"
			viewBox="0 0 120 26"
			fill="none"
			stroke="currentColor"
			stroke-width="1.2"
			stroke-linecap="round"
		>
			<path d="M4 13H48M72 13H116" /><path
				d="M60 4c-8 4-8 14 0 18 8-4 8-14 0-18z"
				fill="currentColor"
				fill-opacity=".5"
			/><path d="M52 13c-4-5-9-5-12-2M68 13c4-5 9-5 12-2" />
		</symbol>
	</svg>

	{#if !preview}
		<div
			id="cv"
			data-cover
			role="button"
			tabindex="0"
			aria-label="点击推开花园之门"
		>
			<div class="dr dl">
				<svg class="sp" viewBox="0 0 120 120">
					<use href="#sprig" />
				</svg>
			</div>
			<div class="dr dr2">
				<svg class="sp" viewBox="0 0 120 120">
					<use href="#sprig" />
				</svg>
			</div>
			<div class="em">
				<b>{data.groom}<br />{data.bride}</b><i>Wedding</i>
			</div>
			<div class="tap">Tap to open</div>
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
		<section class="hero dk">
			<i class="ff" style="left:12%;top:18%;--x:24px;--y:-30px;--t:5s"
			></i>
			<i class="ff" style="left:80%;top:26%;--x:-20px;--y:26px;--t:6s"
			></i>
			<i class="ff" style="left:20%;top:72%;--x:30px;--y:-22px;--t:7s"
			></i>
			<i class="ff" style="left:86%;top:68%;--x:-26px;--y:-30px;--t:5.5s"
			></i>
			<i class="ff" style="left:50%;top:10%;--x:18px;--y:24px;--t:6.5s"
			></i>
			<div class="inv rs" style="--d:.1s">诚邀您见证我们的婚礼</div>
			<div class="arch">
				{#if data.coverPhoto}
					<img src={data.coverPhoto} alt="" />
				{:else}
					<svg
						viewBox="0 0 300 400"
						preserveAspectRatio="xMidYMid slice"
						aria-hidden="true"
					>
						<defs>
							<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0" stop-color="#FDF0D2" /><stop
									offset=".5"
									stop-color="#F7D9CC"
								/><stop offset="1" stop-color="#D5E0C9" />
							</linearGradient>
						</defs>
						<rect width="300" height="400" fill="url(#sk)" />
						<circle
							cx="150"
							cy="160"
							r="90"
							fill="#FFF8E4"
							opacity=".6"
						/><circle
							cx="150"
							cy="160"
							r="52"
							fill="#FFFDF2"
							opacity=".9"
						/>
						<path
							d="M0 255Q80 215 150 245T300 232V400H0Z"
							fill="#C4D5B6"
						/>
						<path
							d="M0 292Q90 258 170 288T300 274V400H0Z"
							fill="#A5BE98"
						/>
						<g fill="#86A27B">
							<rect
								x="34"
								y="160"
								width="6"
								height="150"
							/><ellipse cx="37" cy="160" rx="32" ry="58" /><rect
								x="258"
								y="178"
								width="6"
								height="130"
							/><ellipse cx="261" cy="178" rx="28" ry="52" />
						</g>
						<path
							d="M0 332Q100 304 200 332T300 322V400H0Z"
							fill="#6F9068"
						/>
						<g>
							<circle
								cx="60"
								cy="344"
								r="7"
								fill="#F2B8B4"
							/><circle
								cx="84"
								cy="358"
								r="5"
								fill="#FFF8EA"
							/><circle
								cx="118"
								cy="342"
								r="7"
								fill="#F2B8B4"
							/><circle
								cx="170"
								cy="354"
								r="5"
								fill="#FFF8EA"
							/><circle
								cx="214"
								cy="340"
								r="7"
								fill="#F2B8B4"
							/><circle
								cx="244"
								cy="358"
								r="5"
								fill="#EBCB7A"
							/><circle cx="144" cy="370" r="7" fill="#F2B8B4" />
						</g>
					</svg>
				{/if}
			</div>
			<div class="nm rs" style="--d:1.2s">
				{data.groom}<em>&amp;</em>{data.bride}
			</div>
			<div class="dt rs" style="--d:1.5s">{t.dateCn}</div>
			<div class="sub rs" style="--d:1.7s">
				{[data.city, data.venue].filter(Boolean).join(" ")}
			</div>
		</section>

		<section class="blk lt">
			<h2>邀请函</h2>
			<svg class="dv"><use href="#dv" /></svg>
			<div class="card">
				<svg class="cn a" viewBox="0 0 120 120">
					<use href="#sprig" />
				</svg><svg class="cn b" viewBox="0 0 120 120">
					<use href="#sprig" />
				</svg>
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<div class="sign">{data.groom} &amp; {data.bride}</div>
			</div>
		</section>

		<section
			class="blk dk"
			data-countdown={data.date}
			data-cd-hide-when-done
		>
			<h2>花开倒计时</h2>
			<svg class="dv"><use href="#dv" /></svg>
			<div class="cds" data-cd-cells>
				<div class="cell"><b data-cd="d">--</b><span>天</span></div>
				<div class="cell"><b data-cd="h">--</b><span>时</span></div>
				<div class="cell"><b data-cd="m">--</b><span>分</span></div>
				<div class="cell"><b data-cd="s">--</b><span>秒</span></div>
			</div>
			<p
				class="cdt"
				data-cd-text
				data-tpl="还有 {'{d}'} 天，我们就结婚啦"
				data-today="今天，我们结婚啦"
				data-after="谢谢你，和我们一起走过这一天"
			></p>
		</section>

		{#if gallery.length}
			<section class="blk lt">
				<h2>我们的故事</h2>
				<svg class="dv"><use href="#dv" /></svg>
				{#if album.style === 'carousel'}
				<div
					class="poa"
					data-carousel
					data-autoplay={album.autoplay}
					role="region"
					aria-label="我们的故事相册，可左右滑动查看"
				>
					<div class="track" data-track>
						{#each gallery as p, i (i)}
							{@const f = FRAMES[i]}
							<figure class="slide">
								<div class="fr">
									<div
										class="im"
										style="--ar:{f[2]};--bg:linear-gradient(160deg,{f[0]},{f[1]})"
									>
										{#if p.url}<img
												src={p.url}
												alt=""
												loading="lazy"
												decoding="async"
												draggable="false"
											/>{/if}
									</div>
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
					<Album photos={gallery} options={album} label="我们的故事" theme="--al-ink:var(--ink);--al-muted:var(--mu);--al-accent:var(--gd);--al-card:#fffdf7;--al-font:var(--serif)" />
				{/if}
			</section>
		{/if}

		<section class="blk dk">
			<h2>时间与地点</h2>
			<svg class="dv"><use href="#dv" /></svg>
			<div class="pl">
				<div class="cal">
					<i>{t.monthZh}</i><b>{t.day}</b><span>{t.weekShort}</span>
				</div>
				<div>
					<div class="v1">{data.venue}</div>
					<div class="v2">{data.address}</div>
					<div class="v3">{seatTime}</div>
				</div>
			</div>
			<div class="acts">
				<a
					class="btn"
					href={amapUrl(data.address)}
					target="_blank"
					rel="noopener"
				>
					导航
				</a>
				<button class="btn" type="button" data-copy={data.address}>
					复制地址
				</button>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="blk lt">
				<h2>当天安排</h2>
				<svg class="dv"><use href="#dv" /></svg>
				<ol class="tl">
					{#each data.schedule as s, i (i)}
						<li>
							<svg><use href="#lf" /></svg><time>
								{s.time}
							</time><span>{s.title}</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="blk dk" id="rsvp">
				<h2>期待你的回复</h2>
				<svg class="dv"><use href="#dv" /></svg>
				<form
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="ok"
					data-ok-yes="{'{name}'}，收到啦。{t.monthDayZh}，花园里见"
					data-ok-no="{'{name}'}，谢谢告知，心意收到啦"
				>
					<input
						type="hidden"
						name="invitationId"
						value={invitationId}
					/>
					<input type="hidden" name="attending" value="yes" />
					<div>
						<label for="gl-n">你的名字</label><input
							type="text"
							id="gl-n"
							name="name"
							maxlength="40"
							required
						/>
					</div>
					<div>
						<span class="lab">能来吗</span>
						<div class="pick" data-pick="attending">
							<button
								type="button"
								aria-pressed="true"
								data-v="yes"
							>
								一定到
							</button>
							<button
								type="button"
								aria-pressed="false"
								data-v="no"
							>
								去不了
							</button>
						</div>
					</div>
					<div>
						<label for="gl-w">想对我们说的话</label><textarea
							id="gl-w"
							name="message"
							rows="2"
							maxlength="500"></textarea>
					</div>
					<button class="btn" type="submit">发送回执</button>
				</form>
				<p id="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<b>{data.groom} &amp; {data.bride}</b>{t.dateDot}
			{data.city}
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp">
					<a href={ICP_URL} target="_blank" rel="noopener noreferrer">
						{icp}
					</a>
				</p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--iv: #fcf7ee;
		--sg: #e7eedd;
		--bl: #f8e6e1;
		--ink: #3e4b3c;
		--mu: #6f7c69;
		--gd: #bc9650;
		--gd2: #8a6a2e;
		--sage: #8fa683;
		--rs: #d99a98;
		--serif: "Noto Serif SC", "Songti SC", "STSong", serif;
		--it: "Cormorant Garamond", "Noto Serif SC", serif;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--iv);
		color: var(--ink);
		font: 400 15px/2 var(--serif);
		letter-spacing: 0.06em;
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
	.dk {
		--bgc: var(--sg);
		background: var(--sg);
	}
	.lt {
		--bgc: var(--iv);
		background: var(--iv);
	}
	.blk {
		position: relative;
		padding: 76px 28px;
		text-align: center;
	}
	h2 {
		font: 700 28px/1.5 var(--serif);
		letter-spacing: 0.3em;
		margin-right: -0.3em;
	}
	.dv {
		display: block;
		width: 120px;
		height: 26px;
		margin: 6px auto 30px;
		color: var(--gd);
	}
	:global(.lf) {
		fill: var(--sage);
	}
	button {
		font: inherit;
		color: inherit;
		cursor: pointer;
		border: 0;
		background: none;
	}
	:focus-visible {
		outline: 2px solid var(--gd2);
		outline-offset: 3px;
	}
	.btn {
		display: inline-block;
		padding: 11px 34px;
		border: 1px solid var(--gd);
		color: var(--gd2);
		letter-spacing: 0.3em;
		text-decoration: none;
		font-size: 15px;
		line-height: 2;
		transition:
			background 0.25s,
			color 0.25s;
	}
	.btn:hover {
		background: var(--gd2);
		border-color: var(--gd2);
		color: #fff;
	}

	/* 开屏：花园之门 */
	#cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		perspective: 1400px;
		cursor: pointer;
		outline: none;
		overflow: hidden;
		background: radial-gradient(
			circle at 50% 45%,
			#fffaea,
			#f8e8c4 55%,
			#ebcb92
		);
	}
	#cv:global(.go) {
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.9s ease 0.1s;
	}
	.dr {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		background: linear-gradient(180deg, #c3d2b8, #9db390);
		transition: transform 1.6s cubic-bezier(0.6, 0.05, 0.25, 1);
		will-change: transform;
	}
	.dr::before {
		content: "";
		position: absolute;
		inset: 16px;
		border: 1px solid rgba(252, 247, 238, 0.9);
	}
	.dr::after {
		content: "";
		position: absolute;
		inset: 26px;
		border: 1px solid rgba(252, 247, 238, 0.45);
	}
	.dl {
		left: 0;
		transform-origin: left center;
		border-top-left-radius: 50vw;
	}
	.dr2 {
		right: 0;
		transform-origin: right center;
		border-top-right-radius: 50vw;
	}
	.dl::before {
		border-top-left-radius: calc(50vw - 16px);
	}
	.dr2::before {
		border-top-right-radius: calc(50vw - 16px);
	}
	.dl::after {
		border-top-left-radius: calc(50vw - 26px);
	}
	.dr2::after {
		border-top-right-radius: calc(50vw - 26px);
	}
	.sp {
		position: absolute;
		bottom: 12%;
		width: 70%;
		color: #fcf7ee;
		opacity: 0.95;
	}
	.dl .sp {
		left: 12%;
	}
	.dr2 .sp {
		right: 12%;
		transform: scaleX(-1);
	}
	#cv:global(.open) .dl {
		transform: rotateY(-104deg);
	}
	#cv:global(.open) .dr2 {
		transform: rotateY(104deg);
	}
	.em {
		position: absolute;
		left: 50%;
		top: 50%;
		z-index: 3;
		width: min(46vw, 190px);
		aspect-ratio: 1;
		margin: calc(min(46vw, 190px) / -2) 0 0 calc(min(46vw, 190px) / -2);
		border-radius: 50%;
		background: var(--iv);
		border: 1px solid var(--gd);
		box-shadow:
			0 0 0 6px var(--iv),
			0 0 0 7px var(--gd),
			0 10px 30px rgba(120, 90, 30, 0.25);
		display: grid;
		place-content: center;
		text-align: center;
		transition: opacity 0.4s;
	}
	.em b {
		font: 700 22px/1.5 var(--serif);
		color: var(--ink);
		letter-spacing: 0.2em;
		margin-right: -0.2em;
	}
	.em i {
		font: italic 500 15px var(--it);
		color: var(--gd2);
		letter-spacing: 0.1em;
	}
	#cv:global(.open) .em {
		opacity: 0;
	}
	.tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 7%;
		z-index: 3;
		text-align: center;
		font: italic 500 18px var(--it);
		letter-spacing: 0.2em;
		color: #6b5320;
		animation: bob 2.4s ease-in-out infinite;
	}
	#cv:global(.open) .tap {
		opacity: 0;
		transition: opacity 0.3s;
	}
	@keyframes bob {
		50% {
			transform: translateY(-6px);
		}
	}
	/* 花瓣由 JS 动态插入 body，所以样式和动画都必须是全局的 */
	:global(.pt) {
		position: fixed;
		top: -30px;
		z-index: 102;
		width: 12px;
		height: 16px;
		border-radius: 80% 0 80% 0;
		background: #d99a98;
		opacity: 0.9;
		pointer-events: none;
		animation: garden-fall var(--t) linear forwards;
	}
	@keyframes -global-garden-fall {
		to {
			transform: translate(var(--x), 110vh) rotate(var(--r));
		}
	}

	/* 首屏 */
	.hero {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		padding: 64px 24px 56px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: radial-gradient(
				circle at 15% 12%,
				rgba(217, 154, 152, 0.3),
				transparent 50%
			),
			radial-gradient(
				circle at 90% 85%,
				rgba(143, 166, 131, 0.3),
				transparent 55%
			),
			linear-gradient(180deg, var(--bl), var(--iv));
	}
	.inv {
		font: 400 15px var(--serif);
		letter-spacing: 0.5em;
		margin-right: -0.5em;
		color: var(--gd2);
	}
	.arch {
		position: relative;
		width: min(68%, 270px);
		aspect-ratio: 3/4;
		margin: 26px 0 30px;
		border-radius: 999px 999px 0 0;
		overflow: hidden;
		box-shadow:
			0 0 0 7px var(--iv),
			0 0 0 8px var(--gd),
			0 22px 44px rgba(120, 90, 60, 0.25);
		clip-path: inset(100% 0 0 0);
		animation: unf 1.8s cubic-bezier(0.3, 0.7, 0.2, 1) 0.15s both paused;
	}
	.arch svg,
	.arch img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:global(.shown) .arch,
	:global(.shown) .rs {
		animation-play-state: running;
	}
	@keyframes unf {
		to {
			clip-path: inset(0);
		}
	}
	.rs {
		animation: rise 1.2s var(--d, 0s) both paused;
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
	.nm {
		font: 700 34px/1.4 var(--serif);
		letter-spacing: 0.2em;
	}
	.nm em {
		font: italic 500 34px var(--it);
		color: var(--gd2);
		margin: 0 0.35em;
	}
	.dt {
		margin-top: 10px;
		font-size: 17px;
		letter-spacing: 0.3em;
		color: var(--gd2);
	}
	.sub {
		color: var(--mu);
		font-size: 14px;
		letter-spacing: 0.3em;
	}
	.ff {
		position: absolute;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: #f2cf7a;
		box-shadow: 0 0 10px 3px rgba(242, 207, 122, 0.6);
		animation: fly var(--t) ease-in-out infinite alternate;
	}
	@keyframes fly {
		from {
			transform: translate(0, 0);
			opacity: 0.2;
		}
		50% {
			opacity: 1;
		}
		to {
			transform: translate(var(--x), var(--y));
			opacity: 0.3;
		}
	}

	/* 邀请语 */
	.card {
		position: relative;
		max-width: 360px;
		margin: 0 auto;
		padding: 44px 28px;
		background: #fffdf8;
		border: 1px solid var(--gd);
		box-shadow:
			inset 0 0 0 5px #fffdf8,
			inset 0 0 0 6px #e0cb98,
			0 14px 30px rgba(120, 90, 50, 0.12);
	}
	.card p {
		color: var(--mu);
	}
	.card p + p {
		margin-top: 14px;
	}
	.sign {
		margin-top: 26px;
		font: 700 24px var(--serif);
		color: var(--ink);
		letter-spacing: 0.2em;
	}
	.cn {
		position: absolute;
		width: 64px;
		color: var(--gd);
	}
	.cn.a {
		left: -14px;
		top: -14px;
	}
	.cn.b {
		right: -14px;
		bottom: -14px;
		transform: rotate(180deg);
	}

	/* 倒计时 */
	.cds {
		display: flex;
		justify-content: center;
		gap: 12px;
	}
	.cell {
		width: 68px;
		height: 68px;
		border-radius: 50%;
		border: 1px solid var(--gd);
		background: rgba(255, 253, 248, 0.7);
		display: grid;
		place-content: center;
		line-height: 1.2;
	}
	.cell b {
		font: 500 26px var(--it);
		color: var(--gd2);
	}
	.cell span {
		font-size: 11px;
		color: var(--mu);
		letter-spacing: 0.2em;
	}
	.cdt {
		margin-top: 34px;
		color: var(--mu);
		letter-spacing: 0.2em;
	}

	/* 画框轮播 */
	.poa {
		position: relative;
		margin: 0 -28px;
		text-align: center;
	}
	.track {
		position: relative;
		display: flex;
		align-items: center;
		gap: 16px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding: 14px calc(50% - 118px) 18px;
		-webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.slide {
		flex: none;
		width: 236px;
		scroll-snap-align: center;
		transition:
			transform 0.45s,
			opacity 0.45s;
	}
	.poa:global(.js) .slide {
		opacity: 0.5;
		transform: scale(0.88);
	}
	.poa:global(.js) .slide:global(.on) {
		opacity: 1;
		transform: none;
	}
	.fr {
		padding: 7px;
		background: linear-gradient(135deg, #ebd6a0, #bc9650 50%, #e3cc8c);
		box-shadow: 0 10px 22px rgba(120, 90, 40, 0.22);
	}
	.im {
		position: relative;
		aspect-ratio: var(--ar, 4/5);
		border: 2px solid #7a6330;
		background: var(--bg);
		overflow: hidden;
	}
	.im img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.im::after {
		content: "";
		position: absolute;
		inset: 0;
		background: radial-gradient(
			circle at 50% 38%,
			rgba(255, 248, 220, 0.6),
			transparent 55%
		);
		pointer-events: none;
	}
	figcaption {
		margin-top: 10px;
		font: italic 500 16px var(--serif);
		color: var(--mu);
		letter-spacing: 0.2em;
	}
	.nav {
		position: absolute;
		top: calc(50% - 18px);
		z-index: 2;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-top: -20px;
		border-radius: 50%;
		border: 1px solid var(--gd);
		background: rgba(252, 247, 238, 0.92);
		color: var(--gd2);
		box-shadow: 0 4px 10px rgba(120, 90, 40, 0.14);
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
		background: var(--gd2);
		opacity: 1;
		transform: scale(1.25);
	}

	/* 地点 */
	.pl {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 22px;
		text-align: left;
	}
	.cal {
		flex: none;
		width: 100px;
		text-align: center;
		border: 1px solid var(--gd);
		background: #fffdf8;
		padding: 0 0 8px;
	}
	.cal i {
		display: block;
		background: var(--rs);
		color: #fff;
		font: 700 14px/2.2 var(--serif);
		font-style: normal;
		letter-spacing: 0.3em;
	}
	.cal b {
		display: block;
		font: 500 54px/1.2 var(--it);
		color: var(--gd2);
	}
	.cal span {
		font-size: 12px;
		color: var(--mu);
		letter-spacing: 0.3em;
	}
	.v1 {
		font: 700 21px/1.5 var(--serif);
		letter-spacing: 0.14em;
	}
	.v2,
	.v3 {
		color: var(--mu);
		font-size: 14px;
		line-height: 1.8;
	}
	.acts {
		display: flex;
		justify-content: center;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: 32px;
	}

	/* 流程 */
	.tl {
		list-style: none;
		padding: 0;
		max-width: 270px;
		margin: 0 auto;
		position: relative;
		text-align: left;
	}
	.tl::before {
		content: "";
		position: absolute;
		left: 10px;
		top: 20px;
		bottom: 20px;
		border-left: 1px dashed var(--gd);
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
		width: 22px;
		height: 12px;
		background: var(--bgc);
		padding: 1px 0;
	}
	.tl time {
		width: 56px;
		font: 500 22px var(--it);
		color: var(--gd2);
	}
	.tl span {
		letter-spacing: 0.25em;
	}

	/* 回执 */
	form {
		display: grid;
		gap: 24px;
		max-width: 320px;
		margin: 0 auto;
		text-align: left;
	}
	label,
	.lab {
		display: block;
		font-size: 13px;
		color: var(--mu);
		letter-spacing: 0.25em;
	}
	input[type="text"],
	textarea {
		width: 100%;
		margin-top: 4px;
		padding: 8px 2px;
		border: 0;
		border-bottom: 1px solid var(--gd);
		background: transparent;
		color: var(--ink);
		font: inherit;
		border-radius: 0;
		resize: none;
	}
	input:focus-visible,
	textarea:focus-visible {
		outline: none;
		border-bottom-width: 2px;
	}
	.pick {
		display: flex;
		gap: 12px;
		margin-top: 8px;
	}
	.pick button {
		flex: 1;
		padding: 9px;
		border: 1px solid rgba(188, 150, 80, 0.6);
		background: rgba(255, 253, 248, 0.6);
		letter-spacing: 0.3em;
		transition: 0.2s;
	}
	.pick button[aria-pressed="true"] {
		background: var(--gd2);
		border-color: var(--gd2);
		color: #fff;
	}
	form .btn {
		justify-self: center;
		margin-top: 6px;
	}
	#ok {
		display: none;
		font: 700 20px/1.8 var(--serif);
		color: var(--gd2);
	}
	footer {
		padding: 44px 24px calc(44px + env(safe-area-inset-bottom, 0px));
		text-align: center;
		background: var(--bl);
		color: var(--mu);
		font-size: 13px;
		letter-spacing: 0.3em;
	}
	footer b {
		display: block;
		margin-bottom: 4px;
		font: 700 20px var(--serif);
		color: var(--gd2);
	}
	footer .icp {
		margin-top: 16px;
		font-size: 11px;
		letter-spacing: 0.1em;
		opacity: 0.75;
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}
	footer .icp a:hover {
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
		background: rgba(252, 247, 238, 0.9);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 22px;
		height: 22px;
		fill: var(--gd2);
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
		.arch {
			clip-path: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #e9e3d3;
		}
		main {
			background: var(--iv);
			box-shadow: 0 0 40px rgba(90, 80, 50, 0.08);
		}
		#cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.dl {
			border-top-left-radius: 240px;
		}
		.dr2 {
			border-top-right-radius: 240px;
		}
		.dl::before {
			border-top-left-radius: 224px;
		}
		.dr2::before {
			border-top-right-radius: 224px;
		}
		.dl::after {
			border-top-left-radius: 214px;
		}
		.dr2::after {
			border-top-right-radius: 214px;
		}
	}
</style>
