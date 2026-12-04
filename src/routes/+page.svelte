<script lang="ts">
	import { onMount } from 'svelte';
	import { ICP_URL, icpNumber } from '$lib/site';
	import SiteHeader from '$lib/ui/SiteHeader.svelte';
	import statsJs from '$lib/scripts/stats.js?url&no-inline';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const icp = icpNumber();
	const FILTERS = [
		{ id: 'all', label: '全部', href: '/' },
		{ id: 'couple', label: '新人发', href: '/?for=couple' },
		{ id: 'parents', label: '父母发', href: '/?for=parents' }
	] as const;
	/** 三步说明：首屏导语下面一行，只写短标题 */
	const STEPS = [
		{ n: '01', title: '挑模板，先看效果', short: '挑模板' },
		{ n: '02', title: '填信息、传照片', short: '填信息' },
		{ n: '03', title: '发微信，收回执', short: '发微信收回执' }
	];
	/** 电脑上「先看效果」新开标签页；手机（尤其微信里）在当前页打开，预览页底部有返回和「用这套做请帖」 */
	let newTab = $state(false);
	onMount(() => {
		newTab = matchMedia('(min-width: 721px)').matches;
	});
	const target = $derived(newTab ? '_blank' : undefined);
	/** 首屏右边扇形摆放的三台手机：中间是排第一的模板 */
	const fan = $derived(data.fan);
</script>

<svelte:head>
	<!-- 访问统计：进广场、点「用这套做请帖」。只在整页打开时执行一次，站内切换回来不重复算（见 src/lib/scripts/stats.js） -->
	<script src={statsJs} data-page="plaza" defer></script>
	<title>喜帖模板 · 挑一张喜帖，告诉大家我们结婚了</title>
	<meta
		name="description"
		content="婚礼电子请帖模板：中式红、森系、复古信笺、拍立得手帐。先看完整效果，填好名字日期照片，生成专属链接，发到微信里就能看。"
	/>
	<meta name="theme-color" content="#faf8f4" />
</svelte:head>

{#snippet chips()}
	{#each FILTERS as f (f.id)}
		<a class={['chip', data.filter === f.id && 'on']} href={f.href} data-sveltekit-noscroll data-sveltekit-keepfocus data-sveltekit-replacestate aria-current={data.filter === f.id ? 'page' : undefined}>
			{f.label} {data.counts[f.id]}
		</a>
	{/each}
{/snippet}

<div class="page">
	<SiteHeader viewer={data.viewer} current="plaza" />

	<section class="wrap hero">
		<div class="hero-text">
			<p class="eyebrow">TEMPLATES · 模板广场</p>
			<h1>挑一张喜帖，<br />告诉大家我们结婚了</h1>
			<p class="lead"><span class="pc">每套模板都能先打开看完整效果。填好名字、日期和照片，生成专属链接，发到微信里，亲友点开就能看、能回执。</span><span class="m">点开先看完整效果，填好信息就能发微信、收回执。</span></p>
			<ol class="steps" aria-label="怎么做一张喜帖">
				{#each STEPS as s (s.n)}
					<li><span class="n">{s.n}</span><span class="pc">{s.title}</span><span class="m">{s.short}</span></li>
				{/each}
			</ol>
			<nav class="filters in-hero" aria-label="按发帖人筛选">{@render chips()}</nav>
		</div>
		{#if fan.length === 3}
			<div class="fan" aria-hidden="true">
				<img class="side left" src={fan[1]} alt="" width="170" height="368" />
				<img class="side right" src={fan[2]} alt="" width="170" height="368" />
				<img class="mid" src={fan[0]} alt="" width="190" height="412" />
			</div>
		{/if}
	</section>

	<!-- 手机：筛选从首屏挪出来，滑动时吸在顶栏下面（电脑上隐藏，用首屏里那一组） -->
	<nav class="filters bar" aria-label="按发帖人筛选">{@render chips()}</nav>

	<main id="list" class="wrap list">
		{#each data.list as t, i (t.id)}
			<article class="card">
				<a class="shot" href="/templates/{t.id}" {target} rel="noopener" style:background={t.tint} aria-label="先看「{t.name}」的效果">
					<img src={t.cover} alt="{t.name} 开屏效果" width="170" height="368" loading={i < 4 ? 'eager' : 'lazy'} />
					<span class="badge" aria-hidden="true">{t.couple ? '新人发' : '父母发'}</span>
				</a>
				<div class="title">
					<h2><a href="/templates/{t.id}" {target} rel="noopener">{t.name}</a></h2>
					<span class="who">{t.who}</span>
				</div>
				<p class="desc">{t.description}</p>
				<p class="tags"><span class="pc">{t.highlights.join(' · ')}</span><span class="m">{t.highlights.slice(0, 2).join(' · ')}</span></p>
				<div class="actions">
					<a class="btn line" href="/templates/{t.id}" {target} rel="noopener">先看效果</a>
					<form class="use" method="POST" action="/edit/new">
						<input type="hidden" name="templateId" value={t.id} />
						<button class="btn solid" type="submit">用这套做请帖</button>
					</form>
				</div>
			</article>
		{/each}
		<div class="more">
			<p class="more-title">更多模板筹备中</p>
			<p>星空、水墨、法式复古</p>
		</div>
	</main>

	<footer class="wrap foot">
		<span>M · 喜帖 · 婚礼电子请帖</span>
		{#if icp}<a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a>{/if}
	</footer>
</div>

<style>
	:global(body) {
		margin: 0;
		background: #faf8f4;
	}
	.page {
		--ink: #1f1b17;
		--muted: #6f655b;
		--body: #5c534a;
		--line: #d9d1c5;
		--rule: #e6dfd4;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif;
		color: var(--ink);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		-webkit-text-size-adjust: 100%;
	}
	a {
		color: inherit;
	}
	.wrap {
		box-sizing: border-box;
		max-width: 1200px;
		margin: 0 auto;
		padding-left: 32px;
		padding-right: 32px;
	}

	/* 首屏：左文字，右三台手机 */
	.hero {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 48px;
		padding-top: 72px;
		padding-bottom: 56px;
	}
	.hero-text {
		flex: 1 1 460px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.eyebrow {
		margin: 0;
		font-size: 13px;
		letter-spacing: 0.3em;
		color: var(--muted);
	}
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 600;
		font-size: 52px;
		line-height: 1.25;
	}
	.lead {
		margin: 0;
		max-width: 480px;
		font-size: 16px;
		line-height: 1.8;
		color: var(--body);
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 8px;
	}
	.chip {
		display: inline-flex;
		align-items: center;
		height: 40px;
		padding: 0 20px;
		border: 1px solid var(--line);
		border-radius: 20px;
		font-size: 15px;
		text-decoration: none;
	}
	.chip:hover {
		border-color: var(--ink);
	}
	.chip.on {
		background: var(--ink);
		border-color: var(--ink);
		color: #fff;
	}
	.fan {
		flex: 1 1 460px;
		min-width: 0;
		height: 440px;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.fan img {
		position: absolute;
		object-fit: cover;
		object-position: top;
		border: 6px solid var(--ink);
		background: #fff;
	}
	.fan .side {
		width: 170px;
		height: 368px;
		border-radius: 24px;
		box-shadow: 0 18px 40px rgba(31, 27, 23, 0.18);
	}
	.fan .left {
		transform: translateX(-150px) rotate(-8deg);
	}
	.fan .right {
		transform: translateX(150px) rotate(8deg);
	}
	.fan .mid {
		width: 190px;
		height: 412px;
		border-radius: 26px;
		box-shadow: 0 24px 50px rgba(31, 27, 23, 0.26);
	}

	/* 模板卡片：电脑 3 列，平板 2 列，手机 1 列 */
	.list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 48px 32px;
		padding-top: 24px;
		padding-bottom: 72px;
		scroll-margin-top: 16px;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 12px;
		min-width: 0;
	}
	.shot {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 440px;
		border-radius: 20px;
		overflow: hidden;
	}
	.shot img {
		display: block;
		width: 170px;
		height: 368px;
		object-fit: cover;
		object-position: top;
		border: 6px solid var(--ink);
		border-radius: 24px;
		box-shadow: 0 18px 40px rgba(31, 27, 23, 0.2);
		background: #fff;
		transition: transform 0.3s ease;
	}
	.shot:hover img {
		transform: translateY(-6px);
	}
	.title {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
		margin-top: 6px;
	}
	h2 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 600;
		font-size: 22px;
	}
	h2 a {
		text-decoration: none;
	}
	.shot {
		position: relative;
	}
	/* 手机卡片左上角的「新人发 / 父母发」，电脑上隐藏（标题行右边有） */
	.badge {
		display: none;
	}
	/* 电脑 / 手机两套文案、两组筛选 */
	.m,
	.filters.bar {
		display: none;
	}
	.who {
		flex: none;
		font-size: 13px;
		color: var(--muted);
	}
	.desc {
		margin: 0;
		font-size: 14px;
		line-height: 1.7;
		color: var(--body);
	}
	.tags {
		margin: 0;
		font-size: 12px;
		color: var(--muted);
		letter-spacing: 0.02em;
	}
	.actions {
		display: flex;
		gap: 10px;
		/* 同一行卡片的说明有长有短，按钮统一贴底对齐 */
		margin-top: auto;
		padding-top: 4px;
	}
	.btn {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 10px;
		border-radius: 22px;
		font-size: 14px;
		text-decoration: none;
		text-align: center;
	}
	.btn.line {
		border: 1px solid var(--ink);
	}
	.btn.line:hover {
		background: var(--ink);
		color: #fff;
	}
	.use {
		flex: 1;
		display: flex;
		margin: 0;
	}
	.btn.solid {
		width: 100%;
		border: 1px solid var(--ink);
		background: var(--ink);
		color: #fff;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	.btn.solid:hover {
		background: #000;
	}
	.more {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 420px;
		padding: 24px;
		border: 1px dashed var(--line);
		border-radius: 20px;
		text-align: center;
		font-size: 14px;
		color: var(--muted);
	}
	.more p {
		margin: 0;
	}
	.more .more-title {
		font-family: var(--serif);
		font-size: 20px;
		font-weight: 600;
		color: var(--ink);
	}

	/* 三步说明：导语下面一行小字 */
	.steps {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 0;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 14px;
		color: var(--body);
	}
	.steps li {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
		white-space: nowrap;
	}
	.steps li + li::before {
		content: '';
		width: 22px;
		height: 1px;
		margin: 0 12px;
		align-self: center;
		background: var(--line);
	}
	.n {
		font-family: var(--serif);
		font-size: 13px;
		color: #b9ad9d;
	}

	.foot {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 16px;
		padding-top: 28px;
		padding-bottom: 40px;
		font-size: 13px;
		color: var(--muted);
	}
	.foot a {
		text-decoration: none;
	}

	/* 641–720px 时顶栏还是 64px 高 */
	@media (min-width: 641px) and (max-width: 720px) {
		.filters.bar {
			top: 64px !important;
		}
	}

	/* 手机（方案 A · 双列网格）：首屏压短，筛选吸顶，模板两列，点卡片进预览页（预览页底部有「用这套做请帖」） */
	@media (max-width: 720px) {
		.wrap {
			padding-left: 16px;
			padding-right: 16px;
		}
		.pc,
		.filters.in-hero,
		.eyebrow,
		.fan {
			display: none;
		}
		.m {
			display: inline;
		}
		.hero {
			padding-top: 28px;
			padding-bottom: 8px;
		}
		.hero-text {
			flex-basis: 100%;
			gap: 12px;
		}
		h1 {
			font-size: 28px;
			line-height: 1.3;
			font-weight: 700;
		}
		.lead {
			font-size: 14px;
			line-height: 1.7;
		}
		/* 三步：三个小块 */
		.steps {
			gap: 6px;
			margin-top: 4px;
			font-size: 12px;
		}
		.steps li {
			gap: 4px;
			padding: 6px 10px;
			border-radius: 8px;
			background: #f1ece4;
		}
		.steps li + li::before {
			display: none;
		}
		.n {
			font-size: 11px;
		}

		/* 筛选：吸在顶栏（56px）下面 */
		.filters.bar {
			position: sticky;
			top: 56px;
			z-index: 30;
			display: flex;
			flex-wrap: nowrap;
			gap: 8px;
			margin: 0;
			padding: 12px 16px;
			background: rgba(250, 248, 244, 0.96);
			border-bottom: 1px solid #efe9df;
		}
		.chip {
			height: 36px;
			padding: 0 16px;
			font-size: 14px;
			background: #fff;
		}

		/* 两列卡片：只留图、名字、卖点，整张卡点进预览 */
		.list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 20px 12px;
			padding-top: 16px;
			padding-bottom: 40px;
			scroll-margin-top: 112px;
		}
		.card {
			gap: 6px;
		}
		.shot {
			height: 270px;
			border-radius: 14px;
		}
		.shot img {
			width: 104px;
			height: 225px;
			border-width: 4px;
			border-radius: 16px;
			box-shadow: 0 10px 24px rgba(31, 27, 23, 0.18);
		}
		.shot:hover img {
			transform: none;
		}
		.badge {
			display: block;
			position: absolute;
			left: 8px;
			top: 8px;
			padding: 2px 8px;
			border-radius: 10px;
			background: rgba(255, 255, 255, 0.85);
			font-size: 11px;
			color: var(--body);
		}
		.title {
			margin-top: 2px;
		}
		h2 {
			font-size: 16px;
		}
		.who,
		.desc,
		.actions {
			display: none;
		}
		.tags {
			font-size: 12px;
			line-height: 1.5;
		}
		.more {
			grid-column: 1 / -1;
			min-height: 0;
			padding: 20px;
			border-radius: 16px;
		}
		.more .more-title {
			font-size: 16px;
		}
		.foot {
			flex-direction: column;
			align-items: center;
			text-align: center;
			gap: 6px;
			padding-top: 8px;
			padding-bottom: 32px;
			font-size: 12px;
		}
	}
</style>
