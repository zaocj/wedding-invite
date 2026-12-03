<script lang="ts">
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import AuthForm from '$lib/ui/AuthForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>登录 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage username={null} width="narrow">
	<AuthForm mode="login" next={data.next} {form} />
</PaperPage>
