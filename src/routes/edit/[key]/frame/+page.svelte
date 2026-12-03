<script lang="ts">
	import { onMount } from 'svelte';
	import { getTemplate } from '$lib/templates/registry';
	import type { InvitationData } from '$lib/templates/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** 编辑页推过来的最新内容；没推之前用服务端加载的 */
	let pushed = $state<{ templateId: string; draft: InvitationData } | null>(null);
	const current = $derived(pushed ?? { templateId: data.templateId, draft: data.draft });
	const Template = $derived(getTemplate(current.templateId)?.component);

	onMount(() => {
		function onMessage(e: MessageEvent) {
			if (e.origin !== location.origin || e.source !== window.parent) return;
			const m = e.data;
			if (m?.type === 'draft' && typeof m.templateId === 'string' && m.draft) {
				pushed = { templateId: m.templateId, draft: m.draft };
			}
		}
		addEventListener('message', onMessage);
		// 告诉编辑页可以推内容了（编辑页可能比 iframe 先改过内容）
		window.parent.postMessage({ type: 'frame-ready' }, location.origin);
		return () => removeEventListener('message', onMessage);
	});
</script>

<svelte:head>
	<title>预览</title>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

{#if Template}
	<Template data={current.draft} preview />
{/if}
