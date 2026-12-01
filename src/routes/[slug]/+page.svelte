<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const inv = $derived(data.invitation);
	const Template = $derived(getTemplate(inv.templateId)?.component);
</script>

{#if Template}
	<Template data={inv.data} invitationId={inv.id} />
{:else}
	<p style="padding:40px;text-align:center">模板「{inv.templateId}」不存在</p>
{/if}
