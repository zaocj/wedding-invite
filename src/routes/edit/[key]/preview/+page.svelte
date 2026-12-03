<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const def = $derived(getTemplate(data.templateId));
	const Template = $derived(def?.component);
</script>

<svelte:head>
	<title>完整预览 · {def?.name ?? ''}</title>
	<meta name="robots" content="noindex, nofollow" />
	{#if def?.themeColor}<meta name="theme-color" content={def.themeColor} />{/if}
</svelte:head>

{#if Template}
	<Template data={data.draft} />
{/if}
