<!--
  中式红 · 父母版（parents-classic）
  迁移自 min-shining-star 的 Astro + React 版本：以父母名义发出的喜帖，支持男方/女方父母两种视角（data.audience）。
  开屏动画在 src/lib/scripts/parents-classic.js，相册轮播/倒计时/音乐/滚动出现在 src/lib/scripts/invite.js。
  JS 运行时才加的 class（go / is-opening / in / on / has / shown / lock / js / paused）在 CSS 里写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from "./types";
	import { albumOptions, autoScrollAttr, normalize } from "./types";
	import Album from "./Album.svelte";
	import { fontCssUrls, withMedia } from "$lib/media";
	import { amapUrl, dateTexts, TONES } from "./format";
	import { ICONS } from "./icons";
	import { env } from "$env/dynamic/public";
	import { ICP_URL, icpNumber } from "$lib/site";
	import Credit from "./Credit.svelte";
	import inviteJs from "$lib/scripts/invite.js?url&no-inline";
	import coverJs from "$lib/scripts/parents-classic.js?url&no-inline";

	let {
		data: raw,
		invitationId = "",
		preview = false,
	}: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	const brideSide = $derived(data.audience === "bride-parents");
	/** 称呼和顺序跟着视角走：男方父母 → 儿子、儿媳；女方父母 → 女儿、女婿 */
	const children = $derived(
		brideSide
			? [
					{ role: "女儿", name: data.bride },
					{ role: "女婿", name: data.groom },
				]
			: [
					{ role: "儿子", name: data.groom },
					{ role: "儿媳", name: data.bride },
				],
	);
	const names = $derived(children.map((c) => c.name).join(" & "));
	const roles = $derived(
		data.coverSubtitle ||
			(brideSide ? "爱女囍女婿新婚之喜" : "爱子囍儿媳新婚之喜"),
	);
	const hostLine = $derived(
		data.hosts?.length
			? `${data.hosts.map((h) => h.name).join(" · ")} 敬邀`
			: "",
	);
	const subDate = $derived(
		[data.lunar, t.weekZh].filter(Boolean).join(" · "),
	);
	/** 相册样式和参数来自 data.album（见 types.ts 的 AlbumConfig）；不填 = 原来的轮播，最多 12 张 */
	const album = $derived(albumOptions(data.album, 12));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const announcement = $derived(
		data.announcement?.length
			? data.announcement
			: ["两姓联姻，一堂缔约", "良缘永结，匹配同称"],
	);
	const inviteLines = $derived(
		data.letter?.length
			? data.letter
			: [
					t.Y
						? `欣逢吉日良辰，兹定于公历 ${t.Y} 年 ${t.M} 月 ${t.D} 日敬备喜宴。`
						: "欣逢吉日良辰，敬备喜宴。",
					"谨具薄酌，恭候各位亲朋好友拨冗光临，共沐喜悦。",
				],
	);
	const thanksTitle = $derived(data.thanksTitle || "感谢您的到来");
	const thanksText = $derived(
		data.thanksText ||
			"山河远阔，人间烟火，感恩一路相伴。\n期待在最好的时节，与您共赴这场爱的盛宴。",
	);
	const pad = (n: number) => String(n).padStart(2, "0");
	const mapKeyword = $derived(data.venue || data.address);
	/** 配了高德 key 才加载内嵌地图（由 invite.js 的 [data-amap] 处理），否则只显示场地占位 */
	const amapKey = env.PUBLIC_AMAP_KEY ?? "";
	const amapSec = env.PUBLIC_AMAP_SECURITY_CODE ?? "";
	const fontLinks = fontCssUrls(["ma-shan-zheng", "noto-serif-sc"]);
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

{#snippet icon(name: keyof typeof ICONS, size = 16)}
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		{@html ICONS[name]}
	</svg>
{/snippet}

<div
	class={["root", preview && "preview shown"]}
	data-autoscroll={autoScrollAttr(data.autoScroll, preview)}
>
	{#if !preview}
		<!-- 开屏：红纸封套、折页与烫金封签 -->
		<section id="cv" class="cover" data-cover aria-label="婚礼请柬信封">
			<div class="cover-frame" aria-hidden="true"></div>
			<div class="env" id="env">
				<div class="env-letter">
					<p class="env-title">婚礼请柬</p>
					<p class="env-wish">两姓缔良缘 · 一帖邀至亲</p>
					<span class="env-xi" aria-hidden="true">囍</span>
					<p class="env-roles">{roles}</p>
					<p class="env-names">
						{children[0].name}<span aria-hidden="true">
							·
						</span>{children[1].name}
					</p>
					<p class="env-date">{t.dateYMD} · {t.weekZh}</p>
					{#if hostLine}<p class="env-hosts">{hostLine}</p>{/if}
				</div>
				<div class="env-fold" aria-hidden="true"></div>
				<div class="env-flap" aria-hidden="true"></div>
				<button
					type="button"
					class="env-open"
					data-open
					aria-label="开启喜帖"
				>
					<span class="env-seal" aria-hidden="true">囍</span>
					<span data-open-text>开启喜帖</span>
					{@render icon("arrowDown", 15)}
				</button>
			</div>
			<p class="cover-note">一封喜帖，一份诚挚的邀请</p>
		</section>

		<button
			class="mb"
			id="mb"
			type="button"
			aria-label="音乐"
			data-src={data.music || null}
		>
			{@render icon("music", 20)}
		</button>
	{/if}

	<article class="page">
		<div class="page-frame" aria-hidden="true"></div>

		<header class="hero">
			<figure class="hero-photo rv">
				<div
					class={["pi", !data.coverPhoto && "empty"]}
					style="--a:{TONES[1][0]};--b:{TONES[1][1]}"
				>
					{#if data.coverPhoto}<img
							src={data.coverPhoto}
							alt="新人婚纱照"
							fetchpriority="high"
						/>{/if}
				</div>
				<figcaption>家有<span>囍</span>事</figcaption>
			</figure>
			<div class="hero-copy rv">
				<h1>婚礼邀请函</h1>
				<p class="hero-blessing">
					{#each announcement as line, i (i)}<span>
							{line}
						</span>{/each}
				</p>
				<div class="kids">
					{#each children as c (c.role)}<p>
							<span>{c.role}</span><strong>{c.name}</strong>
						</p>{/each}
				</div>
				<div class="hero-date">
					<p>{t.dateYMD}</p>
					<p>{subDate}</p>
				</div>
				<p class="hero-venue">{data.venue}</p>
				{#if hostLine}<p class="hero-hosts">{hostLine}</p>{/if}
				<a class="down" href="#welcome">
					恭请光临{@render icon("arrowDown")}
				</a>
			</div>
		</header>

		<section class="welcome rv" id="welcome">
			<span class="xi-box" aria-hidden="true">囍</span>
			<h2>以喜为名，诚邀您来</h2>
			<p>亲爱的亲朋好友：</p>
			{#each inviteLines as line, i (i)}<p>{line}</p>{/each}
			<div class="welcome-sign">
				<p>{hostLine || "敬备喜宴 · 恭候光临"}</p>
				<span>携家人 敬上</span>
			</div>
		</section>

		<section class="event rv" aria-labelledby="event-title">
			<div class="event-head">
				<h2 id="event-title">喜宴之约</h2>
				<p>佳期已许，敬候君来</p>
			</div>
			<div class="event-date">
				<strong>{t.dateYMD}</strong><span>{subDate}</span>
			</div>
			<dl>
				<div>
					<dt>迎宾入席</dt>
					<dd>{data.receptionTime || t.hm}</dd>
				</div>
				<div>
					<dt>喜宴开席</dt>
					<dd>{t.hm}</dd>
				</div>
				<div>
					<dt>婚宴地点</dt>
					<dd>{data.venue}<small>{data.address}</small></dd>
				</div>
			</dl>
			<div class="event-map-wrap">
				<div
					class="event-map"
					data-amap={!preview && amapKey ? amapKey : null}
					data-amap-sec={amapSec || null}
					data-keyword={mapKeyword}
					data-city={data.city || null}
				>
					<span class="map-name">{mapKeyword}</span>
					{#if !amapKey}<span class="map-hint">
							请点击下方按钮查看路线
						</span>{/if}
				</div>
			</div>
			<a
				class="nav-btn"
				href={amapUrl(mapKeyword, data.city)}
				target="_blank"
				rel="noopener"
			>
				{@render icon("navigation", 18)}查看婚宴导航
			</a>
		</section>

		{#if gallery.length}
			<section class="gallery rv" aria-label="新人婚纱相册">
				<div class="gallery-copy">
					<h2>良缘天定 佳偶天成</h2>
					<p>从此，良辰与共<br />往后，美景同看</p>
				</div>
				{#if album.style === 'carousel'}
				<div class="gallery-media" data-carousel data-autoplay={album.autoplay}>
					<div class="gallery-photo">
						<div class="track" data-track>
							{#each gallery as p, i (i)}
								<div class="slide">
									<div
										class={["pi", !p.url && "empty"]}
										style="--a:{TONES[
											i % TONES.length
										][0]};--b:{TONES[i % TONES.length][1]}"
									>
										{#if p.url}<img
												src={p.url}
												alt={p.caption ||
													`婚纱照 ${i + 1}`}
												loading="lazy"
												decoding="async"
												draggable="false"
											/>{/if}
									</div>
								</div>
							{/each}
						</div>
					</div>
					<div class="gallery-status">
						<span class="gallery-hint">
							{gallery.length > 1 ? "左右滑动" : "婚纱相册"}
						</span>
						<span data-index>01 / {pad(gallery.length)}</span>
						{#if gallery.length > 1}
							<button
								type="button"
								data-toggle
								aria-label="暂停相册自动播放"
							>
								<span class="i-pause">
									{@render icon("pause", 18)}
								</span>
								<span class="i-play">
									{@render icon("play", 18)}
								</span>
							</button>
						{/if}
					</div>
				</div>
				{:else}
					<Album photos={gallery} options={album} label="新人婚纱相册" theme="--al-ink:var(--gold);--al-muted:var(--muted);--al-accent:var(--gold);--al-card:#fff8ec;--al-card-ink:#5a1a1f;--al-card-accent:var(--red);--al-font:var(--cali)" />
				{/if}
			</section>
		{/if}

		<div
			class="countdown rv"
			data-countdown={data.date}
			data-cd-hide-when-done
		>
			<p
				data-cd-text
				data-tpl="距离婚礼还有"
				data-today="佳期已至 · 喜结良缘"
				data-after="佳期已至 · 喜结良缘"
			>
				距离婚礼还有
			</p>
			<div class="cd-values" data-cd-cells>
				{#each [["d", "天"], ["h", "时"], ["m", "分"], ["s", "秒"]] as [k, label] (k)}
					<div>
						<strong data-cd={k}>00</strong><span>{label}</span>
					</div>
				{/each}
			</div>
		</div>

		{#if data.rsvp}
			<section class="rsvp rv" id="rsvp" aria-label="出席回执">
				<div class="rsvp-head">
					<h2>出席回执</h2>
					<p>敬请惠赐回执，以便为您安排席位</p>
				</div>
				<form
					class="rsvp-form"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="ok"
					data-ok-yes={t.monthDayZh
						? `{name}，回执已收到！${t.monthDayZh}，恭候光临`
						: "{name}，回执已收到！恭候光临"}
					data-ok-no="{'{name}'}，感谢告知，心意已收到"
				>
					<input
						type="hidden"
						name="invitationId"
						value={invitationId}
					/>
					<div class="field">
						<label for="pc-n">您的姓名</label>
						<input
							id="pc-n"
							name="name"
							type="text"
							maxlength="40"
							placeholder="请填写您的姓名"
							required
						/>
					</div>
					<div class="field">
						<label for="pc-c">出席人数</label>
						<select id="pc-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">本次不便出席</option>
						</select>
					</div>
					<div class="field">
						<label for="pc-w">祝福留言</label>
						<textarea
							id="pc-w"
							name="message"
							rows="3"
							maxlength="500"
							placeholder="选填，写下对新人的祝福或备注"
						></textarea>
					</div>
					<button class="nav-btn rsvp-btn" type="submit">
						提交回执
					</button>
				</form>
				<div class="rsvp-ok" id="ok" role="status">
					<span class="xi-box" aria-hidden="true">囍</span>
					<p data-ok-text></p>
				</div>
			</section>
		{/if}

		<footer class="footer rv">
			<span class="xi-box" aria-hidden="true">囍</span>
			<h2>{thanksTitle}</h2>
			<p class="footer-msg">{thanksText}</p>
			{#if hostLine}<p class="footer-hosts">{hostLine}</p>{/if}
			<p class="footer-names">{children[0].name} · {children[1].name}</p>
			<p class="footer-date">{t.dateYMD}</p>
			<p class="legal">
				© {t.Y || ""}
				{data.groom} &amp; {data.bride} · 婚礼请柬
			</p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp">
					<a href={ICP_URL} target="_blank" rel="noopener noreferrer">
						{icp}
					</a>
				</p>
			{/if}
		</footer>
	</article>
</div>

<style>
	@font-face {
		font-family: "Invitation Calligraphy";
		font-weight: 400;
		font-display: swap;
		src: url("/fonts/parents-calligraphy.woff2") format("woff2");
	}
	@font-face {
		font-family: "Invitation Serif";
		font-weight: 400 900;
		font-display: swap;
		src: url("/fonts/parents-serif.woff2") format("woff2");
	}

	.root {
		--cali: "Invitation Calligraphy", "Ma Shan Zheng", "KaiTi", "STKaiti",
			serif;
		--serif: "Invitation Serif", "Noto Serif SC", "Songti SC", serif;
		--red: #a51020;
		--deep: #790d1c;
		--paper: #b51c2b;
		--gold: #f3d9a0;
		--muted: #e4bd8c;
		--rule: #d6ab6e;
		min-height: 100vh;
		background: var(--red);
		color: var(--gold);
		font: 400 16px/1.6 var(--serif);
		-webkit-font-smoothing: antialiased;
		color-scheme: dark;
	}
	:global(body.lock) {
		overflow: hidden;
		height: 100vh;
	}
	* {
		box-sizing: border-box;
	}
	p,
	h1,
	h2,
	figure,
	dl,
	dd {
		margin: 0;
	}
	h1,
	h2 {
		font-family: var(--cali);
		font-weight: 400;
		text-wrap: balance;
	}
	a {
		color: inherit;
		text-decoration: none;
	}
	button {
		font: inherit;
		cursor: pointer;
		padding: 0;
		background: none;
	}
	button,
	a {
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}
	:focus-visible {
		outline: 2px solid var(--gold);
		outline-offset: 6px;
	}
	img {
		display: block;
	}

	.rv {
		opacity: 0;
		transform: translateY(24px);
		transition:
			opacity 0.7s ease-out,
			transform 0.7s ease-out;
	}
	.rv:global(.in),
	.preview .rv {
		opacity: 1;
		transform: none;
	}

	.pi {
		position: relative;
		overflow: hidden;
		background: radial-gradient(
				ellipse at 70% 25%,
				rgba(255, 255, 255, 0.55),
				transparent 60%
			),
			linear-gradient(160deg, var(--a, #eedfcb), var(--b, #d0b59b));
	}
	.pi img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.pi.empty::after {
		content: "PHOTO";
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		font-size: 14px;
		letter-spacing: 0.4em;
		color: rgba(255, 255, 255, 0.85);
	}

	/* ---------- 开屏：红纸封套 ---------- */
	.cover {
		position: fixed;
		inset: 0;
		z-index: 50;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 28px;
		min-height: 100svh;
		padding: max(32px, env(safe-area-inset-top)) 24px
			max(32px, env(safe-area-inset-bottom));
		overflow-y: auto;
		background: var(--deep);
	}
	.cover:global(.go) {
		animation: cover-open 1.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
	}
	@keyframes cover-open {
		0%,
		40% {
			opacity: 1;
			transform: translateY(0);
		}
		100% {
			opacity: 0;
			transform: translateY(-32px);
		}
	}
	.cover-frame {
		position: absolute;
		inset: 16px;
		border: 1px solid #d6ab6e66;
		pointer-events: none;
	}
	.cover-frame::after {
		content: "";
		position: absolute;
		inset: 5px;
		border: 1px solid #d6ab6e40;
	}
	.env {
		position: relative;
		isolation: isolate;
		flex: none;
		width: min(100%, 390px);
		height: 535px;
		background: var(--paper);
		box-shadow: 0 24px 65px #39030d66;
		perspective: 1000px;
	}
	.env-letter {
		position: absolute;
		inset: 13px;
		border: 1px solid var(--rule);
		padding: 28px 16px 0;
		text-align: center;
		transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.env-letter::before {
		content: "";
		position: absolute;
		inset: 5px;
		border: 1px solid #d6ab6e66;
		pointer-events: none;
	}
	.env-title {
		font-family: var(--cali);
		font-size: 39px;
		letter-spacing: 0.2em;
		padding-left: 0.2em;
	}
	.env-wish {
		margin-top: 10px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.12em;
	}
	.env-xi {
		display: block;
		margin: 10px 0 8px;
		font-weight: 900;
		font-size: 94px;
		line-height: 1.35;
	}
	.env-roles {
		font-size: 14px;
		letter-spacing: 0.3em;
	}
	.env-names {
		margin-top: 8px;
		font-family: var(--cali);
		font-size: 32px;
		letter-spacing: 0.06em;
	}
	.env-names > span {
		color: var(--muted);
	}
	.env-date {
		margin-top: 18px;
		font-size: 13px;
		letter-spacing: 0.05em;
	}
	.env-hosts {
		margin-top: 10px;
		font-size: 13px;
	}
	.env-fold {
		position: absolute;
		inset: auto 0 0;
		height: 107px;
		background: #9a111f;
		clip-path: polygon(0 0, 50% 38%, 100% 0, 100% 100%, 0 100%);
	}
	.env-flap {
		position: absolute;
		bottom: 64px;
		width: 100%;
		height: 44px;
		background: #cd2838;
		clip-path: polygon(0 0, 100% 0, 50% 100%);
		transform-origin: top;
		transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.env-open {
		position: absolute;
		bottom: 21px;
		left: 50%;
		z-index: 1;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		width: 188px;
		height: 48px;
		border: 1px solid var(--rule);
		background: var(--deep);
		color: var(--gold);
		font-size: 14px;
		letter-spacing: 0.14em;
		transition: background 0.2s;
	}
	.env-open:active {
		background: #600815;
	}
	.env-seal {
		display: grid;
		place-items: center;
		width: 27px;
		height: 27px;
		border: 1px solid var(--rule);
		border-radius: 50%;
		font-size: 17px;
		letter-spacing: 0;
	}
	.cover-note {
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.2em;
		text-align: center;
	}
	.env:global(.is-opening) .env-flap {
		transform: rotateX(180deg);
	}
	.env:global(.is-opening) .env-letter {
		transform: translateY(-20px);
	}

	/* ---------- 正文：手机纵向喜帖，宽屏只居中 ---------- */
	.page {
		position: relative;
		isolation: isolate;
		max-width: 500px;
		margin: 0 auto;
		padding: 29px 29px 35px;
	}
	.page-frame {
		position: absolute;
		inset: 10px;
		z-index: -1;
		border: 1px solid var(--rule);
		pointer-events: none;
	}
	.page-frame::after {
		content: "";
		position: absolute;
		inset: 4px;
		border: 1px solid #d6ab6e80;
	}
	.hero {
		padding: 0 0 22px;
	}
	.hero-photo {
		position: relative;
		padding: 3px;
		border: 1px solid var(--rule);
	}
	.hero-photo .pi {
		width: 100%;
		aspect-ratio: 1.26;
	}
	.hero-photo img {
		object-position: 50% 40%;
	}
	.hero-photo figcaption {
		position: absolute;
		top: 16px;
		left: 14px;
		color: #fff7e6;
		font-family: var(--cali);
		font-size: 27px;
		writing-mode: vertical-rl;
		letter-spacing: 0.08em;
		line-height: 1.4;
	}
	.hero-photo figcaption span {
		display: inline-block;
		margin: 5px 0;
		padding: 4px 0;
		background: var(--red);
		color: var(--gold);
		font-size: 21px;
	}
	.hero-copy {
		text-align: center;
		padding: 27px 0 0;
	}
	.hero h1 {
		margin: 0;
		font-size: clamp(32px, 9vw, 43px);
		line-height: 1.35;
		letter-spacing: 0.14em;
		padding-left: 0.12em;
	}
	.hero-blessing {
		margin-top: 16px;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.8;
		letter-spacing: 0.1em;
	}
	.hero-blessing span {
		display: block;
	}
	.kids {
		display: flex;
		justify-content: center;
		gap: 20px;
		margin-top: 19px;
	}
	.kids p {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.kids span {
		color: var(--muted);
		font-size: 13px;
	}
	.kids strong {
		font-family: var(--cali);
		font-size: 26px;
		font-weight: 400;
	}
	.hero-date {
		margin-top: 19px;
		line-height: 1.9;
	}
	.hero-date p:first-child {
		font-size: 22px;
		letter-spacing: 0.08em;
	}
	.hero-date p:last-child {
		color: var(--muted);
		font-size: 13px;
	}
	.hero-venue {
		margin-top: 13px;
		font-size: 15px;
		line-height: 1.8;
		text-wrap: balance;
	}
	.hero-hosts {
		margin-top: 18px;
		font-size: 18px;
		letter-spacing: 0.06em;
	}
	.down {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		margin-top: 15px;
		padding: 10px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.2em;
	}
	.down:active {
		color: var(--gold);
	}

	.welcome {
		padding: 45px 0 46px;
		border-top: 1px solid #d6ab6e66;
		text-align: center;
		scroll-margin-top: 20px;
	}
	.xi-box {
		display: block;
		width: 44px;
		margin: 0 auto 24px;
		border: 1px solid var(--rule);
		font-size: 30px;
		line-height: 50px;
		text-align: center;
	}
	.welcome h2,
	.footer h2 {
		margin-bottom: 27px;
		font-size: 29px;
		letter-spacing: 0.06em;
	}
	.welcome > p {
		font-size: 14px;
		line-height: 2.25;
		white-space: pre-line;
	}
	.welcome > p + p {
		margin-top: 20px;
	}
	.welcome-sign {
		margin-top: 30px;
	}
	.welcome-sign p {
		font-size: 17px;
		letter-spacing: 0.1em;
	}
	.welcome-sign span {
		display: block;
		margin-top: 9px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.16em;
	}

	.event {
		padding: 30px 20px;
		background: var(--deep);
		margin: 0 -5px;
	}
	.event-head {
		text-align: center;
		margin-bottom: 28px;
	}
	.event-head h2 {
		font-size: 36px;
		letter-spacing: 0.1em;
	}
	.event-head p {
		margin-top: 10px;
		font-size: 13px;
		letter-spacing: 0.12em;
		color: var(--muted);
	}
	.event-date {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-bottom: 24px;
		border-bottom: 1px solid #d6ab6e66;
		text-align: center;
	}
	.event-date strong {
		font-size: 23px;
		font-weight: 500;
	}
	.event-date span {
		color: var(--muted);
		font-size: 13px;
	}
	.event dl {
		display: grid;
		gap: 22px;
		margin: 27px 0;
	}
	.event dl > div {
		display: grid;
		grid-template-columns: 64px 1fr;
		gap: 12px;
	}
	.event dt {
		color: var(--muted);
		font-size: 13px;
		line-height: 1.9;
	}
	.event dd {
		font-size: 14px;
		line-height: 1.8;
	}
	.event dd small {
		display: block;
		margin-top: 6px;
		color: var(--muted);
		font-size: 13px;
	}
	.event-map-wrap {
		border: 1px solid var(--rule);
		padding: 5px;
		margin-bottom: 20px;
	}
	.event-map {
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		height: 240px;
		padding: 0 16px;
		text-align: center;
		letter-spacing: normal;
		background:
			radial-gradient(rgba(246, 212, 134, 0.08) 1px, transparent 1px) 0 0 /
				20px 20px,
			rgba(165, 16, 32, 0.45);
	}
	.map-name {
		position: relative;
		font-family: var(--cali);
		font-size: 24px;
		letter-spacing: 0.08em;
		color: var(--gold);
	}
	.map-hint {
		position: relative;
		font-size: 12px;
		letter-spacing: 0.1em;
		color: var(--muted);
	}
	.nav-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		width: 100%;
		min-height: 48px;
		background: var(--gold);
		color: var(--deep);
		font-size: 15px;
		letter-spacing: 0.12em;
		transition: background 0.2s;
	}
	.nav-btn:active {
		background: #ffebc0;
	}

	/* ---------- 相册：一张一张自动切换 ---------- */
	.gallery {
		display: flex;
		flex-direction: column;
		gap: 26px;
		align-items: center;
		padding: 45px 0;
	}
	.gallery-copy {
		text-align: center;
	}
	.gallery h2 {
		font-size: 33px;
		letter-spacing: 0.13em;
		line-height: 1.5;
	}
	.gallery-copy > p {
		margin-top: 15px;
		color: var(--muted);
		font-size: 14px;
		letter-spacing: 0.12em;
		line-height: 2;
	}
	.gallery-media {
		width: 100%;
		min-width: 0;
	}
	.gallery-photo {
		border: 1px solid var(--rule);
		padding: 5px;
		width: 100%;
	}
	.track {
		position: relative;
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		-webkit-overflow-scrolling: touch;
	}
	.track::-webkit-scrollbar {
		display: none;
	}
	.slide {
		flex: none;
		width: 100%;
		scroll-snap-align: center;
	}
	.slide .pi {
		aspect-ratio: 3/4;
	}
	.gallery-status {
		display: grid;
		grid-template-columns: auto auto 48px;
		justify-content: start;
		align-items: center;
		gap: 12px;
		min-height: 48px;
		margin-top: 10px;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	.gallery-hint {
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.1em;
	}
	.gallery-status button {
		display: grid;
		place-items: center;
		justify-self: end;
		width: 48px;
		height: 48px;
		border: 1px solid var(--rule);
		color: var(--gold);
	}
	.gallery-status button:active {
		background: var(--deep);
	}
	.i-play {
		display: none;
	}
	.gallery-media:global(.paused) .i-play {
		display: block;
	}
	.gallery-media:global(.paused) .i-pause {
		display: none;
	}

	.countdown {
		padding: 42px 20px 48px;
		border-top: 1px solid #d6ab6e66;
		border-bottom: 1px solid #d6ab6e66;
		text-align: center;
	}
	.countdown > p {
		font-size: 16px;
		letter-spacing: 0.16em;
	}
	.cd-values {
		display: flex;
		justify-content: center;
		gap: clamp(22px, 5vw, 55px);
		margin-top: 25px;
	}
	.cd-values > div {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 40px;
	}
	.cd-values strong {
		font-size: clamp(30px, 5vw, 44px);
		font-weight: 400;
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}
	.cd-values span {
		color: var(--muted);
		font-size: 12px;
	}

	.rsvp {
		padding: 34px 20px;
		background: var(--deep);
		margin: 36px -5px 0;
		border: 1px solid #d6ab6e40;
	}
	.rsvp-head {
		text-align: center;
		margin-bottom: 24px;
	}
	.rsvp-head h2 {
		font-size: 32px;
		letter-spacing: 0.1em;
	}
	.rsvp-head p {
		margin-top: 8px;
		font-size: 13px;
		letter-spacing: 0.1em;
		color: var(--muted);
	}
	.rsvp-form {
		display: grid;
		gap: 18px;
	}
	.field {
		display: grid;
		gap: 8px;
	}
	.field label {
		font-size: 13px;
		letter-spacing: 0.12em;
		color: var(--muted);
	}
	.field input,
	.field select,
	.field textarea {
		width: 100%;
		padding: 11px 12px;
		border: 1px solid #d6ab6e80;
		border-radius: 0;
		background: rgba(165, 16, 32, 0.4);
		color: var(--gold);
		font-family: inherit;
		font-size: 16px;
		line-height: 1.5;
		transition:
			border-color 0.2s,
			background 0.2s;
	}
	.field select {
		appearance: none;
		-webkit-appearance: none;
		padding-right: 36px;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23f3d9a0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 12px center;
	}
	.field select option {
		background: var(--deep);
		color: var(--gold);
	}
	.field textarea {
		resize: vertical;
		min-height: 84px;
	}
	.field input::placeholder,
	.field textarea::placeholder {
		color: rgba(228, 189, 140, 0.55);
	}
	.field input:focus,
	.field select:focus,
	.field textarea:focus {
		outline: none;
		border-color: var(--gold);
		background: rgba(165, 16, 32, 0.65);
	}
	.rsvp-btn {
		border: 0;
		margin-top: 4px;
		font-weight: 500;
	}
	.rsvp-btn:disabled {
		opacity: 0.6;
		cursor: wait;
	}
	.rsvp-ok {
		display: none;
		padding: 16px 8px 4px;
		text-align: center;
	}
	.rsvp-ok p {
		font-size: 15px;
		line-height: 1.9;
		letter-spacing: 0.08em;
	}

	.footer {
		padding: 44px 0 calc(70px + env(safe-area-inset-bottom));
		text-align: center;
	}
	.footer-msg {
		font-size: 16px;
		line-height: 2;
		letter-spacing: 0.08em;
		white-space: pre-line;
	}
	.footer-hosts {
		margin-top: 27px;
		font-size: 18px;
	}
	.footer-names {
		margin-top: 27px;
		font-family: var(--cali);
		font-size: 28px;
	}
	.footer-date {
		margin-top: 8px;
		color: var(--muted);
		font-size: 13px;
	}
	.legal {
		margin-top: 36px;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.8;
	}
	.icp {
		margin-top: 6px;
		color: var(--muted);
		font-size: 11px;
		line-height: 1.8;
		opacity: 0.85;
	}
	.icp a:hover {
		text-decoration: underline;
	}

	/* ---------- 音乐按钮 ---------- */
	.mb {
		position: fixed;
		right: max(20px, env(safe-area-inset-right));
		bottom: max(20px, env(safe-area-inset-bottom));
		z-index: 40;
		display: none;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background: var(--deep);
		color: var(--gold);
		border: 1px solid var(--rule);
		box-shadow: 0 4px 16px #39030d33;
	}
	:global(body.shown) .mb:global(.has) {
		display: flex;
	}
	.mb:global(.on) {
		animation: spin 6s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 360px) {
		.cover {
			padding-inline: 27px;
		}
		.env-title {
			font-size: 34px;
		}
		.env-names {
			font-size: 29px;
		}
		.page {
			padding-inline: 25px;
		}
		.kids {
			gap: 12px;
		}
		.kids strong {
			font-size: 23px;
		}
		.kids p {
			gap: 4px;
		}
		.hero h1 {
			font-size: 31px;
		}
		.welcome h2,
		.footer h2 {
			font-size: 26px;
		}
	}
	@media (max-height: 700px) {
		.cover {
			gap: 18px;
			padding-block: 28px;
		}
		.env {
			height: 490px;
		}
		.env-letter {
			padding-top: 21px;
		}
		.env-xi {
			margin: 7px 0 5px;
			font-size: 70px;
		}
		.env-date {
			margin-top: 12px;
		}
	}
	@media (max-height: 620px) {
		.cover-note {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		* {
			animation: none !important;
			transition: none !important;
		}
		.rv {
			opacity: 1;
			transform: none;
		}
	}

	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色，不随屏幕拉宽变形。
	   宽屏下这一列固定 480px，所以原来按 vw 算的尺寸在这里换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			background: #8a0c19;
		}
		.page {
			max-width: 480px;
			background: var(--red);
			box-shadow: 0 0 40px rgba(0, 0, 0, 0.18);
		}
		.cover {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.mb {
			right: calc(50% - 220px);
		}
	}
</style>
