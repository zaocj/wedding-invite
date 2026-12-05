<!--
  红囍剪纸 · 正红底、金色字、自绘剪纸窗花和红灯笼，新人自邀和父母版都能用（data.audience）
  开屏（src/lib/scripts/papercut.js）：一张对折的红纸，金剪刀左闪右闪、咔嚓咔嚓，碎纸一块块掉下去，剩下一个「喜」
    → 红纸展开成「囍」，字后金光亮起 → 两只灯笼垂下来点亮 → 名字浮现；轻触后两半像两扇窗一样向外推开
  正文：照片放在圆窗 / 海棠窗 / 八角窗 / 月洞门里，婚书、吉期、宴设都是竖排，从右往左读。
  剪纸图案（mask）和碎片形状在 papercut-art.ts 里生成；剪刀落点和碎片掉落由 JS 按 data-order 依次触发，其余时间轴在 CSS 里。
  JS 运行时才加的 class（play / open / in / shown / lock / on / has）写成 :global(...)。
-->
<script lang="ts">
	import type { TemplateProps } from './types';
	import { albumOptions, autoScrollAttr, normalize } from './types';
	import Album from './Album.svelte';
	import { fontCssUrls, withMedia } from '$lib/media';
	import { amapUrl, dateTexts } from './format';
	import { ICP_URL, icpNumber } from '$lib/site';
	import Credit from './Credit.svelte';
	import { FLOWER_MASK, RING_MASK, SCRAP_ORDER, XI_MASK, XI_SCRAP_MASK, scraps } from './papercut-art';
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/papercut.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 窗花框照片墙，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const parents = $derived(data.audience !== 'couple');
	const brideSide = $derived(data.audience === 'bride-parents');
	/** 父母版按视角排先后、加称呼；新人版新郎在前 */
	const pair = $derived(
		brideSide
			? [
					{ role: '女儿', name: data.bride },
					{ role: '女婿', name: data.groom }
				]
			: parents
				? [
						{ role: '儿子', name: data.groom },
						{ role: '儿媳', name: data.bride }
					]
				: [
						{ role: '新郎', name: data.groom },
						{ role: '新娘', name: data.bride }
					]
	);
	const subtitle = $derived(
		data.coverSubtitle || (brideSide ? '爱女囍女婿新婚之喜' : parents ? '爱子囍儿媳新婚之喜' : '新婚之喜')
	);
	const hostLine = $derived(data.hosts?.length ? data.hosts.map((h) => `${h.label}${h.name}`).join('　') : '');
	const sign = $derived(
		hostLine ? `${hostLine} 敬邀` : parents ? `${brideSide ? '女方' : '男方'}家长 敬邀` : `${data.groom} ${data.bride} 敬邀`
	);

	const letter = $derived(
		data.letter?.length
			? data.letter
			: parents
				? [
						`谨定于${t.dateCn || '良辰吉日'}，`,
						`为${pair[0].role}${pair[0].name}、${pair[1].role}${pair[1].name}`,
						'举行结婚典礼，敬备喜筵，',
						'恭请阁下携眷光临，',
						'共沐喜悦。'
					]
				: [
						`我们将于${t.dateCn || '良辰吉日'}，`,
						'结为夫妇，敬备喜筵，',
						'恭请阁下携眷光临，',
						'同沾喜气，共证良缘。'
					]
	);
	/** 婚书竖排最有味道，但太长会横向溢出：超过 110 字改为横排 */
	const vertical = $derived(letter.join('').length <= 110);

	/** 竖排婚书里的时间用汉字：17:18 → 十七时十八分，16:00 → 十六时整 */
	const DIG = '〇一二三四五六七八九';
	const cnNum = (n: number) =>
		n <= 10 ? (n === 10 ? '十' : DIG[n]) : (n >= 20 ? DIG[Math.floor(n / 10)] : '') + '十' + (n % 10 ? DIG[n % 10] : '');
	const cnTime = (hm: string) => {
		const m = hm.match(/^(\d\d):(\d\d)$/);
		if (!m) return hm;
		const [h, mi] = [+m[1], +m[2]];
		return `${cnNum(h)}时${mi ? cnNum(mi) + '分' : '整'}`;
	};
	const timeLine = $derived(
		[data.receptionTime && `${cnTime(data.receptionTime)}迎宾`, t.hm && `${cnTime(t.hm)}${parents ? '开席' : '行礼'}`]
			.filter(Boolean)
			.join('　')
	);
	const place = $derived(data.city && !data.address.includes(data.city) ? `${data.city}${data.address}` : data.address);

	/** 相框形状轮流用：海棠窗、月洞门、八角窗、月洞门；第一张是大圆窗 */
	const SHAPES = ['hai', 'arch', 'oct', 'arch'];
	const shapeOf = (i: number) => (i === 0 ? 'moon' : SHAPES[(i - 1) % SHAPES.length]);

	/** 开屏：字后面往上飘的金粉（位置、延迟、时长、大小、横向漂移；写死，服务端每次输出一样） */
	const DUST = [
		[8, 0, 7, 3, 14], [18, 2.6, 8, 2, -10], [27, 1.2, 6.5, 4, 8], [36, 3.8, 7.5, 2, -12], [44, 0.6, 8.5, 3, 10],
		[52, 2.1, 7, 2, -8], [60, 4.4, 6.8, 3, 12], [68, 1.5, 7.8, 2, -14], [76, 3.1, 7.2, 4, 9], [85, 0.3, 8.2, 2, -9],
		[92, 2.9, 7.4, 3, 11], [14, 4.9, 7.9, 2, 7], [57, 5.6, 6.6, 2, -6], [81, 5.1, 7.6, 3, -11]
	].map(([x, d, t, s, dx]) => ({ x, d, t, s, dx }));

	/** 开屏：折起来的半张红纸切成的碎片（剪刀每剪一下掉一块） */
	const SCRAPS = scraps();

	const fontLinks = fontCssUrls(['ma-shan-zheng', 'noto-serif-sc']);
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

{#snippet lantern()}
	<svg class="ltn" viewBox="0 0 100 172" aria-hidden="true">
		<circle class="lg" cx="50" cy="74" r="66" fill="url(#pc-lglow)" />
		<rect x="47" y="0" width="6" height="9" fill="url(#pc-gd)" />
		<path d="M30 9H70L65 22H35Z" fill="url(#pc-gd)" />
		<ellipse cx="50" cy="74" rx="45" ry="53" fill="url(#pc-lt)" />
		<ellipse class="lb" cx="50" cy="74" rx="45" ry="53" fill="#ffd27a" />
		<g fill="none" stroke="#7d0910" stroke-opacity=".45" stroke-width="1.4">
			<ellipse cx="50" cy="74" rx="31" ry="53" />
			<ellipse cx="50" cy="74" rx="15" ry="53" />
			<path d="M50 21V127" />
		</g>
		<text x="50" y="87" text-anchor="middle" font-size="34" fill="#f7d58a" font-family="'Ma Shan Zheng','STKaiti','KaiTi',serif">囍</text>
		<path d="M35 126H65L70 139H30Z" fill="url(#pc-gd)" />
		<rect x="46" y="139" width="8" height="7" rx="2" fill="#e7b452" />
		<path d="M43 146H57L61 171H39Z" fill="#c8161d" />
		<path d="M45 146V170M50 146V171M55 146V170" stroke="#e7b452" stroke-width="1" opacity=".7" />
	</svg>
{/snippet}

{#snippet flower(cls: string, id: string)}
	<svg class={cls} viewBox="-150 -150 300 300" aria-hidden="true"><use href={id} x="-150" y="-150" width="300" height="300" /></svg>
{/snippet}

{#snippet head(char: string, title: string)}
	<header class="hd rv">
		<span class="dia"><b>{char}</b></span>
		<h2>{title}</h2>
	</header>
{/snippet}

{#snippet blank()}
	<span class="ph-x" aria-hidden="true">囍</span>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	<svg width="0" height="0" style="position:absolute" aria-hidden="true">
		<defs>
			<radialGradient id="pc-red" gradientUnits="userSpaceOnUse" cx="0" cy="-20" r="170">
				<stop offset="0" stop-color="#e4282d" /><stop offset=".7" stop-color="#cc161e" /><stop offset="1" stop-color="#a80e17" />
			</radialGradient>
			<linearGradient id="pc-gold" gradientUnits="userSpaceOnUse" x1="-150" y1="-150" x2="150" y2="150">
				<stop offset="0" stop-color="#f8dc94" /><stop offset=".45" stop-color="#e2a948" /><stop offset=".7" stop-color="#f3cf7c" /><stop offset="1" stop-color="#c98d2e" />
			</linearGradient>
			<linearGradient id="pc-gd" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#f8dc94" /><stop offset=".5" stop-color="#dca244" /><stop offset="1" stop-color="#f0c86e" />
			</linearGradient>
			<radialGradient id="pc-lt" cx=".42" cy=".38" r=".7">
				<stop offset="0" stop-color="#f2443c" /><stop offset=".6" stop-color="#cf1820" /><stop offset="1" stop-color="#8f0a12" />
			</radialGradient>
			<radialGradient id="pc-lglow">
				<stop offset="0" stop-color="#ffcf6b" stop-opacity=".75" /><stop offset=".5" stop-color="#ff9f3a" stop-opacity=".25" /><stop offset="1" stop-color="#ff9f3a" stop-opacity="0" />
			</radialGradient>
			<mask id="pc-mk" maskUnits="userSpaceOnUse" x="-150" y="-150" width="300" height="300">{@html FLOWER_MASK}</mask>
			<mask id="pc-rk" maskUnits="userSpaceOnUse" x="-150" y="-150" width="300" height="300">{@html RING_MASK}</mask>
			<mask id="pc-xk" maskUnits="userSpaceOnUse" x="-150" y="-150" width="300" height="300">{@html XI_MASK}</mask>
			<mask id="pc-xs" maskUnits="userSpaceOnUse" x="-150" y="-150" width="300" height="300">{@html XI_SCRAP_MASK}</mask>
		</defs>
		<symbol id="pc-flower" viewBox="-150 -150 300 300"><rect x="-150" y="-150" width="300" height="300" fill="url(#pc-red)" mask="url(#pc-mk)" /></symbol>
		<symbol id="pc-flower-g" viewBox="-150 -150 300 300"><rect x="-150" y="-150" width="300" height="300" fill="url(#pc-gold)" mask="url(#pc-mk)" /></symbol>
		<symbol id="pc-xi" viewBox="-150 -150 300 300"><rect x="-150" y="-150" width="300" height="300" fill="url(#pc-red)" mask="url(#pc-xk)" /></symbol>
		<symbol id="pc-ring" viewBox="-150 -150 300 300"><rect x="-150" y="-150" width="300" height="300" fill="url(#pc-gold)" mask="url(#pc-rk)" /></symbol>
	</svg>

	{#if !preview}
		<div id="pc-cv" data-cover role="button" tabindex="0" aria-label="轻触开启请帖">
			<div class="cv-lts">
				<div class="lt l"><div class="sw">{@render lantern()}</div></div>
				<div class="lt r"><div class="sw">{@render lantern()}</div></div>
			</div>
			<div class="cv-stage">
				<div class="cv-glow"></div>
				<!-- 字后面：一圈金线圆环慢慢描出来，八个小菱形点缀，再有金粉往上飘 -->
				<svg class="cv-ring" viewBox="-180 -180 360 360" aria-hidden="true">
					<circle class="rg1" r="174" pathLength="1" />
					<circle class="rg2" r="167" pathLength="1" />
					{#each [0, 45, 90, 135, 180, 225, 270, 315] as a (a)}
						<path class="rgd" d="M0 -176.5L3.5 -170.5L0 -164.5L-3.5 -170.5Z" transform="rotate({a})" style="--d:{5.3 + a / 900}s" />
					{/each}
				</svg>
				<div class="cv-dust" aria-hidden="true">
					{#each DUST as d, i (i)}<i style="left:{d.x}%;--d:{d.d}s;--t:{d.t}s;--s:{d.s}px;--dx:{d.dx}px"></i>{/each}
				</div>
				<div class="cv-win">
					<i class="sheet"></i>
					<div class="hf r">{@render flower('fl', '#pc-xi')}</div>
					<div class="hf l">{@render flower('fl', '#pc-xi')}</div>
					<!-- 折起来的半张红纸，切成碎片；每片都挖掉了喜字笔画，剪刀剪到哪片哪片掉下去 -->
					<svg class="cut" viewBox="-150 -150 300 300" aria-hidden="true" data-order={JSON.stringify(SCRAP_ORDER)}>
						{#each SCRAPS as p, i (i)}
							<path
								class="pz"
								d={p.d}
								data-x={p.x}
								data-y={p.y}
								fill="url(#pc-red)"
								stroke="url(#pc-red)"
								stroke-width=".8"
								mask="url(#pc-xs)"
								style="--dx:{p.dx}px;--rot:{p.rot}deg"
							/>
						{/each}
						<path class="fold" d="M0 -150V150" stroke="#7d0910" stroke-width="2" opacity=".5" />
					</svg>
					<!-- 剪刀：JS 改 left/top/--r 让它左右乱闪，刀口一直开合 -->
					<div class="scis">
						<svg viewBox="-40 -40 80 80">
							<g transform="rotate(-16)">
								<animateTransform attributeName="transform" type="rotate" values="-16;-1;-16" dur=".22s" repeatCount="indefinite" />
								<path d="M-2 -2L34 -0.6L-2 2.6Z" fill="url(#pc-gd)" />
								<path d="M0 0L-9 -5" stroke="#d9a03f" stroke-width="3" />
								<ellipse cx="-18" cy="-8" rx="9" ry="6.5" fill="none" stroke="#c8161d" stroke-width="3.6" />
							</g>
							<g transform="rotate(16)">
								<animateTransform attributeName="transform" type="rotate" values="16;1;16" dur=".22s" repeatCount="indefinite" />
								<path d="M-2 2L34 0.6L-2 -2.6Z" fill="url(#pc-gd)" />
								<path d="M0 0L-9 5" stroke="#d9a03f" stroke-width="3" />
								<ellipse cx="-18" cy="8" rx="9" ry="6.5" fill="none" stroke="#c8161d" stroke-width="3.6" />
							</g>
							<circle r="2.6" fill="#8a5a12" />
						</svg>
						<i class="spark"></i>
					</div>
				</div>
			</div>
			<div class="cv-tx">
				<p class="cv-s">{subtitle}</p>
				<p class="cv-nm">
					<span>{pair[0].name}</span><i>囍</i><span>{pair[1].name}</span>
				</p>
				<p class="cv-dt">{[t.dateYMD, t.weekZh].filter(Boolean).join(' · ')}</p>
			</div>
			<div class="cv-ft"><p class="cv-tap">轻触开启</p></div>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<section class="hero">
			<div class="h-lt l"><div class="sw">{@render lantern()}</div></div>
			<div class="h-lt r"><div class="sw">{@render lantern()}</div></div>
			<p class="h-k rs" style="--d:.15s">{subtitle}</p>
			<figure class="h-fr rs" style="--d:.35s">
				<div class="h-ph">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="" />
					{:else}
						{@render blank()}
					{/if}
				</div>
				{@render flower('ring', '#pc-ring')}
			</figure>
			<h1 class="h-nm rs" style="--d:.6s">
				{#each pair as p, i (i)}
					{#if i}<i>囍</i>{/if}
					<span>{#if parents}<small>{p.role}</small>{/if}{p.name}</span>
				{/each}
			</h1>
			<p class="h-dt rs" style="--d:.8s">{[t.dateYMD, t.weekZh].filter(Boolean).join(' · ')}</p>
			{#if data.lunar}<p class="h-lu rs" style="--d:.9s">{data.lunar}</p>{/if}
			{#if parents && hostLine}<p class="h-ho rs" style="--d:1s">{hostLine} 敬邀</p>{/if}
		</section>

		<section class="sec">
			{@render head('書', '婚书')}
			<div class="card rv">
				<div class={['vbox', vertical && 'v']}>
					{#each letter as line, i (i)}<p>{line}</p>{/each}
					<p class="sign">{sign}</p>
				</div>
				<span class="stamp" aria-hidden="true">囍</span>
			</div>
		</section>

		<section class="sec">
			{@render head('期', '吉期')}
			<div class="card rv">
				<div class="vbox v date">
					<p class="big">{t.dateCn}</p>
					<p>{[t.weekZh, data.lunar].filter(Boolean).join('　')}</p>
					{#if timeLine}<p>{timeLine}</p>{/if}
				</div>
			</div>
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<p class="cdn" data-cd-cells>距大喜之日还有<b data-cd="d">--</b>天</p>
				<p class="cdt" data-cd-text data-today="今日大喜 · 恭候光临" data-after="礼成 · 多谢你来"></p>
			</div>
		</section>

		{#if gallery.length}
			<section class="sec">
				{@render head('影', '合影')}
				{#if album.style === 'carousel'}
					<div class="wins" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = album.captions ? p.title || p.caption || '' : ''}
							<figure class={['win', 'rv', shapeOf(i)]} data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
								<div class="fr">
									<div class="pic">
										{#if p.url}
											<img src={p.url} alt={cap || `照片 ${i + 1}`} loading="lazy" decoding="async" draggable="false" />
										{:else}
											{@render blank()}
										{/if}
									</div>
								</div>
								{#if cap}<figcaption>{cap}</figcaption>{/if}
							</figure>
						{/each}
					</div>
				{:else}
					<Album
						photos={gallery}
						options={album}
						label="合影"
						theme="--al-ink:var(--cream);--al-muted:var(--gold2);--al-accent:var(--gold);--al-card:var(--paper);--al-card-ink:var(--ink);--al-card-accent:var(--red);--al-font:var(--brush);--al-gutter:24px"
					/>
				{/if}
			</section>
		{/if}

		<section class="sec">
			{@render head('宴', '宴设')}
			<div class="card rv">
				<div class="vbox v ven">
					<p class="big">{data.venue}</p>
					<p class="addr">{place}</p>
					{#if timeLine}<p>{t.monthDayZh}　{timeLine}</p>{/if}
				</div>
			</div>
			<div class="acts rv">
				<button class="btn" type="button" data-copy={data.address}>复制地址</button>
				<a class="btn gold" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
			</div>
		</section>

		{#if data.schedule.length}
			<section class="sec">
				{@render head('序', '流程')}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li>
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}

		{#if data.rsvp}
			<section class="sec" id="rsvp">
				{@render head('帖', '回帖')}
				<div class="card form rv">
					<form
						method="post"
						action="/api/rsvp"
						autocomplete="off"
						data-rsvp
						data-ok="pc-ok"
						data-ok-yes="{'{name}'}，回帖已收到，{t.monthDayZh}恭候光临"
						data-ok-no="{'{name}'}，心意已领，谢谢你告诉我们"
					>
						<input type="hidden" name="invitationId" value={invitationId} />
						<div class="f"><label for="pc-n">尊姓大名</label><input id="pc-n" name="name" type="text" maxlength="40" required /></div>
						<div class="f">
							<label for="pc-c">同行几位</label>
							<select id="pc-c" name="guests">
								<option value="1">一位</option>
								<option value="2">两位</option>
								<option value="3">三位</option>
								<option value="4">四位</option>
								<option value="5">五位及以上</option>
								<option value="0">此番不克前来</option>
							</select>
						</div>
						<div class="f"><label for="pc-w">贺词</label><textarea id="pc-w" name="message" rows="2" maxlength="500"></textarea></div>
						<button class="btn red send" type="submit">呈上回帖</button>
					</form>
					<p id="pc-ok" class="ok" role="status"></p>
				</div>
			</section>
		{/if}

		<footer>
			{@render flower('ft-fl rv', '#pc-flower-g')}
			<p class="end rv">恭候光临</p>
			<p class="ft-nm">{pair[0].name} · {pair[1].name}</p>
			{#if parents && hostLine}<p class="ft-ho">{hostLine} 敬邀</p>{/if}
			<small>{t.dateDot}{data.city ? ` · ${data.city}` : ''}</small>
			<Credit show={data.credit} {preview} />
			{#if !preview && icp}
				<p class="icp"><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></p>
			{/if}
		</footer>
	</main>
</div>

<style>
	.root {
		--red: #c8161d;
		--red2: #a8101a;
		--deep: #7a0911;
		--gold: #e8b65a;
		--gold2: #f3d38c;
		--cream: #fff1dc;
		--paper: #fff6e8;
		--ink: #3b1a10;
		--mute: #8a5b45;
		--brush: 'Ma Shan Zheng', 'STKaiti', 'Kaiti SC', 'KaiTi', cursive;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		/* 暗纹：细金线菱格 */
		--lattice: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36'%3E%3Cpath d='M18 0L36 18L18 36L0 18Z' fill='none' stroke='%23f3cf7c' stroke-opacity='.07' stroke-width='1'/%3E%3Ccircle cx='18' cy='18' r='1.4' fill='%23f3cf7c' fill-opacity='.1'/%3E%3C/svg%3E");
		--u: 1vw;
		min-height: 100vh;
		padding-top: env(safe-area-inset-top, 0px);
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--lattice), radial-gradient(ellipse at 50% 0, #c4141c, var(--red2) 60%, #8e0c15);
		background-attachment: scroll;
		color: var(--cream);
		font: 400 15px/2 var(--serif);
		letter-spacing: 0.08em;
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

	/* ---------- 灯笼（开屏和首屏共用） ---------- */
	.ltn {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.ltn .lg,
	.ltn .lb {
		opacity: 0;
	}
	.sw {
		position: relative;
		transform-origin: 50% 0;
		animation: sway 3.6s ease-in-out infinite alternate;
	}
	.sw::before {
		/* 吊绳 */
		content: '';
		display: block;
		width: 1.5px;
		height: var(--cord, 60px);
		margin: 0 auto;
		background: linear-gradient(#f3cf7c, #c9912f);
	}
	.r .sw {
		animation-delay: -1.8s;
	}
	@keyframes sway {
		from {
			transform: rotate(-3.5deg);
		}
		to {
			transform: rotate(3.5deg);
		}
	}

	/* ---------- 开屏 ---------- */
	#pc-cv {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 13vh 0 6vh;
		background: var(--lattice), radial-gradient(circle at 50% 42%, #a8131b, #730810 62%, #4c050a);
		color: var(--cream);
		--w: min(calc(74 * var(--u)), 42vh, 330px);
	}
	#pc-cv:global(.open) {
		animation: pc-fade 0.7s 0.55s ease forwards;
		pointer-events: none;
	}
	@keyframes pc-fade {
		to {
			opacity: 0;
		}
	}
	/* 灯笼：垂下来、点亮 */
	.cv-lts .lt {
		position: absolute;
		top: 0;
		width: min(calc(20 * var(--u)), 12vh, 96px);
		--cord: 6vh;
		transform: translateY(-110%);
	}
	.cv-lts .l {
		left: calc(7 * var(--u));
	}
	.cv-lts .r {
		right: calc(7 * var(--u));
	}
	#pc-cv:global(.play) .lt {
		animation: pc-drop 1.1s 4.9s cubic-bezier(0.3, 1.35, 0.5, 1) forwards;
	}
	#pc-cv:global(.play) .lt.r {
		animation-delay: 5.1s;
	}
	@keyframes pc-drop {
		to {
			transform: none;
		}
	}
	#pc-cv:global(.play) .lt .lg {
		animation: pc-lit 0.9s 5.8s ease forwards;
	}
	#pc-cv:global(.play) .lt .lb {
		animation: pc-lit2 0.9s 5.8s ease forwards;
	}
	@keyframes pc-lit {
		60% {
			opacity: 1;
		}
		75% {
			opacity: 0.55;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes pc-lit2 {
		60% {
			opacity: 0.32;
		}
		75% {
			opacity: 0.1;
		}
		to {
			opacity: 0.26;
		}
	}
	#pc-cv:global(.open) .cv-lts,
	#pc-cv:global(.open) .cv-tx,
	#pc-cv:global(.open) .cv-ft {
		animation: pc-fade 0.35s ease forwards;
	}

	.cv-stage {
		position: relative;
		flex: none;
		width: var(--w);
		height: var(--w);
		opacity: 0;
	}
	#pc-cv:global(.play) .cv-stage {
		animation: pc-in 0.8s 0.1s ease-out forwards;
	}
	@keyframes pc-in {
		from {
			opacity: 0;
			transform: translateY(24px) scale(0.94);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* 字后面：金线圆环里透出暖光，像灯光照着一扇圆窗（不要放射光芒） */
	.cv-glow {
		position: absolute;
		left: -30%;
		top: -30%;
		width: 160%;
		height: 160%;
		border-radius: 50%;
		background: radial-gradient(circle closest-side, rgba(255, 214, 140, 0.78) 0, rgba(255, 190, 110, 0.6) 42%, rgba(245, 160, 90, 0.4) 66%, rgba(245, 160, 90, 0) 70.5%, rgba(255, 170, 90, 0.12) 74%, rgba(200, 40, 40, 0) 100%);
		opacity: 0;
		transform: scale(0.7);
	}
	#pc-cv:global(.play) .cv-glow {
		animation: pc-glow 1.6s 4.7s ease-out forwards;
	}
	@keyframes pc-glow {
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* 金线圆环：两圈细线从顶上描一圈，菱形依次点亮 */
	.cv-ring {
		position: absolute;
		left: -10%;
		top: -10%;
		width: 120%;
		height: 120%;
		overflow: visible;
		transform: rotate(-90deg);
	}
	.cv-ring circle {
		fill: none;
		stroke: #f0c86e;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}
	.rg1 {
		stroke-width: 1.4;
		opacity: 0.85;
	}
	.rg2 {
		stroke-width: 0.7;
		opacity: 0.55;
	}
	.rgd {
		fill: #f3cf7c;
		opacity: 0;
	}
	#pc-cv:global(.play) .rg1 {
		animation: pc-draw 1.6s 4.6s cubic-bezier(0.5, 0, 0.3, 1) forwards;
	}
	#pc-cv:global(.play) .rg2 {
		animation: pc-draw 1.6s 4.8s cubic-bezier(0.5, 0, 0.3, 1) forwards;
	}
	@keyframes pc-draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	#pc-cv:global(.play) .rgd {
		animation: pc-show 0.4s var(--d) forwards;
	}
	/* 金粉：从字的下方慢慢往上飘、闪一闪 */
	.cv-dust {
		position: absolute;
		left: -12%;
		right: -12%;
		top: -20%;
		bottom: -10%;
		pointer-events: none;
	}
	.cv-dust i {
		position: absolute;
		bottom: 0;
		width: var(--s);
		height: var(--s);
		border-radius: 50%;
		background: #ffe2a0;
		box-shadow: 0 0 6px 1px rgba(255, 210, 120, 0.8);
		opacity: 0;
	}
	#pc-cv:global(.play) .cv-dust i {
		animation: pc-dust var(--t) calc(5.2s + var(--d)) linear infinite;
	}
	@keyframes pc-dust {
		0% {
			opacity: 0;
			transform: translate(0, 0);
		}
		15% {
			opacity: 0.9;
		}
		50% {
			opacity: 0.4;
		}
		70% {
			opacity: 0.85;
		}
		100% {
			opacity: 0;
			transform: translate(var(--dx), -330px);
		}
	}
	.cv-win {
		position: absolute;
		inset: 0;
		perspective: 1100px;
		transform: translateX(-25%);
	}
	#pc-cv:global(.play) .cv-win {
		animation: pc-slide 1.1s 3.8s cubic-bezier(0.55, 0, 0.3, 1) forwards;
	}
	@keyframes pc-slide {
		to {
			transform: none;
		}
	}
	#pc-cv:global(.open) .cv-win {
		animation: pc-zoom 1s cubic-bezier(0.55, 0, 0.3, 1) forwards;
	}
	@keyframes pc-zoom {
		from {
			transform: none;
		}
		to {
			transform: scale(1.35);
		}
	}
	/* 两半窗花：右半不动；左半一开始翻折在右半上面（rotateY 180°，看到的是镜像，正好和右半重合） */
	.hf {
		position: absolute;
		top: 0;
		width: 50%;
		height: 100%;
		overflow: hidden;
	}
	.hf .fl {
		position: absolute;
		top: 0;
		width: 200%;
		height: 100%;
		filter: drop-shadow(0 3px 4px rgba(40, 0, 4, 0.45));
	}
	.hf.r {
		left: 50%;
		transform-origin: 100% 50%;
	}
	.hf.r .fl {
		left: -100%;
	}
	.hf.l {
		left: 0;
		transform-origin: 100% 50%;
		transform: rotateY(180deg);
	}
	.hf.l .fl {
		left: 0;
	}
	
	#pc-cv:global(.play) .hf.l {
		animation: pc-unfold 1.1s 3.8s cubic-bezier(0.5, 0, 0.25, 1) forwards;
	}
	/* 展开到一半时是纸背面朝人，暗一下 */
	#pc-cv:global(.play) .hf.l .fl {
		animation: pc-bright 1.1s 3.8s ease-in forwards;
	}
	@keyframes pc-bright {
		from,
		to {
			filter: brightness(1) drop-shadow(0 3px 4px rgba(40, 0, 4, 0.45));
		}
		35% {
			filter: brightness(0.7) drop-shadow(0 3px 4px rgba(40, 0, 4, 0.45));
		}
	}
	@keyframes pc-unfold {
		from {
			transform: rotateY(180deg);
		}
		to {
			transform: rotateY(0);
		}
	}
	/* 轻触：两扇窗往外推开 */
	#pc-cv:global(.open) .hf.l {
		transform-origin: 0 50%;
		animation: pc-door-l 1s cubic-bezier(0.55, 0, 0.25, 1) forwards;
	}
	#pc-cv:global(.open) .hf.r {
		animation: pc-door-r 1s cubic-bezier(0.55, 0, 0.25, 1) forwards;
	}
	@keyframes pc-door-l {
		from {
			transform: rotateY(0);
		}
		to {
			transform: rotateY(-105deg);
		}
	}
	@keyframes pc-door-r {
		from {
			transform: rotateY(0);
		}
		to {
			transform: rotateY(105deg);
		}
	}
	/* 剪纸层：碎片 + 剪刀 */
	.cut {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	/* 整张纸的影子（碎片本身不带影子，免得影子落进笔画缝里，提前把字描出来）；开剪后淡掉 */
	.sheet {
		position: absolute;
		left: 50%;
		top: 0;
		width: 50%;
		height: 100%;
		box-shadow: 0 6px 14px rgba(40, 0, 4, 0.5);
	}
	#pc-cv:global(.play) .sheet {
		animation: pc-fade 0.6s 1.2s forwards;
	}
	.pz:global(.off) {
		filter: drop-shadow(0 4px 5px rgba(40, 0, 4, 0.45));
	}
	.pz {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.pz:global(.off) {
		animation: pc-piece 0.95s cubic-bezier(0.45, 0, 0.9, 0.55) forwards;
	}
	@keyframes pc-piece {
		18% {
			transform: translate(calc(var(--dx) * 0.12), -8px) rotate(calc(var(--rot) * 0.15));
		}
		to {
			transform: translate(var(--dx), 480px) rotate(var(--rot));
			opacity: 0;
		}
	}
	#pc-cv:global(.play) .cut .fold {
		animation: pc-fade 0.3s 3.7s forwards;
	}
	.scis {
		position: absolute;
		left: 120%;
		top: -10%;
		width: 34%;
		aspect-ratio: 1;
		margin: -17% 0 0 -17%;
		opacity: 0;
		transform: rotate(var(--r, -20deg)) scale(1.1);
		transition:
			left 0.16s cubic-bezier(0.3, 0.8, 0.3, 1),
			top 0.16s cubic-bezier(0.3, 0.8, 0.3, 1),
			transform 0.16s cubic-bezier(0.3, 0.8, 0.3, 1),
			opacity 0.25s;
		filter: drop-shadow(0 4px 6px rgba(30, 0, 0, 0.5));
		pointer-events: none;
	}
	.scis svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.scis:global(.on) {
		opacity: 1;
		transform: rotate(var(--r, -20deg));
	}
	.scis:global(.gone) {
		opacity: 0;
		transform: rotate(var(--r, -20deg)) translate(160%, -60%) scale(0.6);
		transition:
			opacity 0.4s,
			transform 0.5s ease-in;
	}
	/* 剪一下闪一下：刀尖处的金色星光 */
	.spark {
		position: absolute;
		left: 74%;
		top: 50%;
		width: 34%;
		aspect-ratio: 1;
		margin: -17% 0 0 -17%;
		border-radius: 50%;
		background:
			radial-gradient(circle, #fffbe6 0 12%, rgba(255, 220, 130, 0.9) 22%, rgba(255, 200, 90, 0) 55%),
			conic-gradient(from 45deg, transparent 0 20deg, rgba(255, 236, 170, 0.9) 20deg 25deg, transparent 25deg 110deg, rgba(255, 236, 170, 0.9) 110deg 115deg, transparent 115deg 200deg, rgba(255, 236, 170, 0.9) 200deg 205deg, transparent 205deg 290deg, rgba(255, 236, 170, 0.9) 290deg 295deg, transparent 295deg);
		opacity: 0;
		transform: scale(0.2);
	}
	.spark:global(.sn) {
		animation: pc-spark 0.32s ease-out;
	}
	@keyframes pc-spark {
		30% {
			opacity: 1;
			transform: scale(1.15) rotate(20deg);
		}
		to {
			opacity: 0;
			transform: scale(1.5) rotate(40deg);
		}
	}

	.cv-tx {
		position: relative;
		margin-top: 4.5vh;
		text-align: center;
	}
	.cv-tx > * {
		opacity: 0;
	}
	#pc-cv:global(.play) .cv-tx > * {
		animation: pc-rise 0.9s ease-out forwards;
	}
	#pc-cv:global(.play) .cv-s {
		animation-delay: 5.3s;
	}
	#pc-cv:global(.play) .cv-nm {
		animation-delay: 5.5s;
	}
	#pc-cv:global(.play) .cv-dt {
		animation-delay: 5.75s;
	}
	@keyframes pc-rise {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.cv-s {
		font-size: 14px;
		letter-spacing: 0.4em;
		padding-left: 0.4em;
		color: var(--gold2);
	}
	.cv-nm {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		margin: 6px 0 4px;
		font: 400 40px/1.3 var(--brush);
		letter-spacing: 0.1em;
		color: #ffe3a6;
		text-shadow: 0 2px 10px rgba(60, 0, 0, 0.5);
	}
	.cv-nm i {
		font-style: normal;
		font-size: 26px;
		color: var(--gold);
	}
	.cv-dt {
		font-size: 13px;
		letter-spacing: 0.24em;
		color: rgba(255, 236, 200, 0.8);
	}
	.cv-ft {
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(40px + env(safe-area-inset-bottom, 0px));
		text-align: center;
	}
	.cv-tap {
		display: inline-block;
		padding: 6px 22px;
		border: 1px solid rgba(243, 207, 124, 0.6);
		border-radius: 999px;
		font-size: 14px;
		letter-spacing: 0.4em;
		padding-left: calc(22px + 0.4em);
		color: var(--gold2);
		opacity: 0;
	}
	#pc-cv:global(.play) .cv-tap {
		animation:
			pc-show 0.6s 6.2s forwards,
			breathe 2.4s 6.8s ease-in-out infinite;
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

	/* ---------- 首屏 ---------- */
	.rs {
		animation: rise 1.1s var(--d, 0s) both paused;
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
	.hero {
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		padding: 96px 24px 64px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}
	.h-lt {
		position: absolute;
		top: 0;
		width: 62px;
		--cord: 34px;
	}
	.h-lt.l {
		left: 22px;
	}
	.h-lt.r {
		right: 22px;
	}
	.h-lt .lg {
		opacity: 0.85;
	}
	.h-lt .lb {
		opacity: 0.2;
	}
	.h-k {
		font-size: 15px;
		letter-spacing: 0.42em;
		padding-left: 0.42em;
		color: var(--gold2);
		margin-bottom: 22px;
	}
	.h-fr {
		position: relative;
		width: min(78vw, 320px);
		aspect-ratio: 1;
		margin: 0;
		filter: drop-shadow(0 10px 18px rgba(60, 0, 6, 0.45));
	}
	.h-ph {
		position: absolute;
		left: 17%;
		top: 17%;
		width: 66%;
		height: 66%;
		border-radius: 50%;
		overflow: hidden;
		background: radial-gradient(circle at 50% 40%, #fff3e0, #f6d2b3);
	}
	.h-ph img,
	.pic img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.ring {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.ph-x {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font: 400 64px/1 var(--brush);
		color: rgba(200, 22, 29, 0.75);
	}
	.h-nm {
		margin-top: 26px;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 14px;
		font: 400 44px/1.2 var(--brush);
		font-weight: 400;
		letter-spacing: 0.1em;
		color: #ffe3a6;
		text-shadow: 0 2px 10px rgba(60, 0, 0, 0.4);
	}
	.h-nm span {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.h-nm small {
		font: 400 12px/1.6 var(--serif);
		letter-spacing: 0.3em;
		padding-left: 0.3em;
		color: var(--gold2);
		text-shadow: none;
	}
	.h-nm i {
		font-style: normal;
		font-size: 26px;
		line-height: 2;
		color: var(--gold);
	}
	.h-dt {
		margin-top: 12px;
		font-size: 15px;
		letter-spacing: 0.22em;
		color: var(--cream);
	}
	.h-lu,
	.h-ho {
		font-size: 13px;
		letter-spacing: 0.22em;
		color: var(--gold2);
	}
	.h-ho {
		margin-top: 10px;
	}

	/* ---------- 小节 ---------- */
	.sec {
		position: relative;
		padding: 56px 24px;
		text-align: center;
	}
	.hd {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 28px;
	}
	.dia {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		transform: rotate(45deg);
		background: linear-gradient(135deg, #f8dc94, #dca244 55%, #f0c86e);
		box-shadow: 0 0 0 3px var(--red2), 0 0 0 4px rgba(243, 207, 124, 0.7);
	}
	.dia b {
		transform: rotate(-45deg);
		font: 400 20px/1 var(--brush);
		color: var(--red);
	}
	.hd h2 {
		margin-top: 16px;
		font: 400 30px/1.3 var(--brush);
		font-weight: 400;
		letter-spacing: 0.4em;
		padding-left: 0.4em;
		color: var(--gold2);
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

	/* 米色婚书纸：双红线框 + 四角回纹 */
	.card {
		position: relative;
		padding: 34px 26px;
		background: var(--paper);
		color: var(--ink);
		box-shadow:
			inset 0 0 0 7px var(--paper),
			inset 0 0 0 8.5px var(--red),
			inset 0 0 0 11px var(--paper),
			inset 0 0 0 12px rgba(200, 22, 29, 0.6),
			0 14px 30px rgba(60, 0, 6, 0.35);
	}
	.card::before {
		content: '';
		position: absolute;
		inset: 15px;
		pointer-events: none;
		background:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M1 24V1H24M6 24V6H24M10 10h5v5h-5z' fill='none' stroke='%23c8161d' stroke-width='1.6'/%3E%3C/svg%3E") 0 0 / 22px no-repeat,
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg transform='rotate(90 12 12)'%3E%3Cpath d='M1 24V1H24M6 24V6H24M10 10h5v5h-5z' fill='none' stroke='%23c8161d' stroke-width='1.6'/%3E%3C/g%3E%3C/svg%3E") 100% 0 / 22px no-repeat,
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg transform='rotate(180 12 12)'%3E%3Cpath d='M1 24V1H24M6 24V6H24M10 10h5v5h-5z' fill='none' stroke='%23c8161d' stroke-width='1.6'/%3E%3C/g%3E%3C/svg%3E") 100% 100% / 22px no-repeat,
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg transform='rotate(270 12 12)'%3E%3Cpath d='M1 24V1H24M6 24V6H24M10 10h5v5h-5z' fill='none' stroke='%23c8161d' stroke-width='1.6'/%3E%3C/g%3E%3C/svg%3E") 0 100% / 22px no-repeat;
		opacity: 0.8;
	}
	/* 竖排：从右往左，红色竖格线 */
	.vbox {
		position: relative;
		margin: 0 auto;
		max-width: 26em;
		color: var(--ink);
		line-height: 1.9;
		text-align: left;
	}
	.vbox.v {
		writing-mode: vertical-rl;
		height: 17em;
		width: max-content;
		max-width: 100%;
		padding: 4px 0;
		font-size: 17px;
		line-height: 44px;
		letter-spacing: 0.24em;
		background: repeating-linear-gradient(to left, rgba(200, 22, 29, 0.28) 0 1px, transparent 1px 44px) right top / 100% 100%;
		border-left: 1px solid rgba(200, 22, 29, 0.28);
		overflow-x: auto;
		text-align: start;
		text-orientation: upright;
	}
	.sign {
		color: var(--red);
		font: 400 20px/1.8 var(--brush);
		letter-spacing: 0.2em;
		margin-top: 12px;
	}
	.vbox.v .sign {
		margin-top: 0;
		line-height: 44px;
		text-align: end;
	}
	.stamp {
		position: absolute;
		left: 28px;
		top: 30px;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border: 2px solid var(--red);
		border-radius: 4px;
		color: var(--red);
		font: 400 26px/1 var(--brush);
		transform: rotate(-8deg);
		opacity: 0.85;
	}
	.vbox.date {
		height: 15em;
	}
	.vbox .big {
		font: 400 27px/44px var(--brush);
		letter-spacing: 0.16em;
		color: var(--red);
	}
	.vbox.ven {
		height: 15em;
	}
	.vbox.ven p:not(.big) {
		font-size: 15px;
	}
	.cd {
		margin-top: 28px;
	}
	.cdn {
		display: inline-flex;
		align-items: baseline;
		gap: 10px;
		padding: 8px 22px;
		border-top: 1px solid rgba(243, 207, 124, 0.5);
		border-bottom: 1px solid rgba(243, 207, 124, 0.5);
		font-size: 14px;
		letter-spacing: 0.16em;
		color: var(--gold2);
	}
	.cdn b {
		font: 600 30px/1 var(--serif);
		color: #ffe3a6;
		letter-spacing: 0.02em;
	}
	.cdt {
		font: 400 24px var(--brush);
		color: #ffe3a6;
		letter-spacing: 0.2em;
	}

	/* 合影：窗花框 */
	.wins {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 26px 18px;
		align-items: center;
	}
	.win {
		margin: 0;
		cursor: default;
	}
	.win[data-lb] {
		cursor: zoom-in;
	}
	.win.moon {
		grid-column: 1 / -1;
		width: 78%;
		margin: 0 auto 6px;
	}
	.fr {
		position: relative;
		padding: 6px;
		background: linear-gradient(135deg, #f8dc94, #d39a3e 50%, #f3cf7c);
		filter: drop-shadow(0 8px 14px rgba(60, 0, 6, 0.4));
	}
	.pic {
		position: relative;
		overflow: hidden;
		background: radial-gradient(circle at 50% 40%, #fff3e0, #f6d2b3);
	}
	.pic .ph-x {
		font-size: 40px;
	}
	.moon .fr,
	.moon .pic {
		border-radius: 50%;
	}
	.moon .pic,
	.hai .pic,
	.oct .pic {
		aspect-ratio: 1;
	}
	.moon .fr {
		padding: 8px;
		box-shadow: inset 0 0 0 3px var(--red2);
	}
	.arch .fr,
	.arch .pic {
		border-radius: 999px 999px 4px 4px;
	}
	.arch .pic {
		aspect-ratio: 3 / 4;
	}
	.oct .fr,
	.oct .pic {
		clip-path: polygon(29% 0, 71% 0, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0 71%, 0 29%);
	}
	/* 海棠窗：四个圆 + 中间一个圆拼起来 */
	.hai .fr,
	.hai .pic {
		--hai:
			radial-gradient(27% 27% at 50% 27%, #000 98%, transparent), radial-gradient(27% 27% at 73% 50%, #000 98%, transparent),
			radial-gradient(27% 27% at 50% 73%, #000 98%, transparent), radial-gradient(27% 27% at 27% 50%, #000 98%, transparent),
			radial-gradient(36% 36% at 50% 50%, #000 98%, transparent);
		-webkit-mask: var(--hai);
		mask: var(--hai);
	}
	.hai .fr {
		padding: 7px;
	}
	/* 除了大圆窗还剩单数张时，最后一张居中 */
	.win:not(.moon):last-child:nth-child(even) {
		grid-column: 1 / -1;
		width: calc(50% - 9px);
		margin: 0 auto;
	}
	.win figcaption {
		margin-top: 10px;
		font: 400 19px/1.4 var(--brush);
		letter-spacing: 0.2em;
		padding-left: 0.2em;
		color: var(--gold2);
	}

	/* 宴设按钮 */
	.acts {
		display: flex;
		justify-content: center;
		gap: 14px;
		margin-top: 24px;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 24px;
		border: 1px solid rgba(243, 207, 124, 0.75);
		border-radius: 999px;
		background: transparent;
		color: var(--gold2);
		font-size: 14px;
		letter-spacing: 0.16em;
		text-decoration: none;
		transition:
			background 0.2s,
			color 0.2s;
	}
	.btn:hover {
		background: rgba(243, 207, 124, 0.12);
	}
	.btn.gold {
		border-color: transparent;
		background: linear-gradient(135deg, #f8dc94, #dca244 55%, #f0c86e);
		color: var(--deep);
	}
	.btn.red {
		border-color: var(--red);
		background: var(--red);
		color: #fff3dc;
	}
	.btn.red:hover {
		background: var(--red2);
	}
	.btn:focus-visible {
		outline: 2px solid var(--gold2);
		outline-offset: 3px;
	}
	.btn:disabled {
		opacity: 0.6;
	}

	/* 流程 */
	.flow {
		list-style: none;
		max-width: 260px;
		margin: 0 auto;
		padding: 0;
		text-align: left;
	}
	.flow li {
		position: relative;
		display: flex;
		align-items: baseline;
		gap: 22px;
		padding: 12px 0 12px 26px;
	}
	.flow li::before {
		content: '';
		position: absolute;
		left: 3px;
		top: 24px;
		width: 9px;
		height: 9px;
		transform: rotate(45deg);
		background: var(--gold);
	}
	.flow li:not(:last-child)::after {
		content: '';
		position: absolute;
		left: 7px;
		top: 38px;
		bottom: -20px;
		border-left: 1px dashed rgba(243, 207, 124, 0.45);
	}
	.flow time {
		flex: none;
		width: 54px;
		font-size: 15px;
		letter-spacing: 0.06em;
		color: var(--gold2);
	}
	.flow span {
		font: 400 21px/1.4 var(--brush);
		letter-spacing: 0.16em;
		color: #ffe9bf;
	}
	.flow small {
		display: block;
		margin-top: 2px;
		font: 400 13px/1.7 var(--serif);
		color: rgba(255, 236, 200, 0.75);
		letter-spacing: 0.08em;
	}

	/* 回帖 */
	.card.form {
		padding: 40px 34px 36px;
	}
	form {
		display: grid;
		gap: 22px;
		max-width: 320px;
		margin: 0 auto;
		text-align: left;
	}
	.f label {
		display: block;
		font-size: 13px;
		color: var(--mute);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 4px;
		padding: 8px 2px;
		border: 0;
		border-bottom: 1px solid rgba(200, 22, 29, 0.35);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 16px;
		resize: none;
	}
	.f select {
		min-height: 44px;
		/* 仍是原生下拉（宾客回执的规定），只把系统箭头换成细线箭头 */
		-webkit-appearance: none;
		appearance: none;
		padding-right: 20px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23c8161d' stroke-width='1'/%3E%3C/svg%3E") right 2px center / 10px 6px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--red);
		box-shadow: 0 1px 0 var(--red);
	}
	.send {
		margin-top: 6px;
		min-height: 50px;
		font-size: 16px;
		letter-spacing: 0.24em;
	}
	.ok {
		display: none;
		font: 400 24px/1.8 var(--brush);
		color: var(--red);
		letter-spacing: 0.1em;
		text-align: center;
	}

	/* 结尾 */
	footer {
		padding: 40px 26px 64px;
		text-align: center;
		color: rgba(255, 236, 200, 0.75);
	}
	footer :global(.ft-fl) {
		display: block;
		width: 150px;
		height: 150px;
		margin: 0 auto 18px;
		filter: drop-shadow(0 6px 12px rgba(60, 0, 6, 0.4));
	}
	.end {
		font: 400 42px/1.4 var(--brush);
		color: #ffe3a6;
		letter-spacing: 0.3em;
		padding-left: 0.3em;
	}
	.ft-nm {
		margin-top: 6px;
		font: 400 20px/1.6 var(--brush);
		letter-spacing: 0.2em;
		color: var(--gold2);
	}
	.ft-ho {
		font-size: 13px;
		letter-spacing: 0.2em;
	}
	footer small {
		display: block;
		margin-top: 8px;
		font-size: 12px;
		letter-spacing: 0.3em;
	}
	footer .icp {
		margin-top: 14px;
		font-size: 11px;
		letter-spacing: 0.1em;
		opacity: 0.75;
	}
	footer .icp a {
		color: inherit;
		text-decoration: none;
	}

	/* 音乐 */
	.mb {
		position: fixed;
		top: calc(16px + env(safe-area-inset-top, 0px));
		right: max(14px, calc(50% - 226px));
		z-index: 50;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid rgba(243, 207, 124, 0.7);
		background: rgba(140, 10, 18, 0.85);
		display: none;
		place-items: center;
	}
	:global(body.shown) .mb:global(.has) {
		display: grid;
	}
	.mb svg {
		width: 20px;
		height: 20px;
		fill: var(--gold2);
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
		.sw,
		.cv-tap {
			animation: none !important;
		}
		.rv {
			transition: none;
		}
		#pc-cv .cut,
		#pc-cv .sheet,
		#pc-cv .scis {
			display: none;
		}
		#pc-cv .cv-win,
		#pc-cv .hf.l,
		#pc-cv .lt {
			transform: none;
			animation: none !important;
		}
		#pc-cv .hf.l .fl {
			filter: none;
			animation: none !important;
		}
		#pc-cv .cv-dust {
			display: none;
		}
		#pc-cv .cv-ring circle {
			stroke-dashoffset: 0;
			animation: none !important;
		}
		#pc-cv .rgd {
			opacity: 1;
			animation: none !important;
		}
		#pc-cv .cv-stage,
		#pc-cv .cv-glow,
		#pc-cv .cv-tx > *,
		#pc-cv .cv-tap {
			opacity: 1;
			transform: none;
			animation: none !important;
		}
		#pc-cv .lt .lg {
			opacity: 1;
			animation: none !important;
		}
		#pc-cv .lt .lb {
			opacity: 0.26;
			animation: none !important;
		}
	}
	/* 电脑端：正文和开屏都收成手机宽度的一列（480px）居中，两边留底色。按 vw 算的尺寸用 --u 换成 480px 时的值 */
	@media (min-width: 560px) {
		.root {
			--u: 4.8px;
			background: #5e070c;
		}
		main {
			background: var(--lattice), radial-gradient(ellipse at 50% 0, #c4141c, var(--red2) 60%, #8e0c15);
			box-shadow: 0 0 40px rgba(0, 0, 0, 0.35);
		}
		#pc-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
		.h-fr {
			width: 320px;
		}
	}
</style>
