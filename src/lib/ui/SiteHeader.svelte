<!--
  全站顶栏（logo 字体在 src/app.html 里全站加载）（固定在页面顶部）。左边品牌，右边：
  「模板广场」→ /；「我的请帖」→ /me，只有登录了才显示；
  没登录显示「注册」「登录」（注册不开放，点了弹出微信二维码，见 RegisterLink），登录了显示头像和姓名，点开是用户菜单（UserMenu：我的请帖、编辑资料、退出登录）。
  用到它的页面必须开 CSR（用户菜单要 JS），并且响应不能被 CDN 公共缓存（内容因人而异）。
-->
<script lang="ts">
	import type { Viewer } from '$lib/viewer';
	import UserMenu from './UserMenu.svelte';
	import RegisterLink from './RegisterLink.svelte';

	interface Props {
		viewer: Viewer | null;
		/** 高亮哪一项 */
		current?: 'plaza' | 'me' | null;
	}
	let { viewer, current = null }: Props = $props();
</script>

<header class="site">
	<div class="bar">
		<a class="brand" href="/">M · 喜帖</a>
		<nav aria-label="主导航">
			<a class="tab" href="/" aria-current={current === 'plaza' ? 'page' : undefined}>模板广场</a>
			{#if viewer}
				<a class="tab" href="/me" aria-current={current === 'me' ? 'page' : undefined}>我的请帖</a>
				<UserMenu {viewer} />
			{:else}
				<RegisterLink class="reg">注册</RegisterLink>
				<a class="login" href="/login">登录</a>
			{/if}
		</nav>
	</div>
</header>

<style>
	.site {
		position: sticky;
		top: 0;
		z-index: 40;
		background: rgba(250, 248, 244, 0.88);
		backdrop-filter: saturate(1.4) blur(12px);
		-webkit-backdrop-filter: saturate(1.4) blur(12px);
		border-bottom: 1px solid #e6dfd4;
		color: #1f1b17;
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
	}
	.bar {
		box-sizing: border-box;
		max-width: 1200px;
		height: 64px;
		margin: 0 auto;
		padding: 0 32px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
	}
	.brand {
		font-family: 'Noto Serif SC', 'Songti SC', 'STSong', serif;
		font-weight: 700;
		font-size: 20px;
		letter-spacing: 0.08em;
		color: inherit;
		text-decoration: none;
		white-space: nowrap;
	}
	nav {
		display: flex;
		align-items: center;
		gap: 28px;
		height: 100%;
		font-size: 15px;
	}
	.tab {
		display: flex;
		align-items: center;
		height: 100%;
		box-sizing: border-box;
		border-bottom: 2px solid transparent;
		color: #6f655b;
		text-decoration: none;
		white-space: nowrap;
	}
	.tab:hover {
		color: #1f1b17;
	}
	.tab[aria-current='page'] {
		color: #1f1b17;
		font-weight: 600;
		border-bottom-color: #1f1b17;
	}
	nav :global(.reg) {
		color: #6f655b;
		text-decoration: none;
		white-space: nowrap;
	}
	nav :global(.reg:hover) {
		color: #1f1b17;
	}
	.login {
		display: flex;
		align-items: center;
		height: 36px;
		padding: 0 18px;
		border: 1px solid #1f1b17;
		border-radius: 999px;
		color: #1f1b17;
		text-decoration: none;
		white-space: nowrap;
	}
	.login:hover {
		background: #1f1b17;
		color: #fff;
	}
	@media (max-width: 640px) {
		.bar {
			height: 56px;
			padding: 0 16px;
			gap: 12px;
		}
		.brand {
			font-size: 17px;
		}
		nav {
			gap: 16px;
			font-size: 14px;
		}
		.login {
			height: 32px;
			padding: 0 12px;
		}
	}
</style>
