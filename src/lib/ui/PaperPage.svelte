<!--
  「白纸画廊」风格的页面外壳：全站顶栏 SiteHeader + 内容。登录、注册、我的请帖、新建请帖页共用。
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Viewer } from '$lib/viewer';
	import SiteHeader from './SiteHeader.svelte';

	interface Props {
		/** 当前登录的用户，没登录传 null */
		viewer: Viewer | null;
		/** 顶栏高亮哪一项 */
		current?: 'plaza' | 'me' | null;
		/** 内容区宽度：narrow 用于登录注册的小卡片 */
		width?: 'narrow' | 'wide';
		children: Snippet;
	}
	let { viewer, current = null, width = 'wide', children }: Props = $props();
</script>

<div class="page">
	<SiteHeader {viewer} {current} />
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
		.main {
			padding: 32px 16px 64px;
		}
	}
</style>
