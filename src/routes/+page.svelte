<script lang="ts">
	import { ICP_URL, icpNumber } from '$lib/site';
	import { fontCssUrls } from '$lib/media';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const icp = icpNumber();
	const fontLinks = fontCssUrls(['noto-serif-sc']);
	const FILTERS = [
		{ id: 'all', label: '全部', href: '/' },
		{ id: 'couple', label: '新人发', href: '/?for=couple#list' },
		{ id: 'parents', label: '父母发', href: '/?for=parents#list' }
	] as const;
	const STEPS = [
		{ n: '01', title: '挑一套模板', text: '先看完整效果，开屏、音乐、相册都能点。' },
		{ n: '02', title: '填信息、传照片', text: '名字、日期、酒店、婚纱照，边填边看。' },
		{ n: '03', title: '发到微信，收回执', text: '生成专属链接，谁来、来几位一目了然。' }
	];
	/** 首屏右边扇形摆放的三台手机：中间是排第一的模板 */
	const fan = $derived(data.fan);
</script>

<svelte:head>
	<title>喜帖模板 · 挑一张喜帖，告诉大家我们结婚了</title>
	<meta
		name="description"
		content="婚礼电子请帖模板：中式红、森系、复古信笺、拍立得手帐。先看完整效果，填好名字日期照片，生成专属链接，发到微信里就能看。"
	/>
	<meta name="theme-color" content="#faf8f4" />
	{#each fontLinks as href (href)}
		<link rel="stylesheet" {href} />
	{/each}
</svelte:head>

<div class="page">
	<header class="top">
		<div class="wrap bar">
			<a class="brand" href="/">M · 喜帖</a>
			<nav class="nav" aria-label="主导航">
				<a href="/" aria-current="page">模板广场</a>
				<a href="#how">怎么做</a>
				<a href="/me">我的请帖</a>
				<a class="login" href="/login">登录 / 注册</a>
			</nav>
		</div>
	</header>

	<section class="wrap hero">
		<div class="hero-text">
			<p class="eyebrow">TEMPLATES · 模板广场</p>
			<h1>挑一张喜帖，<br />告诉大家我们结婚了</h1>
			<p class="lead">每套模板都能先打开看完整效果。填好名字、日期和照片，生成专属链接，发到微信里，亲友点开就能看、能回执。</p>
			<nav class="filters" aria-label="按发帖人筛选">
				{#each FILTERS as f (f.id)}
					<a class={['chip', data.filter === f.id && 'on']} href={f.href} aria-current={data.filter === f.id ? 'page' : undefined}>
						{f.label} {data.counts[f.id]}
					</a>
				{/each}
			</nav>
		</div>
		{#if fan.length === 3}
			<div class="fan" aria-hidden="true">
				<img class="side left" src={fan[1]} alt="" width="170" height="368" />
				<img class="side right" src={fan[2]} alt="" width="170" height="368" />
				<img class="mid" src={fan[0]} alt="" width="190" height="412" />
			</div>
		{/if}
	</section>

	<main id="list" class="wrap list">
		{#each data.list as t, i (t.id)}
			<article class="card">
				<a class="shot" href="/templates/{t.id}" style:background={t.tint} aria-label="先看「{t.name}」的效果">
					<img src={t.cover} alt="{t.name} 开屏效果" width="170" height="368" loading={i < 3 ? 'eager' : 'lazy'} />
				</a>
				<div class="title">
					<h2>{t.name}</h2>
					<span class="who">{t.who}</span>
				</div>
				<p class="desc">{t.description}</p>
				<p class="tags">{t.highlights.join(' · ')}</p>
				<div class="actions">
					<a class="btn line" href="/templates/{t.id}">先看效果</a>
					<form class="use" method="POST" action="/edit/new">
						<input type="hidden" name="templateId" value={t.id} />
						<button class="btn solid" type="submit">用这套做请帖</button>
					</form>
				</div>
			</article>
		{/each}
		<div class="more">
			<p class="more-title">更多模板筹备中</p>
			<p>森系、星空、水墨、法式复古</p>
		</div>
	</main>

	<section id="how" class="how">
		<div class="wrap steps">
			{#each STEPS as s (s.n)}
				<div class="step">
					<span class="n">{s.n}</span>
					<span class="st">{s.title}</span>
					<span class="sx">{s.text}</span>
				</div>
			{/each}
		</div>
	</section>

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

	/* 顶栏 */
	.top {
		border-bottom: 1px solid var(--rule);
	}
	.bar {
		height: 72px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}
	.brand {
		font-family: var(--serif);
		font-weight: 700;
		font-size: 20px;
		letter-spacing: 0.08em;
		text-decoration: none;
	}
	.nav {
		display: flex;
		align-items: center;
		gap: 32px;
		height: 100%;
		font-size: 15px;
	}
	.nav a {
		display: flex;
		align-items: center;
		height: 100%;
		text-decoration: none;
		color: var(--muted);
		border-bottom: 2px solid transparent;
		box-sizing: border-box;
	}
	.nav a.login {
		height: 36px;
		padding: 0 18px;
		border: 1px solid var(--ink);
		border-radius: 999px;
		color: var(--ink);
	}
	.nav a[aria-current='page'] {
		color: var(--ink);
		font-weight: 600;
		border-bottom-color: var(--ink);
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

	/* 三步说明 */
	.how {
		background: #f1ece4;
	}
	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 32px;
		padding-top: 64px;
		padding-bottom: 64px;
	}
	.step {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.n {
		font-family: var(--serif);
		font-size: 32px;
		color: #b9ad9d;
	}
	.st {
		font-size: 18px;
		font-weight: 600;
	}
	.sx {
		font-size: 14px;
		line-height: 1.7;
		color: var(--body);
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

	/* 手机 */
	@media (max-width: 720px) {
		.wrap {
			padding-left: 20px;
			padding-right: 20px;
		}
		.bar {
			height: 60px;
		}
		.nav {
			gap: 20px;
			font-size: 14px;
		}
		.hero {
			padding-top: 32px;
			padding-bottom: 8px;
		}
		.hero-text {
			flex-basis: 100%;
			gap: 14px;
		}
		h1 {
			font-size: 32px;
			line-height: 1.35;
		}
		.lead {
			font-size: 14px;
		}
		.chip {
			height: 38px;
			padding: 0 16px;
			font-size: 14px;
		}
		/* 下面每张卡片都有手机图，首屏就不再摆三台了 */
		.fan {
			display: none;
		}
		.list {
			grid-template-columns: minmax(0, 1fr);
			gap: 44px;
		}
		.more {
			min-height: 0;
		}
		.steps {
			padding-top: 40px;
			padding-bottom: 40px;
			gap: 24px;
		}
		.foot {
			flex-direction: column;
			align-items: center;
			text-align: center;
			gap: 6px;
		}
	}
</style>
