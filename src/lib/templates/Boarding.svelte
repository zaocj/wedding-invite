<!--
  海岛度假 · 登机牌
  天空蓝、海水青、珊瑚橘、沙滩米白，明亮的度假感。全部用 CSS / SVG 画，不需要额外图片。
  开屏（src/lib/scripts/boarding.js）：卡通大飞机（机身写着两人名字）从左下飞进来，在上方巡航，云和气流往后掠
  → 航空信封从飞机下面掉下来 → 翻面变成登机牌 → 入境章盖下；
  轻触后飞机加速飞走，存根沿虚线撕掉落下、登机牌追着飞机飞走，整块开屏向上收起。
  字体：站酷快乐体（中文标题）+ Caveat（手写）+ 系统无衬线粗体（航班号、时间这类「票面字」）。
  JS 运行时才加的 class（play / open / go / in / shown / lock / on / has）写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/boarding.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 邮票齿孔方图两列，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	/** 航班号：WED + 月日，如 WED0501 */
	const flight = $derived(t.M ? `WED${pad(t.M)}${pad(t.D)}` : 'WED520');
	const board = $derived(data.receptionTime || t.hm);
	/** 机身上名字的字数，太长就压缩到机身条带里 */
	const nmLen = $derived([...data.groom].length + [...data.bride].length + 2);

	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'亲爱的旅客：',
					'我们即将从「心动」出发，飞往「余生」。这趟航班只有两个座位，但我们希望起飞那天，你就在送机的人群里。',
					`${t.monthDayZh || '那一天'}，请带上好心情准时登机，我们在终点等你。`
				]
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');

	const fontLinks = fontCssUrls(['zcool-kuaile', 'caveat']);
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

{#snippet plane(cls: string)}
	<svg class={cls} viewBox="0 0 120 44" aria-hidden="true">
		<path d="M10 24 3 5h10l15 14h66c14 0 22 3 22 7s-8 7-22 7H22c-8 0-12-4-12-9z" fill="#fff" />
		<path d="M28 27h88c-3 3-10 6-22 6H22c-6 0-10-2-11-6z" fill="#dfeef4" />
		<path d="M3 5h10l15 14H12z" fill="#ff7a59" />
		<path d="M50 27h22L57 42h-8z" fill="#c9dfe9" />
		<path d="M30 24h80" stroke="#ff7a59" stroke-width="2" />
		<g fill="#17aebf">
			<circle cx="40" cy="21.5" r="1.7" /><circle cx="47" cy="21.5" r="1.7" /><circle cx="54" cy="21.5" r="1.7" />
			<circle cx="61" cy="21.5" r="1.7" /><circle cx="68" cy="21.5" r="1.7" /><circle cx="75" cy="21.5" r="1.7" />
			<circle cx="82" cy="21.5" r="1.7" /><path d="M100 19.5h6c3 0 5 1 6 3h-12z" />
		</g>
	</svg>
{/snippet}

{#snippet head(en: string, cn: string, no: string)}
	<header class="hd rv">
		<span class="hd-no">{no}</span>
		<div>
			<h2>{cn}</h2>
			<p>{en}</p>
		</div>
	</header>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="bd-cv" data-cover role="button" tabindex="0" aria-label="轻触，登机">
			<div class="sky" aria-hidden="true">
				<i class="sun"></i>
				<i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><i class="cl c4"></i>
				<i class="spd s1"></i><i class="spd s2"></i><i class="spd s3"></i>
				<div class="sea"><i class="foam"></i><i class="glint"></i></div>
			</div>

			<!-- 卡通大飞机，机身写着两人的名字 -->
			<div class="jet" aria-hidden="true">
				<div class="jet-b">
					<i class="puff p1"></i><i class="puff p2"></i><i class="puff p3"></i><i class="puff p4"></i>
					<svg viewBox="0 0 320 170">
						<g stroke="#13364c" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
							<path d="M156 90 206 40h24l-26 50z" fill="#0f93a3" />
							<path d="M44 88C36 62 32 34 38 16c8-5 19-3 25 4l36 62z" fill="#ff7a59" />
							<path d="M34 94 8 80l7-8 50 14z" fill="#ff9b80" />
							<path d="M40 92c0-22 30-36 80-36h116c42 0 70 20 70 44s-28 36-70 36H112c-44 0-72-18-72-44z" fill="url(#bd-body)" />
							<path d="M66 108h226c-6 12-26 28-56 28H112c-22 0-38-8-46-28z" fill="#ff7a59" />
							<path d="M256 64c20 0 38 10 44 26h-38c-4-8-6-17-6-26z" fill="#8ee0f7" />
							<g fill="#8ee0f7">
								<circle cx="108" cy="84" r="9" /><circle cx="134" cy="84" r="9" /><circle cx="160" cy="84" r="9" />
								<circle cx="186" cy="84" r="9" /><circle cx="212" cy="84" r="9" />
							</g>
							<path d="M150 112 210 162h28l-24-50z" fill="#17aebf" />
						</g>
						<g fill="#fff" opacity="0.85">
							<circle cx="105" cy="81" r="2.6" /><circle cx="131" cy="81" r="2.6" /><circle cx="157" cy="81" r="2.6" />
							<circle cx="183" cy="81" r="2.6" /><circle cx="209" cy="81" r="2.6" /><path d="M266 70c8 1 16 5 20 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
						</g>
						<path d="M51 40c-4-5-12-2-9 5 2 4 9 8 9 8s7-4 9-8c3-7-5-10-9-5z" fill="#fff" />
						<text
							class="jet-nm"
							x="180"
							y="130"
							text-anchor="middle"
							textLength={nmLen > 10 ? 200 : undefined}
							lengthAdjust="spacingAndGlyphs">{data.groom} ♥ {data.bride}</text
						>
						<g class="prop">
							<ellipse cx="308" cy="100" rx="5" ry="40" fill="#13364c" opacity="0.55" />
						</g>
						<circle cx="306" cy="100" r="8" fill="#ffd54a" stroke="#13364c" stroke-width="3.5" />
						<defs>
							<linearGradient id="bd-body" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0" stop-color="#ffffff" />
								<stop offset="1" stop-color="#dcebf2" />
							</linearGradient>
						</defs>
					</svg>
				</div>
			</div>

			<!-- 邀请函：先是航空信封，翻过来是登机牌 -->
			<div class="inv">
				<div class="card">
					<div class="face front">
						<div class="env">
							<span class="pa">PAR AVION · 航空信</span>
							<i class="env-st" aria-hidden="true">{@render plane('st-pl')}</i>
							<p class="ttl">婚礼邀请函</p>
							<p class="ttl-en">Wedding Invitation</p>
							<div class="addr">
								<p><small>TO</small>亲爱的你</p>
								<p><small>FROM</small>{data.groom} &amp; {data.bride}</p>
							</div>
						</div>
					</div>
					<div class="face back pass">
						<div class="p-top">
							<b>喜帖航空</b><span>BOARDING PASS</span>
						</div>
						<div class="p-main">
							<div class="route">
								<p><b>LOVE</b><small>心动</small></p>
								{@render plane('rt')}
								<p><b>EVER</b><small>余生</small></p>
							</div>
							<dl class="info">
								<div class="w2"><dt>旅客 Passengers</dt><dd>{data.groom} &amp; {data.bride}</dd></div>
								<div><dt>航班 Flight</dt><dd>{flight}</dd></div>
								<div><dt>日期 Date</dt><dd>{t.dateDot}</dd></div>
								<div><dt>登机 Boarding</dt><dd>{board}</dd></div>
								<div><dt>登机口 Gate</dt><dd>520</dd></div>
								<div><dt>座位 Seat</dt><dd>1A·1B</dd></div>
							</dl>
							<div class="stamp" aria-hidden="true">
								<span>JUST MARRIED</span>
								<b>{t.M ? `${pad(t.M)}.${pad(t.D)}` : '♥'}</b>
								<span>{t.Y || ''} ✈ 入境</span>
							</div>
						</div>
						<div class="stub">
							<i class="bars" aria-hidden="true"></i>
							<p><b>{data.venue}</b><small>请于 {board} 前登机 · 祝旅途愉快</small></p>
						</div>
					</div>
				</div>
			</div>
			<p class="cv-tap"><span>轻触 · 登机</span></p>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 首屏：舷窗里的照片 -->
		<section class="hero">
			<i class="cl h1" aria-hidden="true"></i><i class="cl h2" aria-hidden="true"></i>
			<p class="kick rs" style="--d:.15s">Bon voyage · Just married</p>
			<h1 class="h-nm rs" style="--d:.3s">{data.groom}<span>♥</span>{data.bride}</h1>
			<div class="win rs" style="--d:.45s">
				<div class="win-in">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />
					{:else}
						<div class="win-ph" aria-hidden="true"><i class="cl wc1"></i><i class="cl wc2"></i></div>
					{/if}
				</div>
				<i class="shade" aria-hidden="true"></i>
			</div>
			<p class="h-fl rs" style="--d:.6s"><b>{flight}</b>{t.dateYMD} · {t.weekZh}{data.city ? ` · ${data.city}` : ''}</p>
		</section>

		<!-- 旅客须知 -->
		<section class="sec">
			{@render head('Dear passenger', '旅客须知', '01')}
			<div class="note rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<p class="sig">{data.groom} &amp; {data.bride}</p>
			</div>
		</section>

		<!-- 航班信息 -->
		<section class="sec">
			{@render head('Flight info', '航班信息', '02')}
			<div class="board rv">
				<div class="b-row"><span>航班</span><b>{flight}</b></div>
				<div class="b-row"><span>日期</span><b>{t.dateDot} {t.weekZh}</b></div>
				{#if data.receptionTime}<div class="b-row"><span>登机</span><b>{data.receptionTime}</b></div>{/if}
				<div class="b-row"><span>起飞</span><b>{t.hm}</b></div>
				{#if data.lunar}<div class="b-row"><span>农历</span><b>{data.lunar}</b></div>{/if}
			</div>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p class="cd-t">距离起飞还有</p>
				<div class="flaps" data-cd-cells>
					<p><b data-cd="d">--</b><small>DAYS</small></p>
					<p><b data-cd="h">--</b><small>HRS</small></p>
					<p><b data-cd="m">--</b><small>MIN</small></p>
					<p><b data-cd="s">--</b><small>SEC</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="今天起飞，就等你了" data-after="已安全降落，谢谢同行"></p>
			</div>
			{#if data.schedule.length}
				<ol class="tt rv">
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
							<em>准点</em>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 相册：邮票 -->
		{#if gallery.length}
			<section class="sec">
				{@render head('Postcards from us', '旅途明信片', '03')}
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="g rv" style="--r:{[-2, 1.5, 2, -1.5][i % 4]}deg" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="st">
									<div class="st-im">
										{#if p.url}<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" />{/if}
									</div>
									<span class="st-v" aria-hidden="true">{5 + (i % 4) * 5}<small>分</small></span>
								</div>
								{#if cap}<figcaption>{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
					{#if album.hint && gallery.some((p) => p.url)}<p class="hint">轻触邮票，查看大图</p>{/if}
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="旅途明信片"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--coral);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--teal);--al-font:var(--fun)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 目的地 -->
		<section class="sec">
			{@render head('Destination', '目的地', '04')}
			<div class="dest rv">
				<svg class="path" viewBox="0 0 300 70" aria-hidden="true">
					<path d="M14 56C80 6 200 0 284 30" fill="none" stroke="#17aebf" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" />
					<circle cx="14" cy="56" r="6" fill="#ff7a59" />
					<path d="M284 18c-6 0-10 4-10 9 0 7 10 17 10 17s10-10 10-17c0-5-4-9-10-9z" fill="#ff7a59" />
					<circle cx="284" cy="27" r="3.5" fill="#fff" />
				</svg>
				<p class="vn">{data.venue}</p>
				<p class="va">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
				<div class="acts">
					<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn coral" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
				</div>
			</div>
		</section>

		<!-- 值机 -->
		{#if data.rsvp}
			<section class="sec">
				{@render head('Check-in', '办理值机', '05')}
				<form
					class="ck rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="bd-ok"
					data-ok-yes="{'{name}'}，值机成功！{t.monthDayZh}见"
					data-ok-no="{'{name}'}，谢谢你，心意已托运"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="bd-n">旅客姓名</label><input id="bd-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="bd-c">同行人数</label>
						<select id="bd-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="bd-w">给机长留言</label><textarea id="bd-w" name="message" rows="3" maxlength="500"></textarea></div>
					<button class="btn coral send" type="submit">确认值机</button>
				</form>
				<p id="bd-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<i class="foam" aria-hidden="true"></i>
			{@render plane('f-pl')}
			<p class="bye rv">Have a lovely flight</p>
			<p class="ft rv">祝您旅途愉快<small>{data.groom} &amp; {data.bride} · {[t.dateDot, data.venue].filter(Boolean).join(' · ')}</small></p>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--sky: #8fd8f2;
		--sky2: #d9f4fb;
		--teal: #17aebf;
		--deep: #0d6e86;
		--coral: #ff7a59;
		--sun: #ffd54a;
		--sand: #fff6e4;
		--ink: #13364c;
		--mute: #5f7b8a;
		--line: rgba(19, 54, 76, 0.14);
		--fun: 'ZCOOL KuaiLe', 'PingFang SC', 'Microsoft YaHei', sans-serif;
		--hand: 'Caveat', 'Bradley Hand', cursive;
		--sans: -apple-system, 'Helvetica Neue', 'PingFang SC', 'Microsoft YaHei', sans-serif;
		--u: min(1vw, 0.47vh, 4.8px);
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--sand);
		color: var(--ink);
		font: 400 15px/1.9 var(--sans);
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

	/* 云：圆角条 + 两个鼓包 */
	.cl {
		position: absolute;
		width: var(--cw, 90px);
		height: calc(var(--cw, 90px) * 0.28);
		border-radius: 99px;
		background: #fff;
	}
	.cl::before,
	.cl::after {
		content: '';
		position: absolute;
		border-radius: 50%;
		background: #fff;
	}
	.cl::before {
		left: 16%;
		bottom: 30%;
		width: 38%;
		aspect-ratio: 1;
	}
	.cl::after {
		left: 42%;
		bottom: 22%;
		width: 46%;
		aspect-ratio: 1;
	}

	/* ---------- 开屏 ---------- */
	#bd-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		transition: transform 1s cubic-bezier(0.7, 0, 0.3, 1);
	}
	#bd-cv:global(.go) {
		transform: translateY(-100%);
	}
	.sky {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, #4cbff0 0%, var(--sky) 30%, var(--sky2) 70%, #fdf6e3 82%);
	}
	.sun {
		position: absolute;
		right: calc(var(--u) * 4);
		top: calc(3vh + env(safe-area-inset-top, 0px));
		width: calc(var(--u) * 20);
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle, #fff6c2 0 40%, var(--sun) 41% 62%, rgba(255, 213, 74, 0) 63%);
		box-shadow: 0 0 60px 30px rgba(255, 228, 120, 0.55);
		animation: pulse 3.5s ease-in-out infinite alternate;
	}
	@keyframes pulse {
		to {
			transform: scale(1.08);
		}
	}
	/* 云往后掠，显得飞机在往前飞 */
	.sky > .cl {
		opacity: 0.95;
		animation: drift var(--sp) linear var(--dl) infinite;
	}
	.c1 {
		--cw: calc(var(--u) * 30);
		--sp: 9s;
		--dl: -3s;
		top: 30vh;
	}
	.c2 {
		--cw: calc(var(--u) * 20);
		--sp: 13s;
		--dl: -9s;
		top: 3vh;
		opacity: 0.75 !important;
	}
	.c3 {
		--cw: calc(var(--u) * 36);
		--sp: 7s;
		--dl: -1s;
		top: 72vh;
	}
	.c4 {
		--cw: calc(var(--u) * 24);
		--sp: 11s;
		--dl: -6s;
		top: 58vh;
	}
	@keyframes drift {
		from {
			left: 105%;
		}
		to {
			left: -45%;
		}
	}
	.spd {
		position: absolute;
		left: 100%;
		width: calc(var(--u) * 22);
		height: 2px;
		border-radius: 2px;
		background: linear-gradient(90deg, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0));
		opacity: 0;
	}
	.s1 {
		top: 12vh;
	}
	.s2 {
		top: 21vh;
	}
	.s3 {
		top: 28vh;
	}
	#bd-cv:global(.play) .spd {
		animation: whoosh 1.1s linear infinite;
	}
	#bd-cv:global(.play) .s2 {
		animation-delay: 0.4s;
	}
	#bd-cv:global(.play) .s3 {
		animation-delay: 0.75s;
	}
	@keyframes whoosh {
		0% {
			opacity: 1;
			transform: translateX(0);
		}
		100% {
			opacity: 1;
			transform: translateX(calc(-100vw - var(--u) * 30));
		}
	}
	.sea {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 14vh;
		background: linear-gradient(180deg, #3fd0d6 0%, var(--teal) 40%, var(--deep) 100%);
	}
	.foam {
		position: absolute;
		left: 0;
		right: 0;
		top: -9px;
		height: 18px;
		background: radial-gradient(circle at 50% 100%, #fff 0 8px, transparent 9px) 0 0 / 26px 18px repeat-x;
		opacity: 0.9;
		animation: foam 4s linear infinite;
	}
	@keyframes foam {
		to {
			background-position: 26px 0;
		}
	}
	@keyframes glint {
		to {
			background-position:
				-64px 0,
				-22px 10px;
		}
	}
	.glint {
		position: absolute;
		inset: 30% 0 0;
		background:
			radial-gradient(7px 1.2px at 50% 50%, rgba(255, 255, 255, 0.75) 90%, transparent) 0 0 / 64px 20px,
			radial-gradient(5px 1px at 50% 50%, rgba(255, 255, 255, 0.6) 90%, transparent) 30px 10px / 52px 20px;
		animation: glint 7s linear infinite;
	}

	/* 大飞机：从左下飞进来，停在上方巡航，螺旋桨转、尾巴冒白烟 */
	.jet {
		position: absolute;
		left: 50%;
		top: calc(4vh + env(safe-area-inset-top, 0px));
		z-index: 3;
		width: calc(var(--u) * 92);
		margin-left: calc(var(--u) * -48);
		transform: translate(-130vw, 22vh) rotate(14deg) scale(0.7);
	}
	#bd-cv:global(.play) .jet {
		animation: jet-in 1.8s cubic-bezier(0.25, 0.9, 0.35, 1.08) 0.2s forwards;
	}
	@keyframes jet-in {
		60% {
			transform: translate(4vw, -1vh) rotate(-4deg) scale(1.02);
		}
		100% {
			transform: none;
		}
	}
	.jet-b {
		position: relative;
	}
	#bd-cv:global(.play) .jet-b {
		animation: cruise 2.4s ease-in-out 2s infinite alternate;
	}
	@keyframes cruise {
		0% {
			transform: translateY(0) rotate(-1deg);
		}
		100% {
			transform: translateY(calc(var(--u) * -2.5)) rotate(1.5deg);
		}
	}
	.jet svg {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		filter: drop-shadow(0 12px 14px rgba(13, 80, 110, 0.25));
	}
	.jet-nm {
		font: 400 21px var(--fun);
		fill: #fff;
		letter-spacing: 1px;
	}
	.prop {
		transform-box: fill-box;
		transform-origin: center;
		animation: prop 0.16s linear infinite;
	}
	@keyframes prop {
		50% {
			transform: scaleY(0.15);
		}
	}
	.puff {
		position: absolute;
		left: 6%;
		top: 50%;
		width: calc(var(--u) * 7);
		aspect-ratio: 1;
		border-radius: 50%;
		background: #fff;
		opacity: 0;
	}
	#bd-cv:global(.play) .puff {
		animation: puff 1.6s ease-out infinite;
	}
	#bd-cv:global(.play) .p2 {
		animation-delay: 0.4s;
	}
	#bd-cv:global(.play) .p3 {
		animation-delay: 0.8s;
	}
	#bd-cv:global(.play) .p4 {
		animation-delay: 1.2s;
	}
	@keyframes puff {
		0% {
			opacity: 0.95;
			transform: translate(0, 0) scale(0.4);
		}
		100% {
			opacity: 0;
			transform: translate(calc(var(--u) * -34), calc(var(--u) * 3)) scale(1.8);
		}
	}
	#bd-cv:global(.open) .jet {
		animation: jet-out 1.1s cubic-bezier(0.5, 0, 0.8, 0.4) forwards;
	}
	@keyframes jet-out {
		from {
			transform: none;
		}
		to {
			transform: translate(130vw, -26vh) rotate(-16deg) scale(1.2);
		}
	}

	/* 邀请函：从飞机肚子下面掉下来，翻面 */
	.inv {
		position: absolute;
		left: 50%;
		top: calc(33vh + env(safe-area-inset-top, 0px));
		z-index: 2;
		width: calc(var(--u) * 84);
		margin-left: calc(var(--u) * -42);
		perspective: 1400px;
		opacity: 0;
	}
	#bd-cv:global(.play) .inv {
		animation: drop 1.2s cubic-bezier(0.3, 1.25, 0.5, 1) 1.9s forwards;
	}
	@keyframes drop {
		0% {
			opacity: 1;
			transform: translateY(-16vh) scale(0.12) rotate(-25deg);
		}
		100% {
			opacity: 1;
			transform: none;
		}
	}
	.card {
		display: grid;
		transform-style: preserve-3d;
	}
	#bd-cv:global(.play) .card {
		animation: flip 1.1s cubic-bezier(0.5, 0, 0.3, 1.15) 3.4s forwards;
	}
	@keyframes flip {
		0% {
			transform: none;
		}
		50% {
			transform: rotateY(90deg) scale(1.08);
		}
		100% {
			transform: rotateY(180deg);
		}
	}
	.face {
		grid-area: 1 / 1;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}
	.back {
		transform: rotateY(180deg);
	}
	/* 航空信封：红蓝斜纹边 */
	.front {
		display: flex;
		padding: calc(var(--u) * 2.6);
		border-radius: calc(var(--u) * 3);
		background: repeating-linear-gradient(
			135deg,
			var(--coral) 0 calc(var(--u) * 4),
			#fff calc(var(--u) * 4) calc(var(--u) * 6),
			var(--teal) calc(var(--u) * 6) calc(var(--u) * 10),
			#fff calc(var(--u) * 10) calc(var(--u) * 12)
		);
		box-shadow: 0 18px 30px rgba(19, 54, 76, 0.22);
	}
	.env {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding: calc(var(--u) * 6) calc(var(--u) * 6);
		border-radius: calc(var(--u) * 1.6);
		background: #fffdf7;
	}
	.pa {
		position: absolute;
		left: calc(var(--u) * 5);
		top: calc(var(--u) * 5);
		padding: calc(var(--u) * 1) calc(var(--u) * 2.4);
		border: 1.5px solid var(--deep);
		border-radius: 4px;
		font: 800 calc(var(--u) * 2.6) / 1 var(--sans);
		letter-spacing: 0.16em;
		color: var(--deep);
	}
	.env-st {
		position: absolute;
		right: calc(var(--u) * 5);
		top: calc(var(--u) * 4);
		display: grid;
		place-items: center;
		width: calc(var(--u) * 15);
		height: calc(var(--u) * 18);
		background: var(--sky);
		outline: 2px dashed #fff;
		outline-offset: -4px;
		box-shadow: 0 0 0 3px #fff, 0 2px 6px rgba(19, 54, 76, 0.2);
		transform: rotate(5deg);
	}
	.env-st :global(.st-pl) {
		width: 80%;
	}
	.ttl {
		margin-top: calc(var(--u) * 8);
		text-align: center;
		font: 400 calc(var(--u) * 10) / 1.2 var(--fun);
		letter-spacing: 0.1em;
		color: var(--ink);
	}
	.ttl-en {
		text-align: center;
		font: 600 calc(var(--u) * 6.6) / 1.2 var(--hand);
		color: var(--coral);
	}
	.addr {
		margin-top: calc(var(--u) * 7);
		display: grid;
		gap: calc(var(--u) * 3);
	}
	.addr p {
		display: flex;
		align-items: baseline;
		gap: calc(var(--u) * 3);
		padding-bottom: calc(var(--u) * 1.6);
		border-bottom: 1.5px dashed var(--line);
		font: 400 calc(var(--u) * 5) / 1.2 var(--fun);
		color: var(--ink);
	}
	.addr small {
		flex: none;
		width: calc(var(--u) * 12);
		font: 800 calc(var(--u) * 2.6) / 1 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}

	/* 登机牌（信封背面） */
	.pass {
		position: relative;
		border-radius: calc(var(--u) * 3);
		background: #fff;
		box-shadow: 0 18px 30px rgba(19, 54, 76, 0.22);
	}
	.p-top {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		padding: calc(var(--u) * 3) calc(var(--u) * 5);
		border-radius: calc(var(--u) * 3) calc(var(--u) * 3) 0 0;
		background: var(--teal);
		color: #fff;
	}
	.p-top b {
		font: 400 calc(var(--u) * 5) / 1.2 var(--fun);
		letter-spacing: 0.1em;
	}
	.p-top span {
		font: 800 calc(var(--u) * 2.6) / 1 var(--sans);
		letter-spacing: 0.2em;
	}
	.p-main {
		position: relative;
		padding: calc(var(--u) * 4) calc(var(--u) * 5) calc(var(--u) * 4);
	}
	.route {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.route p {
		text-align: center;
	}
	.route b {
		display: block;
		font: 800 calc(var(--u) * 11) / 1 var(--sans);
		letter-spacing: 0.02em;
		color: var(--ink);
	}
	.route small {
		display: block;
		margin-top: calc(var(--u) * 1);
		font: 400 calc(var(--u) * 3.4) / 1 var(--fun);
		color: var(--coral);
		letter-spacing: 0.3em;
		padding-left: 0.3em;
	}
	.route :global(.rt) {
		width: calc(var(--u) * 16);
		filter: drop-shadow(0 0 0.5px var(--ink)) drop-shadow(0 0 0.5px var(--ink));
	}
	.info {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1.3fr) minmax(0, 0.8fr);
		gap: calc(var(--u) * 2.6) calc(var(--u) * 3);
		margin-top: calc(var(--u) * 4);
		padding-top: calc(var(--u) * 3.6);
		border-top: 1px solid var(--line);
	}
	.info .w2 {
		grid-column: 1 / -1;
	}
	.info dt {
		font: 600 calc(var(--u) * 2.4) / 1.2 var(--sans);
		letter-spacing: 0.04em;
		color: var(--mute);
	}
	.info dd {
		margin: calc(var(--u) * 0.8) 0 0;
		font: 800 calc(var(--u) * 4) / 1.15 var(--sans);
		color: var(--ink);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.info .w2 dd {
		font: 400 calc(var(--u) * 5.6) / 1.2 var(--fun);
		letter-spacing: 0.06em;
	}
	/* 入境章 */
	.stamp {
		position: absolute;
		right: calc(var(--u) * 3);
		bottom: calc(var(--u) * -9);
		z-index: 2;
		width: calc(var(--u) * 25);
		aspect-ratio: 1;
		display: grid;
		place-content: center;
		text-align: center;
		border-radius: 50%;
		border: 2px solid var(--coral);
		box-shadow:
			inset 0 0 0 3px #fff,
			inset 0 0 0 4.5px var(--coral);
		color: var(--coral);
		opacity: 0;
		transform: rotate(-16deg) scale(2.4);
		mix-blend-mode: multiply;
	}
	.stamp span {
		font: 800 calc(var(--u) * 2.3) / 1.3 var(--sans);
		letter-spacing: 0.12em;
	}
	.stamp b {
		font: 800 calc(var(--u) * 7) / 1.05 var(--sans);
	}
	#bd-cv:global(.play) .stamp {
		animation: thump 0.45s cubic-bezier(0.5, 0, 0.7, 1.4) 4.6s forwards;
	}
	@keyframes thump {
		70% {
			opacity: 0.9;
			transform: rotate(-16deg) scale(0.92);
		}
		100% {
			opacity: 0.88;
			transform: rotate(-16deg) scale(1);
		}
	}
	/* 存根：上面一条虚线和两个半圆缺口 */
	.stub {
		position: relative;
		display: flex;
		align-items: center;
		gap: calc(var(--u) * 4);
		padding: calc(var(--u) * 4) calc(var(--u) * 5);
		border-top: 2px dashed var(--line);
		background:
			radial-gradient(circle at 0 0, var(--sky2) 0 calc(var(--u) * 2.6), transparent calc(var(--u) * 2.6 + 0.5px)),
			radial-gradient(circle at 100% 0, var(--sky2) 0 calc(var(--u) * 2.6), transparent calc(var(--u) * 2.6 + 0.5px)),
			#fbfdfe;
		border-radius: 0 0 calc(var(--u) * 3) calc(var(--u) * 3);
		transform-origin: 0 0;
	}
	.bars {
		flex: none;
		width: calc(var(--u) * 26);
		height: calc(var(--u) * 11);
		background: repeating-linear-gradient(
			90deg,
			var(--ink) 0 2px,
			transparent 2px 4px,
			var(--ink) 4px 5px,
			transparent 5px 8px,
			var(--ink) 8px 11px,
			transparent 11px 12px
		);
	}
	.stub p {
		min-width: 0;
	}
	.stub b {
		display: block;
		font: 400 calc(var(--u) * 4.4) / 1.3 var(--fun);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.stub small {
		display: block;
		margin-top: calc(var(--u) * 1);
		font: 500 calc(var(--u) * 2.6) / 1.4 var(--sans);
		color: var(--mute);
	}
	/* 轻触：存根撕下落下，登机牌追着飞机飞走 */
	#bd-cv:global(.open) .stub {
		animation: tear 1s cubic-bezier(0.5, 0, 0.8, 0.5) forwards;
	}
	@keyframes tear {
		25% {
			transform: rotate(7deg);
		}
		100% {
			transform: translateY(70vh) rotate(28deg);
			opacity: 0;
		}
	}
	#bd-cv:global(.open) .inv {
		animation: away 1s cubic-bezier(0.6, 0, 0.4, 1) 0.35s both;
	}
	@keyframes away {
		from {
			opacity: 1;
			transform: none;
		}
		to {
			opacity: 1;
			transform: translate(60vw, -110vh) rotate(16deg);
		}
	}
	.cv-tap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(28px + env(safe-area-inset-bottom, 0px));
		z-index: 4;
		text-align: center;
		opacity: 0;
	}
	.cv-tap span {
		display: inline-block;
		padding: 11px 26px;
		border-radius: 99px;
		background: var(--coral);
		color: #fff;
		font: 700 14px/1.3 var(--sans);
		letter-spacing: 0.24em;
		box-shadow: 0 8px 18px rgba(255, 122, 89, 0.4);
	}
	#bd-cv:global(.play) .cv-tap {
		animation:
			fade 0.8s ease 5s forwards,
			bob 2.2s ease-in-out 5.8s infinite;
	}
	#bd-cv:global(.open) .cv-tap {
		animation: none;
		opacity: 0;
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
		padding: 64px 24px 40px;
		text-align: center;
		background: linear-gradient(180deg, var(--sky) 0%, var(--sky2) 62%, var(--sand) 100%);
		overflow: hidden;
	}
	.hero .cl {
		opacity: 0.9;
	}
	.h1 {
		--cw: 120px;
		left: -30px;
		top: 30px;
	}
	.h2 {
		--cw: 90px;
		right: -20px;
		top: 210px;
	}
	.kick {
		position: relative;
		font: 600 24px/1.2 var(--hand);
		color: var(--deep);
	}
	.h-nm {
		position: relative;
		margin-top: 6px;
		font: 400 38px/1.3 var(--fun);
		letter-spacing: 0.06em;
	}
	.h-nm span {
		margin: 0 0.3em;
		font-size: 0.7em;
		color: var(--coral);
	}
	/* 舷窗 */
	.win {
		position: relative;
		width: 74%;
		margin: 26px auto 0;
		padding: 16px;
		border-radius: 46% / 38%;
		background: linear-gradient(160deg, #ffffff, #e3eef3);
		box-shadow:
			0 18px 34px rgba(19, 54, 76, 0.18),
			inset 0 -4px 10px rgba(19, 54, 76, 0.1);
	}
	.win-in {
		position: relative;
		aspect-ratio: 3 / 4;
		overflow: hidden;
		border-radius: 44% / 36%;
		background: linear-gradient(180deg, #5cc6ee, var(--sky2));
		box-shadow:
			inset 0 0 0 3px #cfdfe7,
			inset 0 6px 16px rgba(19, 54, 76, 0.25);
	}
	.win-in > img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.win-ph {
		position: relative;
		height: 100%;
	}
	.wc1 {
		--cw: 110px;
		left: 10%;
		top: 30%;
	}
	.wc2 {
		--cw: 70px;
		right: 8%;
		top: 60%;
	}
	.shade {
		position: absolute;
		left: 26%;
		right: 26%;
		top: 8px;
		height: 8px;
		border-radius: 8px;
		background: #d4e3ea;
	}
	.h-fl {
		position: relative;
		margin-top: 24px;
		font: 600 13px/1.6 var(--sans);
		letter-spacing: 0.12em;
		color: var(--mute);
	}
	.h-fl b {
		display: inline-block;
		margin-right: 10px;
		padding: 2px 10px;
		border-radius: 6px;
		background: var(--ink);
		color: var(--sun);
		font: 800 12px/1.6 var(--sans);
		letter-spacing: 0.14em;
	}

	/* ---------- 节 ---------- */
	.sec {
		padding: 50px 22px 10px;
	}
	.hd {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-bottom: 20px;
	}
	.hd-no {
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 12px;
		background: var(--teal);
		color: #fff;
		font: 800 16px/1 var(--sans);
		transform: rotate(-6deg);
	}
	.hd h2 {
		font: 400 24px/1.2 var(--fun);
		letter-spacing: 0.08em;
	}
	.hd p {
		font: 600 20px/1.1 var(--hand);
		color: var(--coral);
	}

	.note {
		padding: 22px 20px;
		border-radius: 18px;
		background: #fff;
		border-left: 6px solid var(--teal);
		box-shadow: 0 10px 24px rgba(19, 54, 76, 0.08);
	}
	.note p + p {
		margin-top: 0.6em;
	}
	.sig {
		text-align: right;
		font: 600 24px/1.3 var(--hand);
		color: var(--deep);
	}

	.board {
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 24px rgba(19, 54, 76, 0.08);
		overflow: hidden;
	}
	.b-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding: 14px 18px;
	}
	.b-row + .b-row {
		border-top: 1px dashed var(--line);
	}
	.b-row span {
		font: 600 13px/1.4 var(--sans);
		color: var(--mute);
		letter-spacing: 0.1em;
	}
	.b-row b {
		font: 800 17px/1.4 var(--sans);
		letter-spacing: 0.04em;
	}
	.cd {
		margin-top: 22px;
		padding: 18px 14px;
		border-radius: 18px;
		background: var(--ink);
		color: #fff;
	}
	.cd-t {
		text-align: center;
		font: 400 16px/1.4 var(--fun);
		letter-spacing: 0.2em;
		color: rgba(255, 255, 255, 0.8);
	}
	.flaps {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 8px;
		margin-top: 12px;
	}
	.flaps p {
		text-align: center;
	}
	/* 翻牌：上下两半色差 + 中缝 */
	.flaps b {
		position: relative;
		display: block;
		padding: 12px 0;
		border-radius: 8px;
		background: linear-gradient(180deg, #24506a 0 50%, #1c4259 50%);
		color: var(--sun);
		font: 800 30px/1 var(--sans);
		font-variant-numeric: tabular-nums;
		box-shadow: 0 3px 0 rgba(0, 0, 0, 0.25);
	}
	.flaps b::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 50%;
		height: 2px;
		margin-top: -1px;
		background: var(--ink);
	}
	.flaps small {
		display: block;
		margin-top: 6px;
		font: 700 10px/1 var(--sans);
		letter-spacing: 0.2em;
		color: rgba(255, 255, 255, 0.6);
	}
	.cdt {
		text-align: center;
		font: 400 20px/1.6 var(--fun);
		color: var(--sun);
	}
	.cdt:empty {
		display: none;
	}
	.tt {
		list-style: none;
		margin: 22px 0 0;
		padding: 0;
		border-radius: 16px;
		background: #fff;
		box-shadow: 0 10px 24px rgba(19, 54, 76, 0.08);
	}
	.tt li {
		display: grid;
		grid-template-columns: 58px minmax(0, 1fr) auto;
		gap: 12px;
		align-items: baseline;
		padding: 14px 18px;
	}
	.tt li + li {
		border-top: 1px dashed var(--line);
	}
	.tt time {
		font: 800 17px/1.4 var(--sans);
		font-variant-numeric: tabular-nums;
		color: var(--deep);
	}
	.tt span {
		font: 600 15px/1.6 var(--sans);
	}
	.tt small {
		display: block;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}
	.tt em {
		font: 700 11px/1 var(--sans);
		font-style: normal;
		padding: 4px 8px;
		border-radius: 99px;
		background: #e2f7ea;
		color: #1f9a57;
		letter-spacing: 0.1em;
	}

	/* 邮票：四边齿孔 */
	.gal {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 22px 16px;
	}
	.g {
		margin: 0;
		transform: rotate(var(--r));
		filter: drop-shadow(0 6px 10px rgba(19, 54, 76, 0.16));
		cursor: zoom-in;
	}
	.st {
		position: relative;
		padding: 12px;
		background: #fff;
		-webkit-mask:
			linear-gradient(#000 0 0) center / calc(100% - 12px) calc(100% - 12px) no-repeat,
			radial-gradient(circle, #0000 4.5px, #000 5px) -6px -6px / 12px 12px round;
		mask:
			linear-gradient(#000 0 0) center / calc(100% - 12px) calc(100% - 12px) no-repeat,
			radial-gradient(circle, #0000 4.5px, #000 5px) -6px -6px / 12px 12px round;
	}
	.st-im {
		aspect-ratio: 4 / 5;
		background: linear-gradient(180deg, #5cc6ee, #bfeaf5 60%, #3fd0d6 60%, var(--teal));
	}
	.st-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.st-v {
		position: absolute;
		right: 18px;
		top: 16px;
		font: 800 18px/1 var(--sans);
		color: #fff;
		text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
	}
	.st-v small {
		font-size: 10px;
	}
	.g figcaption {
		margin-top: 8px;
		text-align: center;
		font: 600 19px/1.2 var(--hand);
		color: var(--deep);
	}
	.hint {
		margin-top: 18px;
		text-align: center;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.dest {
		padding: 18px 20px 22px;
		border-radius: 18px;
		background: #fff;
		box-shadow: 0 10px 24px rgba(19, 54, 76, 0.08);
	}
	.path {
		display: block;
		width: 100%;
		height: auto;
	}
	.vn {
		margin-top: 8px;
		font: 400 24px/1.4 var(--fun);
		letter-spacing: 0.04em;
	}
	.va {
		margin-top: 4px;
		font: 400 14px/1.8 var(--sans);
		color: var(--mute);
	}
	.acts {
		display: flex;
		gap: 10px;
		margin-top: 16px;
	}
	.btn {
		display: inline-grid;
		place-items: center;
		min-height: 48px;
		padding: 0 22px;
		border-radius: 99px;
		font: 700 14px/1 var(--sans);
		letter-spacing: 0.12em;
		text-decoration: none;
	}
	.btn.line {
		border: 1.5px solid var(--teal);
		background: transparent;
		color: var(--deep);
	}
	.btn.coral {
		border: 0;
		background: var(--coral);
		color: #fff;
		box-shadow: 0 6px 14px rgba(255, 122, 89, 0.3);
	}

	.ck {
		display: grid;
		gap: 16px;
		padding: 22px 20px;
		border-radius: 18px;
		background: #fff;
		box-shadow: 0 10px 24px rgba(19, 54, 76, 0.08);
	}
	.f label {
		display: block;
		font: 700 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
		color: var(--deep);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 1.5px solid var(--line);
		border-radius: 12px;
		background: var(--sand);
		color: var(--ink);
		font: 400 16px/1.5 var(--sans);
		resize: none;
	}
	.f select {
		min-height: 50px;
		-webkit-appearance: none;
		appearance: none;
		padding-right: 36px;
		background: var(--sand) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%230d6e86' stroke-width='1.4'/%3E%3C/svg%3E") right 14px center / 11px 7px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-color: var(--teal);
	}
	.send {
		width: 100%;
		min-height: 52px;
	}
	.ok {
		display: none;
		font: 400 21px/1.7 var(--fun);
		color: var(--deep);
	}

	footer {
		position: relative;
		margin-top: 70px;
		padding: 64px 24px 70px;
		background: linear-gradient(180deg, #3fd0d6, var(--teal) 40%, var(--deep));
		color: #fff;
		text-align: center;
	}
	footer .foam {
		animation-duration: 5s;
	}
	.f-pl {
		display: block;
		width: 96px;
		margin: 0 auto 10px;
		transform: rotate(-8deg);
	}
	.bye {
		font: 600 36px/1.2 var(--hand);
	}
	.ft {
		margin-top: 10px;
		font: 400 20px/1.6 var(--fun);
		letter-spacing: 0.16em;
	}
	.ft small {
		display: block;
		margin-top: 4px;
		font: 400 12px/1.8 var(--sans);
		letter-spacing: 0.06em;
		color: rgba(255, 255, 255, 0.8);
	}
	footer :global(.credit) {
		color: rgba(255, 255, 255, 0.9);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(255, 255, 255, 0.65);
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
		background: var(--coral);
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
		#bd-cv:global(.play) *,
		.rs {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		#bd-cv {
			transition: none !important;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #e3f3f8;
		}
		main {
			background: var(--sand);
			box-shadow: 0 0 40px rgba(19, 54, 76, 0.1);
		}
		#bd-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
