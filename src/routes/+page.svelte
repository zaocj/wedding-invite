<script lang="ts">
	import { templates } from '$lib/templates/registry';
	import { ICP_URL, icpNumber } from '$lib/site';

	const icp = icpNumber();
</script>

<svelte:head><title>婚礼请帖</title></svelte:head>

<!-- 首页先放个占位，列出模板和测试请帖，方便本地验证 -->
<main>
	<h1>婚礼请帖</h1>
	<p>本地测试请帖（运行 <code>npm run db:seed</code> 后可打开）：</p>
	<ul>
		{#each templates as t (t.id)}
			<li><a href="/demo-{t.id}">/demo-{t.id}</a> · {t.name} — {t.description}</li>
		{/each}
	</ul>
	{#if icp}
		<footer><a href={ICP_URL} target="_blank" rel="noopener noreferrer">{icp}</a></footer>
	{/if}
</main>

<style>
	main { max-width: 640px; margin: 40px auto; padding: 0 16px; font: 16px/1.8 system-ui, sans-serif; }
	footer { margin-top: 48px; padding-top: 16px; border-top: 1px solid #eee; font-size: 12px; color: #888; }
	footer a { color: inherit; text-decoration: none; }
</style>
