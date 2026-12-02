<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import ShareHead from '$lib/ShareHead.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const inv = $derived(data.invitation);
	const def = $derived(getTemplate(inv.templateId));
	const Template = $derived(def?.component);
</script>

<ShareHead data={inv.data} slug={inv.slug ?? ""} themeColor={def?.themeColor} />

{#if Template}
	<Template data={inv.data} invitationId={inv.id} />
{:else}
	<p style="padding:40px;text-align:center">模板「{inv.templateId}」不存在</p>
{/if}
