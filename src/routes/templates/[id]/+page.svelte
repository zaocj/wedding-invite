<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import statsJs from '$lib/scripts/stats.js?url&no-inline';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const def = $derived(getTemplate(data.templateId));
	const Template = $derived(def?.component);
</script>

<svelte:head>
	<title>{data.name} · 模板预览</title>
	<meta name="description" content="{def?.description ?? ''}" />
	{#if def?.themeColor}<meta name="theme-color" content={def.themeColor} />{/if}
	<!-- 访问统计：模板预览、点「用这套做请帖」（见 src/lib/scripts/stats.js） -->
	<script src={statsJs} data-page="tpl" data-tpl={data.templateId} defer></script>
</svelte:head>

<!-- 不传 invitationId：回执表单会走演示模式（invite.js 不提交，直接显示成功） -->
{#if Template}
	<Template data={data.data} />
{/if}

<!--
  底部按钮栏：回模板广场 /「用这套做请帖」（和广场卡片一样 POST /edit/new，没登录会先去登录）。
  本页 csr = false，纯表单不依赖 JS。z-index 45：低于各模板的开屏遮罩（50–102），开屏时被盖住，打开请帖后才露出来。
  中式红两个模板的音乐按钮在右下角（z-index 40），这里把它抬到按钮栏上面。
  页面底部垫一块同样高的空白，免得挡住请帖的页脚。
-->
<div class="pv-spacer" aria-hidden="true"></div>
<div class="pv-bar">
	<div class="pv-in">
		<a class="pv-btn line" href="/">← 模板广场</a>
		<form class="pv-use" method="POST" action="/edit/new">
			<input type="hidden" name="templateId" value={data.templateId} />
			<button class="pv-btn solid" type="submit">用这套做请帖</button>
		</form>
	</div>
</div>

<style>
	.pv-spacer {
		height: calc(72px + env(safe-area-inset-bottom, 0px));
	}
	.pv-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 45;
		padding: 12px 16px calc(12px + env(safe-area-inset-bottom, 0px));
		background: rgba(250, 248, 244, 0.96);
		border-top: 1px solid #e6dfd4;
		box-shadow: 0 -8px 24px rgba(31, 27, 23, 0.08);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		letter-spacing: normal;
	}
	.pv-in {
		display: flex;
		align-items: center;
		gap: 10px;
		max-width: 480px;
		margin: 0 auto;
	}
	.pv-use {
		flex: 1;
		display: flex;
		margin: 0;
	}
	.pv-btn {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 44px;
		padding: 0 16px;
		border: 1px solid #1f1b17;
		border-radius: 22px;
		font: inherit;
		font-size: 15px;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	.pv-btn.line {
		flex: none;
		background: #fff;
		color: #1f1b17;
	}
	.pv-btn.solid {
		width: 100%;
		background: #1f1b17;
		color: #fff;
	}
	.pv-btn.solid:hover {
		background: #000;
	}
	/* 右下角的音乐按钮（中式红）抬到按钮栏上面；顶部定位的音乐按钮有 top 和固定高度，这条 bottom 不起作用 */
	:global(.mb) {
		bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;
	}
</style>
