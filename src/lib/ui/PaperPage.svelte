<!--
  「白纸画廊」风格的页面外壳：顶栏（品牌 + 导航 + 登录状态）+ 内容。登录、注册、我的请帖、新建请帖页共用。
  模板广场首页（csr=false、可缓存）自己画顶栏，不显示用户名。
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** 当前登录的账号，没登录传 null */
		username: string | null;
		/** 顶栏高亮哪一项 */
		current?: 'plaza' | 'me' | null;
		/** 内容区宽度：narrow 用于登录注册的小卡片 */
		width?: 'narrow' | 'wide';
		children: Snippet;
	}
	let { username, current = null, width = 'wide', children }: Props = $props();
</script>

<div class="page">
	<header class="top">
		<div class="bar">
			<a class="brand" href="/">M · 喜帖</a>
			<nav class="nav" aria-label="主导航">
				<a href="/" aria-current={current === 'plaza' ? 'page' : undefined}>模板广场</a>
				<a href="/me" aria-current={current === 'me' ? 'page' : undefined}>我的请帖</a>
				{#if username}
					<span class="who">{username}</span>
					<form method="POST" action="/logout"><button type="submit" class="out">退出</button></form>
				{:else}
					<a class="login" href="/login">登录</a>
				{/if}
			</nav>
		</div>
	</header>
	<main class={['main', width]}>
		{@render children()}
	</main>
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
		--accent: #a33a2c;
		--serif: 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif;
		min-height: 100vh;
		color: var(--ink);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		-webkit-text-size-adjust: 100%;
	}
	.top {
		border-bottom: 1px solid var(--rule);
	}
	.bar {
		box-sizing: border-box;
		max-width: 1200px;
		height: 72px;
		margin: 0 auto;
		padding: 0 32px;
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
		color: inherit;
	}
	.nav {
		display: flex;
		align-items: center;
		gap: 28px;
		height: 100%;
		font-size: 15px;
	}
	.nav a {
		display: flex;
		align-items: center;
		height: 100%;
		box-sizing: border-box;
		border-bottom: 2px solid transparent;
		color: var(--muted);
		text-decoration: none;
	}
	.nav a[aria-current='page'] {
		color: var(--ink);
		font-weight: 600;
		border-bottom-color: var(--ink);
	}
	.nav a.login {
		height: 36px;
		padding: 0 18px;
		border: 1px solid var(--ink);
		border-radius: 999px;
		color: var(--ink);
	}
	.who {
		color: var(--ink);
		font-weight: 500;
	}
	.nav form {
		margin: 0;
	}
	.out {
		padding: 0;
		border: 0;
		background: none;
		color: var(--muted);
		font: inherit;
		cursor: pointer;
	}
	.out:hover {
		color: var(--ink);
	}
	.main {
		box-sizing: border-box;
		margin: 0 auto;
		padding: 56px 32px 96px;
	}
	.main.wide {
		max-width: 1200px;
	}
	.main.narrow {
		max-width: 440px;
	}
	@media (max-width: 640px) {
		.bar {
			height: 60px;
			padding: 0 16px;
		}
		.nav {
			gap: 16px;
			font-size: 14px;
		}
		.who {
			display: none;
		}
		.main {
			padding: 32px 16px 64px;
		}
	}
</style>
