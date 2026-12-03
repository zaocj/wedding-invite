<script lang="ts">
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>新做一份请帖 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage username={data.username} width="narrow">
	<div class="card">
		<img src="/plaza/{data.template.id}.webp" alt="" />
		<h1>用「{data.template.name}」做一份请帖</h1>
		{#if data.template.description}<p>{data.template.description}</p>{/if}
		<form method="POST">
			<input type="hidden" name="templateId" value={data.template.id} />
			<button type="submit">开始制作</button>
		</form>
		<a href="/#list">换一套模板</a>
	</div>
</PaperPage>

<style>
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
		padding: 36px 32px;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 18px;
		text-align: center;
	}
	img {
		width: 150px;
		aspect-ratio: 9 / 16;
		object-fit: cover;
		border-radius: 14px;
		background: #f1ece4;
	}
	h1 {
		margin: 8px 0 0;
		font-family: var(--serif);
		font-size: 22px;
	}
	p {
		margin: 0;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
	}
	form {
		width: 100%;
		margin-top: 8px;
	}
	button {
		width: 100%;
		height: 46px;
		border: 0;
		border-radius: 999px;
		background: var(--ink);
		color: #fff;
		font: inherit;
		font-size: 16px;
		cursor: pointer;
	}
	a {
		color: var(--muted);
		font-size: 14px;
	}
</style>
