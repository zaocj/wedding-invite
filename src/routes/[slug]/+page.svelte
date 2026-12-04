<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import ShareHead from '$lib/ShareHead.svelte';
	import statsJs from '$lib/scripts/stats.js?url&no-inline';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const inv = $derived(data.invitation);
	const def = $derived(getTemplate(inv.templateId));
	const Template = $derived(def?.component);
</script>

<ShareHead data={inv.data} slug={inv.slug ?? ""} themeColor={def?.themeColor} />

<!-- 访问统计：打开次数、点署名（见 src/lib/scripts/stats.js） -->
<svelte:head>
	<script src={statsJs} data-page="invite" data-inv={inv.id} defer></script>
</svelte:head>

{#if Template}
	<Template data={inv.data} invitationId={inv.id} />
{:else}
	<p style="padding:40px;text-align:center">模板「{inv.templateId}」不存在</p>
{/if}
