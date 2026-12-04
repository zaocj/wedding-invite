<!--
  请帖底部的网站署名（推广用）：「请帖由 M · 喜帖 制作 · 我也做一份 →」，点了去模板广场 `/`。
  默认显示；请帖 JSON 写 "credit": false 关掉（只能改 JSON / 数据库，编辑器里没有开关，applyEdits 也不接受这个字段）。
  颜色、字体跟随所在页脚（color: inherit），各模板放在备案号上面。编辑器预览里不能点，免得把预览框跳走。
-->
<script lang="ts">
	interface Props {
		/** data.credit（normalize 后默认 true） */
		show: boolean | undefined;
		preview?: boolean;
	}
	let { show, preview = false }: Props = $props();
</script>

{#if show !== false}
	<p class={['credit', preview && 'off']}>
		<a href="/" tabindex={preview ? -1 : undefined}>请帖由 <b>M · 喜帖</b> 制作 · 我也做一份 →</a>
	</p>
{/if}

<style>
	.credit {
		position: relative;
		z-index: 1;
		margin: 20px auto 0;
		padding: 0 16px;
		text-align: center;
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		font-size: 12px;
		font-weight: 400;
		font-style: normal;
		line-height: 1.6;
		letter-spacing: 0.08em;
		text-transform: none;
		opacity: 0.72;
	}
	.credit a {
		color: inherit;
		text-decoration: none;
		border-bottom: 1px solid currentColor;
		border-bottom-color: color-mix(in srgb, currentColor 35%, transparent);
		padding-bottom: 1px;
	}
	.credit a:hover {
		border-bottom-color: currentColor;
	}
	.credit b {
		font-weight: 600;
	}
	.off a {
		pointer-events: none;
	}
</style>
