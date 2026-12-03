<script lang="ts">
	import { getTemplate } from '$lib/templates/registry';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const def = $derived(getTemplate(data.templateId));
	const Template = $derived(def?.component);
</script>

<svelte:head>
	<title>{data.name} · 模板预览</title>
	<meta name="description" content="{def?.description ?? ''}" />
	{#if def?.themeColor}<meta name="theme-color" content={def.themeColor} />{/if}
</svelte:head>

<!-- 不传 invitationId：回执表单会走演示模式（invite.js 不提交，直接显示成功） -->
{#if Template}
	<Template data={data.data} />
{/if}
