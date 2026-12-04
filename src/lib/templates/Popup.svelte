<!--
  立体书 · 一本会立起来的纸艺故事书
  马卡龙色纸艺：珊瑚红、薰衣草紫、薄荷绿、奶油黄。所有画面都是模板里的 SVG / CSS，不需要外部图片。
  开屏（src/lib/scripts/popup.js）：合着的书升上来 → 封面往前倒下变成「地面」那一页
  → 纸做的城堡、树、名字横幅、新人、花丛从后往前一层层立起来（真 3D：每层绕底边从平躺转到直立）
  → 太阳转、云飘、纸鸟飞；轻触后镜头冲进书里，纸色一闪，露出正文。
  正文按「章节」排：写给你 / 那一天 / 我们的故事（相册）/ 在这里见 / 回执，结尾 The End。
  字体：站酷快乐体（中文标题）+ Cormorant（英文斜体、数字）+ Caveat（手写）+ 思源宋体（正文）。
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
	import inviteJs from '$lib/scripts/invite.js?url&no-inline';
	import coverJs from '$lib/scripts/popup.js?url&no-inline';

	let { data: raw, invitationId = '', preview = false }: TemplateProps = $props();

	const data = $derived(withMedia(normalize(raw)));
	const t = $derived(dateTexts(data.date));
	/** 相册：不填 album = 贴着纸胶带的照片两列，最多 8 张 */
	const album = $derived(albumOptions(data.album, 8));
	const gallery = $derived(data.gallery.slice(0, album.max));

	const pad = (n: number) => String(n).padStart(2, '0');
	/** 横幅上名字的字数，太长就压缩进横幅 */
	const nmLen = $derived([...data.groom].length + [...data.bride].length + 3);

	/** 拱门上的花：沿半圆排开 */
	const archFlowers = Array.from({ length: 11 }, (_, k) => {
		const a = Math.PI - (k * Math.PI) / 10;
		return { x: +(100 + 70 * Math.cos(a)).toFixed(1), y: +(84 - 70 * Math.sin(a)).toFixed(1), c: ['#ff8fa3', '#fff', '#ffd166', '#ffb3c1'][k % 4] };
	});
	/** 前排花丛里的小花 */
	const frontFlowers = Array.from({ length: 13 }, (_, k) => ({
		x: 104 + k * 21 + ((k * 7) % 5),
		y: 30 + ((k * 13) % 3) * 9,
		c: ['#ff8fa3', '#ffd166', '#fff', '#f26b5b', '#c7b8f5'][k % 5]
	}));
	const petals5 = [0, 72, 144, 216, 288];
	/** 彩旗 */
	const flags = Array.from({ length: 9 }, (_, k) => ({ x: 52 + k * 23.5, c: ['#ffd166', '#3bb8a8', '#ff8fa3', '#c7b8f5'][k % 4] }));

	const letter = $derived(
		data.letter?.length
			? data.letter
			: [
					'从前，有两个人在人海里遇见了彼此。',
					'他们一起走过很多页：有晴天，有雨天，也有好多好多笑声。',
					`现在故事翻到最重要的一章。${t.monthDayZh || '那一天'}，想请你来，做这一页里的人。`
				]
	);
	const timeLine = $derived(
		[data.receptionTime && `${data.receptionTime} 迎宾`, t.hm && `${t.hm} 仪式`].filter(Boolean).join(' · ')
	);
	const capOf = (p: { title?: string; caption?: string }) => (album.captions ? p.title || p.caption || '' : '');
	const chapters = ['I', 'II', 'III', 'IV', 'V'];

	const fontLinks = fontCssUrls(['zcool-kuaile', 'cormorant-garamond', 'caveat', 'noto-serif-sc']);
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

{#snippet head(no: number, en: string, cn: string)}
	<header class="hd rv">
		<p class="hd-no">Chapter {chapters[no]}</p>
		<h2>{cn}</h2>
		<p class="hd-en">{en}</p>
		<svg class="hd-w" viewBox="0 0 120 10" aria-hidden="true"><path d="M2 5q7-5 14 0t14 0 14 0 14 0 14 0 14 0 14 0 14 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
	</header>
{/snippet}

{#snippet cloud(cls: string)}
	<svg class={cls} viewBox="0 0 120 56" aria-hidden="true"><path d="M14 54h92a14 14 0 0 0 2-28 20 20 0 0 0-36-12A24 24 0 0 0 30 26 14 14 0 0 0 14 54z" fill="#fff" /></svg>
{/snippet}

<div class={['root', preview && 'preview shown']} data-autoscroll={autoScrollAttr(data.autoScroll, preview)}>
	{#if !preview}
		<div id="pb-cv" data-cover role="button" tabindex="0" aria-label="轻触，走进故事">
			<div class="desk" aria-hidden="true"></div>
			<i class="shadow" aria-hidden="true"></i>
			<div class="stage">
				<div class="world">
					<!-- 后面竖着的一页：天空 -->
					<div class="bb" aria-hidden="true">
						<p class="bb-k">Once upon a time</p>
						<svg class="bb-sun" viewBox="-50 -50 100 100">
							<g fill="#ffd166">{#each Array.from({ length: 12 }, (_, i) => i * 30) as a (a)}<path d="M-5-30L0-46 5-30z" transform="rotate({a})" />{/each}</g>
							<circle r="26" fill="#ffd166" /><circle r="20" fill="#ffe39a" />
						</svg>
						{@render cloud('bb-cl c1')}
						{@render cloud('bb-cl c2')}
						{@render cloud('bb-cl c3')}
						<i class="bb-fold"></i>
					</div>

					<!-- 立起来的纸片，从后往前 -->
					<div class="ly l1" aria-hidden="true">
						<svg viewBox="0 0 300 230" preserveAspectRatio="xMidYMax meet">
							<path d="M-10 230C40 172 110 160 150 192 190 160 260 172 310 230z" fill="#b9e8a8" />
							<g>
								<rect x="95" y="122" width="110" height="94" fill="#c7b8f5" />
								<path d="M95 122v-10h14v6h14v-6h14v6h14v-6h14v6h14v-6h14v6h12v-6h-1v10z" fill="#c7b8f5" />
								<rect x="74" y="96" width="34" height="120" fill="#b5a3ef" />
								<path d="M70 98 91 48l21 50z" fill="#f26b5b" />
								<rect x="192" y="96" width="34" height="120" fill="#b5a3ef" />
								<path d="M188 98l21-50 21 50z" fill="#f26b5b" />
								<rect x="131" y="70" width="38" height="60" fill="#d6cbfa" />
								<path d="M126 72 150 16l24 56z" fill="#ff8f80" />
								<g stroke="#8a6a4f" stroke-width="2"><path d="M91 48V30M209 48V30M150 16V-4" /></g>
								<g fill="#ffd166"><path d="M91 30l14 5-14 5zM209 30l14 5-14 5zM150-4l16 6-16 6z" /></g>
								<g fill="#33415c">
									<path d="M84 136v-8a7 7 0 0 1 14 0v8zM202 136v-8a7 7 0 0 1 14 0v8zM114 160v-7a6 6 0 0 1 12 0v7zM174 160v-7a6 6 0 0 1 12 0v7z" />
									<path d="M134 216v-30a16 16 0 0 1 32 0v30z" />
								</g>
								<path d="M150 104c-4-6-13-3-10 4 2 4 10 9 10 9s8-5 10-9c3-7-6-10-10-4z" fill="#ff8fa3" />
							</g>
							<path d="M-10 230c50-38 92-36 136 0zM170 230c42-40 92-40 140 0z" fill="#9cdc8c" />
						</svg>
					</div>
					<div class="ly l2" aria-hidden="true">
						<svg viewBox="0 0 340 200" preserveAspectRatio="xMidYMax meet">
							<rect x="40" y="118" width="11" height="82" rx="3" fill="#b07a4f" />
							<circle cx="45" cy="98" r="36" fill="#5bb06b" />
							<circle cx="22" cy="120" r="24" fill="#6cc07a" />
							<circle cx="68" cy="118" r="26" fill="#4ea35f" />
							<g fill="#ff8fa3"><circle cx="34" cy="86" r="4" /><circle cx="58" cy="100" r="4" /><circle cx="28" cy="116" r="4" /><circle cx="70" cy="124" r="4" /></g>
							<rect x="289" y="128" width="10" height="72" rx="3" fill="#b07a4f" />
							<path d="M294 40l34 52h-14l26 40h-92l26-40h-14z" fill="#3bb8a8" />
							<path d="M294 40l34 52h-14l26 40h-46z" fill="#33a596" />
							<ellipse cx="96" cy="196" rx="30" ry="14" fill="#7fcf8a" />
							<ellipse cx="246" cy="196" rx="34" ry="15" fill="#7fcf8a" />
						</svg>
					</div>
					<div class="ly l3" aria-hidden="true">
						<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMax meet">
							<rect x="38" y="40" width="5" height="260" rx="2" fill="#b07a4f" />
							<rect x="257" y="40" width="5" height="260" rx="2" fill="#b07a4f" />
							<path d="M40 108Q150 132 260 108" fill="none" stroke="#8a6a4f" stroke-width="1.5" />
							{#each flags as fl (fl.x)}<path d="M{fl.x - 9} {111 + Math.sin(((fl.x - 40) / 220) * Math.PI) * 12}h18l-9 16z" fill={fl.c} />{/each}
							<path d="M30 36l-26 6 10 14-10 14 26 6z" fill="#d9534a" />
							<path d="M270 36l26 6-10 14 10 14-26 6z" fill="#d9534a" />
							<path d="M28 30Q150 10 272 30v46Q150 56 28 76z" fill="#f26b5b" />
							<path d="M28 30Q150 10 272 30" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="4 4" />
							<text class="bn-nm" x="150" y="59" text-anchor="middle" textLength={nmLen > 9 ? 216 : undefined} lengthAdjust="spacingAndGlyphs"
								>{data.groom} &amp; {data.bride}</text
							>
						</svg>
					</div>
					<div class="ly l4" aria-hidden="true">
						<svg viewBox="0 0 200 190" preserveAspectRatio="xMidYMax meet">
							<rect x="26" y="80" width="8" height="110" rx="2" fill="#f3d9b1" />
							<rect x="166" y="80" width="8" height="110" rx="2" fill="#f3d9b1" />
							<path d="M30 84a70 70 0 0 1 140 0" fill="none" stroke="#5bb06b" stroke-width="9" />
							{#each archFlowers as af, k (k)}
								<g transform="translate({af.x} {af.y})">
									{#each petals5 as a (a)}<circle cx="0" cy="-5" r="4.4" fill={af.c} transform="rotate({a + k * 9})" />{/each}
									<circle r="3" fill="#ffb020" />
								</g>
							{/each}
							<path d="M100 54c-4-7-15-4-11 4 2 5 11 10 11 10s9-5 11-10c4-8-7-11-11-4z" fill="#ff6b81" />
							<!-- 新郎 -->
							<rect x="70" y="150" width="8" height="38" fill="#33415c" />
							<rect x="82" y="150" width="8" height="38" fill="#33415c" />
							<path d="M66 116q14-8 28 0l2 38H64z" fill="#33415c" />
							<path d="M76 112l4 14 4-14z" fill="#fff" />
							<path d="M76 114l4 3 4-3-4-1z" fill="#f26b5b" />
							<circle cx="80" cy="98" r="12" fill="#f8cfae" />
							<path d="M68 96c0-10 8-14 13-14s11 4 11 12c-4-4-14-6-24 2z" fill="#2b2b33" />
							<!-- 新娘 -->
							<path d="M120 82c-14 2-18 30-26 104h56c-4-50-12-90-30-104z" fill="#fff" opacity="0.75" />
							<path d="M112 118h18l18 70H94z" fill="#fff" stroke="#f0e4ea" stroke-width="1.5" />
							<path d="M113 112h16l2 10h-20z" fill="#fff" stroke="#f0e4ea" stroke-width="1.5" />
							<circle cx="121" cy="98" r="12" fill="#f8cfae" />
							<path d="M109 98c-1-11 6-16 12-16 7 0 13 5 12 15-4-6-10-7-12-7-4 0-9 2-12 8z" fill="#7a4a2a" />
							<circle cx="121" cy="84" r="5" fill="#7a4a2a" />
							<path d="M94 130q6-4 12-2M106 128q6 0 12 6" stroke="#f8cfae" stroke-width="4" fill="none" stroke-linecap="round" />
							<g><circle cx="118" cy="134" r="5" fill="#ff8fa3" /><circle cx="124" cy="132" r="4" fill="#ffb3c1" /><circle cx="122" cy="138" r="4" fill="#ff6b81" /></g>
						</svg>
					</div>
					<div class="ly l5" aria-hidden="true">
						<svg viewBox="0 0 380 80" preserveAspectRatio="xMidYMax meet">
							<path d="M90 80c4-26 22-34 36-24 8-16 30-18 40-2 12-14 32-12 40 4 12-12 32-10 38 6 12-12 34-8 38 10 10-10 30-6 34 6 10-4 22 0 24 0v0z" fill="#6cc07a" />
							{#each frontFlowers as ff, k (k)}
								<g transform="translate({ff.x} {ff.y})">
									{#each petals5 as a (a)}<circle cx="0" cy="-5" r="4.6" fill={ff.c} transform="rotate({a})" />{/each}
									<circle r="3.2" fill="#ffb020" />
								</g>
							{/each}
							<rect x="40" y="34" width="6" height="46" fill="#b07a4f" />
							<rect x="4" y="8" width="80" height="32" rx="4" fill="#fffaf0" stroke="#f26b5b" stroke-width="2.5" />
							<text class="sign" x="44" y="30" text-anchor="middle">{t.dateDot}</text>
						</svg>
					</div>

					<!-- 前面的封面：先竖着是书皮，再往前倒成地面 -->
					<div class="fb">
						<div class="face fb-cover">
							<div class="cv-frame">
								<p class="cv-k">A love story</p>
								<svg class="cv-h" viewBox="0 0 40 36" aria-hidden="true"><path d="M20 34S2 22 2 11C2 5 6 2 11 2c4 0 7 3 9 6 2-3 5-6 9-6 5 0 9 3 9 9 0 11-18 23-18 23z" fill="#ffd166" /></svg>
								<p class="cv-t">我们的故事</p>
								<p class="cv-n">{data.groom} &amp; {data.bride}</p>
								<p class="cv-d">{t.dateDot}</p>
							</div>
						</div>
						<div class="face fb-in" aria-hidden="true">
							<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M44 0c-8 30 22 40 6 70-6 12-24 20-20 30h40c-6-12 10-22 14-34 8-26-22-38-24-66z" fill="#f6e3c0" /></svg>
						</div>
					</div>
				</div>
			</div>
			<svg class="bird b1" viewBox="0 0 40 20" aria-hidden="true"><path d="M2 12Q10 0 20 10 30 0 38 12 30 6 20 14 10 6 2 12z" fill="#33415c" /></svg>
			<svg class="bird b2" viewBox="0 0 40 20" aria-hidden="true"><path d="M2 12Q10 0 20 10 30 0 38 12 30 6 20 14 10 6 2 12z" fill="#f26b5b" /></svg>
			<div class="flash" aria-hidden="true"></div>
			<p class="cv-tap"><span>轻触 · 走进故事</span></p>
		</div>

		<button class="mb" id="mb" type="button" aria-label="音乐" data-src={data.music || null}>
			<svg viewBox="0 0 24 24"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h5V3z" /></svg>
		</button>
	{/if}

	<main>
		<!-- 扉页 -->
		<section class="hero">
			{@render cloud('h-cl a')}
			{@render cloud('h-cl b')}
			<p class="h-k rs" style="--d:.15s">Our love story</p>
			<h1 class="h-nm rs" style="--d:.3s">{data.groom}<span>&amp;</span>{data.bride}</h1>
			<div class="h-pic rs" style="--d:.45s">
				<div class="h-im">
					{#if data.coverPhoto}
						<img src={data.coverPhoto} alt="{data.groom}和{data.bride}" />
					{:else}
						<div class="h-ph" aria-hidden="true">
							<svg viewBox="0 0 40 36"><path d="M20 34S2 22 2 11C2 5 6 2 11 2c4 0 7 3 9 6 2-3 5-6 9-6 5 0 9 3 9 9 0 11-18 23-18 23z" fill="#ff8fa3" /></svg>
						</div>
					{/if}
				</div>
				<i class="tape t1" aria-hidden="true"></i><i class="tape t2" aria-hidden="true"></i>
			</div>
			<p class="h-dt rs" style="--d:.6s">{t.dateYMD} · {t.weekZh}{data.city ? ` · ${data.city}` : ''}</p>
		</section>

		<!-- 第一章：信 -->
		<section class="sec">
			{@render head(0, 'A letter for you', '写给你')}
			<div class="page rv">
				{#each letter as line, i (i)}<p>{line}</p>{/each}
				<p class="sig">{data.groom} &amp; {data.bride}</p>
			</div>
		</section>

		<!-- 第二章：日子 -->
		<section class="sec">
			{@render head(1, 'The big day', '那一天')}
			<div class="badge rv">
				<div class="badge-in">
					<p class="b-m">{t.M ? `${pad(t.M)}.${pad(t.D)}` : ''}</p>
					<p class="b-y">{t.Y || ''} · {t.weekZh}</p>
				</div>
			</div>
			{#if data.lunar || timeLine}<p class="sub rv">{[data.lunar, timeLine].filter(Boolean).join(' · ')}</p>{/if}
			<div class="cd rv" data-countdown={data.date} data-cd-hide-when-done>
				<div class="tiles" data-cd-cells>
					<p><b data-cd="d">--</b><small>天</small></p>
					<p><b data-cd="h">--</b><small>时</small></p>
					<p><b data-cd="m">--</b><small>分</small></p>
					<p><b data-cd="s">--</b><small>秒</small></p>
				</div>
				<p class="cdt" data-cd-text data-today="就是今天，故事翻到这一页" data-after="谢谢你，来到我们的故事里"></p>
			</div>
			{#if data.schedule.length}
				<ol class="flow rv">
					{#each data.schedule as s, i (i)}
						<li style="--c:{['#f26b5b', '#3bb8a8', '#c7b8f5', '#ffd166'][i % 4]}">
							<time>{s.time}</time>
							<span>{s.title}{#if s.note}<small>{s.note}</small>{/if}</span>
						</li>
					{/each}
				</ol>
			{/if}
		</section>

		<!-- 第三章：相册 -->
		{#if gallery.length}
			<section class="sec">
				{@render head(2, 'Our pages', '我们的故事')}
				{#if album.style === 'carousel'}
					<div class="gal" data-lightbox>
						{#each gallery as p, i (i)}
							{@const cap = capOf(p)}
							<figure class="g rv" style="--r:{[-2, 1.6, 1.8, -1.4][i % 4]}deg;--tp:{['#ffd166', '#a8dcff', '#ffb3c1', '#b9e8a8'][i % 4]}" data-lb={p.url ? i : null} data-lb-cap={p.url ? cap || null : null}>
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
						label="我们的故事"
						theme="--al-ink:var(--ink);--al-muted:var(--mute);--al-accent:var(--coral);--al-card:#fff;--al-card-ink:var(--ink);--al-card-accent:var(--coral);--al-font:var(--fun)"
					/>
				{/if}
			</section>
		{/if}

		<!-- 第四章：地点 -->
		<section class="sec">
			{@render head(3, 'Where it happens', '在这里见')}
			<div class="place rv">
				<svg class="pl-house" viewBox="0 0 60 50" aria-hidden="true">
					<path d="M6 24 30 4l24 20z" fill="#f26b5b" /><rect x="12" y="22" width="36" height="26" fill="#fffaf0" /><path d="M25 48V34a5 5 0 0 1 10 0v14z" fill="#33415c" /><path d="M30 18c-2-3-6-1-5 2 1 2 5 4 5 4s4-2 5-4c1-3-3-5-5-2z" fill="#ff8fa3" />
				</svg>
				<p class="vn">{data.venue}</p>
				<p class="va">{data.city && !data.address.includes(data.city) ? `${data.city} · ${data.address}` : data.address}</p>
				<div class="acts">
					<button class="btn line" type="button" data-copy={data.address}>复制地址</button>
					<a class="btn coral" href={amapUrl(data.address, data.city)} target="_blank" rel="noopener">导航前往</a>
				</div>
			</div>
		</section>

		<!-- 第五章：回执 -->
		{#if data.rsvp}
			<section class="sec">
				{@render head(4, 'Be in our story', '回个话')}
				<form
					class="page rv"
					method="post"
					action="/api/rsvp"
					autocomplete="off"
					data-rsvp
					data-ok="pb-ok"
					data-ok-yes="{'{name}'}，收到！{t.monthDayZh}，故事里见"
					data-ok-no="{'{name}'}，谢谢你，这一页也写着你的祝福"
				>
					<input type="hidden" name="invitationId" value={invitationId} />
					<div class="f"><label for="pb-n">你的名字</label><input id="pb-n" name="name" type="text" maxlength="40" required /></div>
					<div class="f">
						<label for="pb-c">出席人数</label>
						<select id="pb-c" name="guests">
							<option value="1">1 人</option>
							<option value="2">2 人</option>
							<option value="3">3 人</option>
							<option value="4">4 人</option>
							<option value="5">5 人及以上</option>
							<option value="0">这次去不了</option>
						</select>
					</div>
					<div class="f"><label for="pb-w">想对我们说</label><textarea id="pb-w" name="message" rows="3" maxlength="500"></textarea></div>
					<button class="btn coral send" type="submit">寄出回执</button>
				</form>
				<p id="pb-ok" class="ok" role="status"></p>
			</section>
		{/if}

		<footer>
			<p class="end rv">The End</p>
			<p class="ever rv">从此，他们幸福地生活在一起</p>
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
		--paper: #fffaf0;
		--ink: #33415c;
		--mute: #7a7f93;
		--coral: #f26b5b;
		--teal: #3bb8a8;
		--lav: #c7b8f5;
		--butter: #ffd166;
		--pink: #ffb3c1;
		--line: rgba(51, 65, 92, 0.14);
		--fun: 'ZCOOL KuaiLe', 'PingFang SC', 'Microsoft YaHei', sans-serif;
		--latin: 'Cormorant Garamond', 'Didot', 'Times New Roman', serif;
		--hand: 'Caveat', 'Bradley Hand', cursive;
		--cn: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		--sans: -apple-system, 'PingFang SC', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
		--u: min(1vw, 0.47vh, 4.8px);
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

	/* ---------- 开屏 ---------- */
	#pb-cv {
		--W: min(84vw, 400px);
		--H: 44vh;
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow: hidden;
		cursor: pointer;
		outline: none;
		transition: opacity 0.6s ease 0.95s;
	}
	#pb-cv:global(.open) {
		opacity: 0;
		pointer-events: none;
	}
	.desk {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(circle, rgba(242, 107, 91, 0.12) 1.5px, transparent 2px) 0 0 / 22px 22px,
			linear-gradient(180deg, #ffeef0 0%, #fff4e4 55%, #ffe6d2 100%);
	}
	.shadow {
		position: absolute;
		left: 50%;
		top: 76vh;
		width: calc(var(--W) * 1.5);
		height: 7vh;
		margin-left: calc(var(--W) * -0.75);
		border-radius: 50%;
		background: radial-gradient(closest-side, rgba(120, 70, 60, 0.22), transparent);
		opacity: 0;
	}
	#pb-cv:global(.play) .shadow {
		animation: fade 1s ease 1.8s forwards;
	}
	.stage {
		position: absolute;
		inset: 0;
		perspective: 1400px;
		perspective-origin: 50% 8%;
	}
	/* 书的「折缝」在屏幕 60vh 处；所有纸片都以折缝为原点摆放 */
	.world {
		position: absolute;
		left: 50%;
		top: 60vh;
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		transform: translateY(45vh) scale(0.8);
	}
	#pb-cv:global(.play) .world {
		animation: book-in 1s cubic-bezier(0.3, 1.2, 0.5, 1) 0.15s forwards;
	}
	@keyframes book-in {
		to {
			transform: none;
		}
	}
	/* 后页：天空 */
	.bb {
		position: absolute;
		left: calc(var(--W) / -2);
		bottom: 0;
		width: var(--W);
		height: var(--H);
		overflow: hidden;
		border-radius: 6px 6px 0 0;
		background:
			radial-gradient(circle at 30% 20%, rgba(255, 255, 255, 0.6), transparent 50%),
			linear-gradient(180deg, #a8dcff 0%, #d4efff 55%, #fff1df 100%);
		box-shadow:
			inset 0 0 0 5px #fffaf0,
			inset 0 0 0 6px rgba(51, 65, 92, 0.08);
	}
	.bb-k {
		position: absolute;
		left: 0;
		right: 0;
		top: 2.2vh;
		text-align: center;
		font: 600 calc(var(--u) * 6.4) / 1 var(--hand);
		color: var(--ink);
		opacity: 0;
	}
	#pb-cv:global(.play) .bb-k {
		animation: up 0.8s ease 2.6s both;
	}
	.bb-sun {
		position: absolute;
		right: 6%;
		top: 8%;
		width: 22%;
		filter: drop-shadow(0 2px 2px rgba(180, 120, 0, 0.25));
		animation: spin 16s linear infinite;
	}
	.bb-cl {
		position: absolute;
		width: 26%;
		filter: drop-shadow(0 2px 2px rgba(51, 65, 92, 0.12));
		animation: slide 6s ease-in-out infinite alternate;
	}
	.bb-cl:global(.c1) {
		left: 6%;
		top: 16%;
	}
	.bb-cl:global(.c2) {
		left: 54%;
		top: 32%;
		width: 20%;
		animation-delay: -2s;
	}
	.bb-cl:global(.c3) {
		left: 18%;
		top: 44%;
		width: 16%;
		animation-delay: -4s;
	}
	@keyframes slide {
		to {
			transform: translateX(20%);
		}
	}
	.bb-fold {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 14%;
		background: linear-gradient(180deg, transparent, rgba(51, 65, 92, 0.12));
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* 前页：竖着是书皮，往前倒成地面 */
	.fb {
		position: absolute;
		left: calc(var(--W) / -2);
		bottom: 0;
		width: var(--W);
		height: var(--H);
		transform-origin: 50% 100%;
		transform-style: preserve-3d;
		transform: translateZ(2px);
	}
	#pb-cv:global(.play) .fb {
		animation: fall 1.2s cubic-bezier(0.5, 0, 0.3, 1) 1.3s forwards;
	}
	@keyframes fall {
		85% {
			transform: translateZ(2px) rotateX(-93deg);
		}
		100% {
			transform: translateZ(2px) rotateX(-90deg);
		}
	}
	.face {
		position: absolute;
		inset: 0;
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
		border-radius: 6px 6px 0 0;
	}
	.fb-cover {
		display: flex;
		padding: calc(var(--u) * 4);
		background:
			repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.06) 0 2px, transparent 2px 5px),
			repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.04) 0 2px, transparent 2px 5px),
			linear-gradient(160deg, #ff7f6e, var(--coral) 60%, #e25a4b);
		box-shadow:
			inset 6px 0 0 rgba(0, 0, 0, 0.08),
			0 20px 30px rgba(120, 50, 40, 0.25);
	}
	.cv-frame {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border: 2px solid rgba(255, 209, 102, 0.9);
		border-radius: 4px;
		box-shadow: inset 0 0 0 4px transparent, inset 0 0 0 5px rgba(255, 209, 102, 0.5);
		color: #fffaf0;
		text-align: center;
	}
	.cv-k {
		font: 600 calc(var(--u) * 6.4) / 1 var(--hand);
		color: var(--butter);
	}
	.cv-h {
		width: calc(var(--u) * 9);
		margin: calc(var(--u) * 3) 0;
	}
	.cv-t {
		font: 400 calc(var(--u) * 10) / 1.2 var(--fun);
		letter-spacing: 0.12em;
		padding-left: 0.12em;
	}
	.cv-n {
		margin-top: calc(var(--u) * 3);
		font: 700 calc(var(--u) * 5) / 1.3 var(--cn);
		letter-spacing: 0.08em;
	}
	.cv-d {
		margin-top: calc(var(--u) * 2);
		font: 600 calc(var(--u) * 4) / 1 var(--latin);
		font-feature-settings: 'lnum' 1;
		letter-spacing: 0.2em;
		color: var(--butter);
	}
	/* 前页内侧：草地和小路（翻转 180° 让内容朝上看是正的） */
	.fb-in {
		transform: rotateX(180deg);
		background:
			radial-gradient(circle, rgba(255, 255, 255, 0.25) 1.5px, transparent 2px) 0 0 / 16px 16px,
			linear-gradient(180deg, #8fd18a, #a8e09a);
		box-shadow:
			inset 0 0 0 5px #fffaf0,
			inset 0 0 0 6px rgba(51, 65, 92, 0.08);
	}
	.fb-in svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* 纸片：先平躺在地面页上（rotateX -89°），按顺序绕底边立起来 */
	.ly {
		position: absolute;
		left: calc(var(--w) / -2);
		bottom: 0;
		width: var(--w);
		height: var(--h);
		transform-origin: 50% 100%;
		transform: translateZ(var(--z)) rotateX(-89deg);
		opacity: 0;
	}
	.ly svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		filter: drop-shadow(0 2px 0 rgba(51, 65, 92, 0.1)) drop-shadow(0 6px 6px rgba(51, 65, 92, 0.12));
	}
	.l1 {
		--w: calc(var(--W) * 0.96);
		--h: 30vh;
		--z: 3vh;
		--dl: 1.85s;
	}
	.l2 {
		--w: calc(var(--W) * 1.06);
		--h: 23vh;
		--z: 10vh;
		--dl: 2s;
	}
	.l3 {
		--w: calc(var(--W) * 0.94);
		--h: 37vh;
		--z: 15.5vh;
		--dl: 2.15s;
	}
	.l4 {
		--w: calc(var(--W) * 0.6);
		--h: 21vh;
		--z: 22vh;
		--dl: 2.3s;
	}
	.l5 {
		--w: calc(var(--W) * 0.92);
		--h: 9.5vh;
		--z: 34vh;
		--dl: 2.45s;
	}
	#pb-cv:global(.play) .ly {
		animation: rise 1s cubic-bezier(0.3, 1.35, 0.5, 1) var(--dl) forwards;
	}
	@keyframes rise {
		0% {
			opacity: 1;
			transform: translateZ(var(--z)) rotateX(-89deg);
		}
		100% {
			opacity: 1;
			transform: translateZ(var(--z)) rotateX(0);
		}
	}
	.bn-nm {
		font: 400 26px var(--fun);
		fill: #fffaf0;
		letter-spacing: 1px;
	}
	.sign {
		font: 700 13px var(--latin);
		font-feature-settings: 'lnum' 1;
		fill: var(--ink);
		letter-spacing: 0.5px;
	}
	/* 纸鸟 */
	.bird {
		position: absolute;
		left: 0;
		top: 0;
		z-index: 3;
		width: calc(var(--u) * 9);
		opacity: 0;
	}
	#pb-cv:global(.play) .b1 {
		animation:
			fly1 8s linear 3.2s infinite,
			flap 0.35s ease-in-out infinite alternate;
	}
	#pb-cv:global(.play) .b2 {
		animation:
			fly2 10s linear 4s infinite,
			flap 0.3s ease-in-out infinite alternate;
	}
	@keyframes flap {
		to {
			scale: 1 0.45;
		}
	}
	@keyframes fly1 {
		0% {
			opacity: 1;
			transform: translate(-12vw, 26vh);
		}
		50% {
			transform: translate(50vw, 18vh);
		}
		100% {
			opacity: 1;
			transform: translate(112vw, 24vh);
		}
	}
	@keyframes fly2 {
		0% {
			opacity: 1;
			transform: translate(110vw, 30vh) scaleX(-1);
		}
		50% {
			transform: translate(46vw, 36vh) scaleX(-1);
		}
		100% {
			opacity: 1;
			transform: translate(-14vw, 28vh) scaleX(-1);
		}
	}
	/* 轻触：镜头冲进书里 */
	#pb-cv:global(.open) .world {
		animation: dive 1.4s cubic-bezier(0.6, 0, 0.3, 1) forwards;
	}
	@keyframes dive {
		from {
			transform: none;
		}
		to {
			transform: translateY(-6vh) scale(3);
		}
	}
	.flash {
		position: absolute;
		inset: 0;
		background: var(--paper);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.6s ease 0.6s;
	}
	#pb-cv:global(.open) .flash {
		opacity: 1;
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
		padding: 11px 24px;
		border-radius: 99px;
		background: var(--coral);
		color: #fff;
		font: 700 13px/1.3 var(--sans);
		letter-spacing: 0.24em;
		box-shadow: 0 8px 18px rgba(242, 107, 91, 0.35);
	}
	#pb-cv:global(.play) .cv-tap {
		animation:
			fade 0.8s ease 3.8s forwards,
			bob 2.2s ease-in-out 4.6s infinite;
	}
	#pb-cv:global(.open) .cv-tap {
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

	/* ---------- 扉页 ---------- */
	.hero {
		position: relative;
		padding: 64px 24px 40px;
		text-align: center;
		background: linear-gradient(180deg, #d4efff 0%, #fff1e6 60%, var(--paper) 100%);
		overflow: hidden;
	}
	.h-cl {
		position: absolute;
		filter: drop-shadow(0 3px 3px rgba(51, 65, 92, 0.1));
		animation: slide 7s ease-in-out infinite alternate;
	}
	.h-cl:global(.a) {
		left: -20px;
		top: 26px;
		width: 110px;
	}
	.h-cl:global(.b) {
		right: -16px;
		top: 170px;
		width: 84px;
		animation-delay: -3s;
	}
	.h-k {
		position: relative;
		font: 600 26px/1.2 var(--hand);
		color: var(--coral);
	}
	.h-nm {
		position: relative;
		margin-top: 6px;
		font: 400 38px/1.3 var(--fun);
		letter-spacing: 0.06em;
	}
	.h-nm span {
		margin: 0 0.3em;
		font: italic 500 32px/1 var(--latin);
		color: var(--coral);
	}
	.h-pic {
		position: relative;
		width: 82%;
		margin: 30px auto 0;
		padding: 12px 12px 40px;
		background: #fff;
		box-shadow: 0 16px 30px rgba(51, 65, 92, 0.14);
		transform: rotate(-2deg);
	}
	.h-im {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: linear-gradient(180deg, #a8dcff, #fff1df);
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
	.h-ph svg {
		width: 30%;
	}
	.tape {
		position: absolute;
		top: -12px;
		width: 74px;
		height: 24px;
		background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.35) 0 4px, transparent 4px 8px), rgba(255, 209, 102, 0.85);
	}
	.t1 {
		left: -12px;
		transform: rotate(-30deg);
	}
	.t2 {
		right: -12px;
		transform: rotate(30deg);
		background-color: rgba(168, 220, 255, 0.9);
	}
	.h-dt {
		position: relative;
		margin-top: 26px;
		font: 600 13px/1.6 var(--sans);
		letter-spacing: 0.16em;
		color: var(--mute);
	}

	/* ---------- 章节 ---------- */
	.sec {
		padding: 54px 24px 10px;
	}
	.hd {
		text-align: center;
		margin-bottom: 22px;
		color: var(--coral);
	}
	.hd-no {
		font: italic 600 18px/1 var(--latin);
		letter-spacing: 0.08em;
	}
	.hd h2 {
		margin-top: 6px;
		font: 400 26px/1.3 var(--fun);
		letter-spacing: 0.1em;
		color: var(--ink);
	}
	.hd-en {
		font: 600 19px/1.2 var(--hand);
		color: var(--teal);
	}
	.hd-w {
		display: block;
		width: 90px;
		margin: 8px auto 0;
		color: var(--butter);
	}
	/* 纸页：横线信纸 + 折角 */
	.page {
		position: relative;
		padding: 26px 22px 24px;
		background:
			linear-gradient(225deg, #f3e6d6 0 13px, transparent 13px) top right / 26px 26px no-repeat,
			repeating-linear-gradient(180deg, transparent 0 29px, rgba(59, 184, 168, 0.16) 29px 30px) 0 26px / 100% auto,
			#fff;
		border-radius: 4px;
		box-shadow: 0 12px 26px rgba(51, 65, 92, 0.1);
		line-height: 30px;
	}
	form.page {
		background:
			linear-gradient(225deg, #f3e6d6 0 13px, transparent 13px) top right / 26px 26px no-repeat,
			#fff;
		line-height: 1.6;
	}
	.sig {
		text-align: right;
		font: 400 22px/1.4 var(--fun);
		color: var(--coral);
	}

	.badge {
		position: relative;
		width: 210px;
		aspect-ratio: 1;
		margin: 6px auto 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: repeating-conic-gradient(var(--butter) 0 10deg, #ffe39a 10deg 20deg);
		-webkit-mask: radial-gradient(circle at 50% 50%, #000 70%, transparent 70.5%);
		mask: radial-gradient(circle at 50% 50%, #000 70%, transparent 70.5%);
		animation: spin 40s linear infinite;
	}
	.badge-in {
		width: 78%;
		aspect-ratio: 1;
		display: grid;
		place-content: center;
		text-align: center;
		border-radius: 50%;
		background: var(--paper);
		animation: spin 40s linear infinite reverse;
	}
	.b-m {
		font: 600 54px/1 var(--latin);
		font-feature-settings: 'lnum' 1;
		color: var(--coral);
	}
	.b-y {
		margin-top: 4px;
		font: 600 11px/1.4 var(--sans);
		letter-spacing: 0.14em;
		color: var(--ink);
	}
	.sub {
		margin-top: 12px;
		text-align: center;
		font: 500 13px/1.6 var(--sans);
		color: var(--mute);
		letter-spacing: 0.08em;
	}
	.cd {
		margin-top: 22px;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
	}
	.tiles p {
		padding: 12px 0 8px;
		text-align: center;
		border-radius: 10px;
		box-shadow: 0 4px 0 rgba(51, 65, 92, 0.1);
	}
	.tiles p:nth-child(1) {
		background: #ffe0e5;
		transform: rotate(-3deg);
	}
	.tiles p:nth-child(2) {
		background: #dff3ff;
		transform: rotate(2deg);
	}
	.tiles p:nth-child(3) {
		background: #fff1c4;
		transform: rotate(-2deg);
	}
	.tiles p:nth-child(4) {
		background: #e6defd;
		transform: rotate(3deg);
	}
	.tiles b {
		display: block;
		font: 600 28px/1 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--ink);
	}
	.tiles small {
		font: 500 11px/1.6 var(--sans);
		color: var(--mute);
	}
	.cdt {
		text-align: center;
		font: 400 21px/1.6 var(--fun);
		color: var(--coral);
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
		gap: 18px;
		padding: 12px 0 12px 26px;
	}
	.flow li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 19px;
		width: 14px;
		height: 14px;
		border-radius: 4px;
		background: var(--c);
		transform: rotate(45deg);
	}
	.flow li + li {
		border-top: 1.5px dashed var(--line);
	}
	.flow time {
		font: 600 22px/1.3 var(--latin);
		font-feature-settings: 'lnum' 1, 'tnum' 1;
		color: var(--coral);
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
		gap: 26px 16px;
	}
	.g {
		position: relative;
		margin: 0;
		padding: 8px 8px 0;
		background: #fff;
		box-shadow: 0 10px 22px rgba(51, 65, 92, 0.12);
		transform: rotate(var(--r));
		cursor: zoom-in;
	}
	.g::before {
		content: '';
		position: absolute;
		left: 50%;
		top: -10px;
		width: 56px;
		height: 20px;
		margin-left: -28px;
		background: repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.4) 0 4px, transparent 4px 8px), var(--tp);
		opacity: 0.9;
		transform: rotate(-4deg);
	}
	.g:not(:has(figcaption)) {
		padding-bottom: 8px;
	}
	.g-im {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: linear-gradient(180deg, #dff3ff, #ffe0e5);
	}
	.g-im img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.g figcaption {
		padding: 6px 0 8px;
		text-align: center;
		font: 400 16px/1.3 var(--fun);
		color: var(--ink);
	}
	.hint {
		margin-top: 18px;
		text-align: center;
		font: 400 12px/1.6 var(--sans);
		color: var(--mute);
	}

	.place {
		position: relative;
		padding: 26px 22px 24px;
		border-radius: 18px;
		background: #e8f7f4;
		box-shadow: 0 12px 26px rgba(59, 184, 168, 0.16);
		text-align: center;
	}
	.pl-house {
		display: block;
		width: 64px;
		margin: 0 auto 6px;
		filter: drop-shadow(0 3px 2px rgba(51, 65, 92, 0.15));
	}
	.vn {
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
		justify-content: center;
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
		background: #fff;
		color: #23877a;
	}
	.btn.coral {
		border: 0;
		background: var(--coral);
		color: #fff;
		box-shadow: 0 6px 14px rgba(242, 107, 91, 0.3);
	}

	form {
		display: grid;
		gap: 16px;
	}
	.f label {
		display: block;
		font: 700 12px/1.4 var(--sans);
		letter-spacing: 0.12em;
		color: var(--coral);
	}
	.f input,
	.f select,
	.f textarea {
		width: 100%;
		margin-top: 6px;
		padding: 12px 14px;
		border: 1.5px solid var(--line);
		border-radius: 12px;
		background: var(--paper);
		color: var(--ink);
		font: 400 16px/1.5 var(--cn);
		resize: none;
	}
	.f select {
		min-height: 50px;
		-webkit-appearance: none;
		appearance: none;
		padding-right: 36px;
		background: var(--paper) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23f26b5b' stroke-width='1.4'/%3E%3C/svg%3E") right 14px center / 11px 7px no-repeat;
	}
	.f input:focus-visible,
	.f select:focus-visible,
	.f textarea:focus-visible {
		outline: none;
		border-color: var(--coral);
	}
	.send {
		width: 100%;
		min-height: 52px;
		margin-top: 4px;
	}
	.ok {
		display: none;
		font: 400 21px/1.7 var(--fun);
		color: var(--coral);
	}

	footer {
		margin-top: 80px;
		padding: 64px 24px 70px;
		background:
			radial-gradient(circle, rgba(255, 255, 255, 0.5) 1px, transparent 1.5px) 0 0 / 26px 26px,
			var(--ink);
		color: #fffaf0;
		text-align: center;
	}
	.end {
		font: italic 500 48px/1.1 var(--latin);
		color: var(--butter);
	}
	.ever {
		margin-top: 10px;
		font: 400 18px/1.6 var(--fun);
		letter-spacing: 0.1em;
	}
	.ft {
		margin-top: 16px;
		font: 700 15px/1.6 var(--cn);
		letter-spacing: 0.1em;
	}
	.ft small {
		display: block;
		font: 400 12px/1.8 var(--sans);
		color: rgba(255, 250, 240, 0.7);
	}
	footer :global(.credit) {
		color: rgba(255, 250, 240, 0.85);
	}
	footer .icp {
		margin-top: 14px;
		font: 400 11px/1.6 var(--sans);
		color: rgba(255, 250, 240, 0.55);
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

	@media (prefers-reduced-motion: reduce) {
		#pb-cv:global(.play) *,
		.rs {
			animation-duration: 0.01s !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
		}
		.rv,
		.flash {
			transition: none;
		}
	}

	@media (min-width: 560px) {
		.root {
			background: #f6eee2;
		}
		main {
			background: var(--paper);
			box-shadow: 0 0 40px rgba(51, 65, 92, 0.1);
		}
		#pb-cv {
			left: 0;
			right: 0;
			max-width: 480px;
			margin: 0 auto;
		}
	}
</style>
