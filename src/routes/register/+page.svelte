<script lang="ts">
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import ContactQr from '$lib/ui/ContactQr.svelte';
</script>

<svelte:head>
	<title>注册 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage viewer={null} width="narrow">
	<div class="card">
		<ContactQr heading="h1" />
		<p class="switch">已经有账号了？<a href="/login">去登录</a></p>
	</div>
</PaperPage>

<style>
	.card {
		padding: 40px 36px 32px;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 18px;
	}
	.switch {
		margin: 24px 0 0;
		text-align: center;
		color: var(--muted);
		font-size: 14px;
	}
	.switch a {
		color: var(--accent);
	}
	@media (max-width: 640px) {
		.card {
			padding: 28px 20px 24px;
		}
	}
</style>
