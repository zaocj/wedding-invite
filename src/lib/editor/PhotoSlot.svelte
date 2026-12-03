<!--
  单张照片（封面、结尾照、头像）：从手机上传（进「我的照片」，传过的秒传）或从「我的照片」里选 → onchange(对象键)。
-->
<script lang="ts">
	import { mediaUrl } from '$lib/media';
	import PhotoPicker from './PhotoPicker.svelte';
	import { uploadPhoto } from './upload';

	interface Props {
		label: string;
		hint?: string;
		/** 当前的 COS 对象键，'' = 没有 */
		value: string | undefined;
		/** 圆形缩略图（头像） */
		round?: boolean;
		onchange: (key: string) => void;
	}
	let { label, hint, value, round = false, onchange }: Props = $props();

	let busy = $state(false);
	let progress = $state(0);
	let err = $state('');
	let input = $state<HTMLInputElement>();
	let picker = $state<ReturnType<typeof PhotoPicker>>();

	const thumb = $derived(mediaUrl(value, 'avatar'));

	async function pick(e: Event & { currentTarget: HTMLInputElement }) {
		const file = e.currentTarget.files?.[0];
		e.currentTarget.value = '';
		if (!file) return;
		busy = true;
		progress = 0;
		err = '';
		try {
			onchange((await uploadPhoto(file, (p) => (progress = p))).key);
		} catch (e) {
			err = e instanceof Error ? e.message : '上传失败';
		} finally {
			busy = false;
		}
	}
</script>

<div class="slot">
	<button type="button" class={['thumb', round && 'round']} onclick={() => input?.click()} disabled={busy} aria-label="{value ? '更换' : '上传'}{label}">
		{#if thumb}<img src={thumb} alt="" />{:else}<span>+</span>{/if}
		{#if busy}<i class="bar" style:width="{Math.round(progress * 100)}%"></i>{/if}
	</button>
	<div class="meta">
		<strong>{label}</strong>
		{#if hint}<small>{hint}</small>{/if}
		<div class="acts">
			<button type="button" class="link" onclick={() => input?.click()} disabled={busy}>{busy ? `上传中 ${Math.round(progress * 100)}%` : value ? '更换' : '上传照片'}</button>
			{#if !busy}<button type="button" class="link" onclick={() => picker?.show()}>从我的照片选</button>{/if}
			{#if value && !busy}<button type="button" class="link muted" onclick={() => onchange('')}>移除</button>{/if}
		</div>
		{#if err}<small class="err">{err}</small>{/if}
	</div>
	<input bind:this={input} type="file" accept="image/*" hidden onchange={pick} />
</div>
<PhotoPicker bind:this={picker} onpick={([p]) => onchange(p.key)} />

<style>
	.slot {
		display: flex;
		gap: 12px;
		align-items: center;
	}
	.thumb {
		position: relative;
		flex: none;
		width: 64px;
		height: 64px;
		border: 1px dashed var(--line, #d8d2c8);
		border-radius: 8px;
		background: var(--soft, #f6f3ee);
		overflow: hidden;
		cursor: pointer;
		padding: 0;
		color: var(--muted, #8a8277);
		font-size: 22px;
	}
	.thumb.round {
		border-radius: 50%;
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.bar {
		position: absolute;
		left: 0;
		bottom: 0;
		height: 3px;
		background: var(--accent, #b0413e);
		transition: width 0.2s;
	}
	.meta {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	.meta strong {
		font-size: 14px;
		font-weight: 500;
	}
	.meta small {
		color: var(--muted, #8a8277);
		font-size: 12px;
	}
	.meta small.err {
		color: #c0392b;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
	}
	.link {
		border: 0;
		background: none;
		padding: 0;
		color: var(--accent, #b0413e);
		font: inherit;
		font-size: 13px;
		cursor: pointer;
	}
	.link.muted {
		color: var(--muted, #8a8277);
	}
	.link:disabled {
		cursor: default;
		opacity: 0.7;
	}
</style>
