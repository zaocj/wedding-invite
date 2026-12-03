<!--
  相册照片：从手机多选上传（进「我的照片」，传过的秒传）或从「我的照片」里选、拖动或上下箭头排序、删除、填日期/小标题/说明。
  photos 绑定的是编辑页 draft.gallery，改动由编辑页自动保存。
-->
<script lang="ts">
	import { SvelteMap } from 'svelte/reactivity';
	import { mediaUrl } from '$lib/media';
	import type { Photo } from '$lib/templates/types';
	import PhotoPicker from './PhotoPicker.svelte';
	import { runLimited, uploadPhoto, type LibraryPhoto } from './upload';

	interface Props {
		photos: Photo[];
		/** 最多能放几张 */
		max: number;
		/** 当前模板 / 相册设置实际显示前几张 */
		shown: number;
	}
	let { photos = $bindable(), max, shown }: Props = $props();

	/** 正在上传的照片 → 进度 0–1；失败时是错误文字 */
	const uploading = new SvelteMap<Photo, number | string>();
	let input = $state<HTMLInputElement>();
	/** 点了某一行的「上传 / 更换」：那一行；点「添加照片」：null */
	let target: Photo | null = null;
	let notice = $state('');
	let picker = $state<ReturnType<typeof PhotoPicker>>();

	/** 照片库里的一张 → 相册里的一项（带上宽高，瀑布流等样式要用） */
	function setPhoto(p: Photo, lib: LibraryPhoto) {
		p.url = lib.key;
		if (lib.width && lib.height) {
			p.width = lib.width;
			p.height = lib.height;
		} else {
			delete p.width;
			delete p.height;
		}
	}

	function addFromLibrary(list: LibraryPhoto[]) {
		const room = max - photos.length;
		notice = list.length > room ? `最多 ${max} 张，只加了前 ${room} 张` : '';
		photos.push(
			...list.slice(0, room).map((lib) => {
				const p: Photo = { url: '' };
				setPhoto(p, lib);
				return p;
			})
		);
	}

	function choose(p: Photo | null) {
		target = p;
		if (input) {
			input.multiple = p === null;
			input.click();
		}
	}

	async function uploadInto(p: Photo, file: File) {
		uploading.set(p, 0);
		try {
			setPhoto(p, await uploadPhoto(file, (v) => uploading.set(p, v)));
			uploading.delete(p);
		} catch (e) {
			uploading.set(p, e instanceof Error ? e.message : '上传失败');
		}
	}

	async function pick(e: Event & { currentTarget: HTMLInputElement }) {
		const files = [...(e.currentTarget.files ?? [])];
		e.currentTarget.value = '';
		notice = '';
		if (!files.length) return;
		if (target) {
			const p = target;
			target = null;
			await uploadInto(p, files[0]);
			return;
		}
		const room = max - photos.length;
		if (room <= 0) {
			notice = `最多 ${max} 张，先删掉几张再加`;
			return;
		}
		if (files.length > room) notice = `最多 ${max} 张，只加了前 ${room} 张`;
		// 先按选择顺序占好位置，再并发上传（同时 3 张），顺序不会乱
		const start = photos.length;
		photos.push(...files.slice(0, room).map((): Photo => ({ url: '' })));
		const slots = photos.slice(start);
		await runLimited(files.slice(0, room), 3, (f, i) => uploadInto(slots[i], f));
	}

	function move(from: number, to: number) {
		if (to < 0 || to >= photos.length || from === to) return;
		const next = [...photos];
		const [p] = next.splice(from, 1);
		next.splice(to, 0, p);
		photos = next;
	}
	function remove(i: number) {
		uploading.delete(photos[i]);
		photos = photos.filter((_, j) => j !== i);
	}

	// 电脑上可以拖动排序（手机上用上下箭头）
	let dragFrom = $state<number | null>(null);
	let dragOver = $state<number | null>(null);
</script>

<div class="gal">
	<p class="sum">
		已有 {photos.filter((p) => p.url).length} 张照片{#if photos.length > shown}，当前模板只显示前 {shown} 张（「相册展示」里可以改张数或换样式）{/if}
	</p>

	<ol class="list">
		{#each photos as p, i (p)}
			{@const st = uploading.get(p)}
			<li
				class={['item', i >= shown && 'dim', dragOver === i && dragFrom !== i && 'over']}
				ondragover={(e) => {
					if (dragFrom === null) return;
					e.preventDefault();
					dragOver = i;
				}}
				ondrop={(e) => {
					e.preventDefault();
					if (dragFrom !== null) move(dragFrom, i);
					dragFrom = dragOver = null;
				}}
			>
				<span
					class="grip"
					draggable="true"
					role="button"
					tabindex="-1"
					aria-label="拖动排序"
					ondragstart={(e) => {
						dragFrom = i;
						e.dataTransfer?.setData('text/plain', String(i));
					}}
					ondragend={() => (dragFrom = dragOver = null)}>⋮⋮</span
				>
				<button type="button" class="thumb" onclick={() => choose(p)} disabled={typeof st === 'number'} aria-label={p.url ? '更换这张照片' : '上传照片'}>
					{#if p.url}<img src={mediaUrl(p.url, 'avatar')} alt="" loading="lazy" />{:else}<span>+</span>{/if}
					{#if typeof st === 'number'}<i class="bar" style:width="{Math.round(st * 100)}%"></i>{/if}
				</button>
				<div class="fields">
					<div class="two">
						<input bind:value={p.date} maxlength="20" placeholder="日期，如 2019.05.20" aria-label="日期" />
						<input bind:value={p.title} maxlength="20" placeholder="小标题，如 初见" aria-label="小标题" />
					</div>
					<input bind:value={p.caption} maxlength="80" placeholder="一句话说明（可不填）" aria-label="说明" />
					{#if typeof st === 'string'}<small class="err">{st}，点缩略图重试</small>{:else if typeof st === 'number'}<small>上传中 {Math.round(st * 100)}%</small>{:else if !p.url}<small>还没有照片，点缩略图上传</small>{/if}
				</div>
				<div class="ops">
					<button type="button" onclick={() => move(i, i - 1)} disabled={i === 0} aria-label="上移">↑</button>
					<button type="button" onclick={() => move(i, i + 1)} disabled={i === photos.length - 1} aria-label="下移">↓</button>
					<button type="button" onclick={() => remove(i)} aria-label="删除">×</button>
				</div>
			</li>
		{/each}
	</ol>

	<div class="adds">
		<button type="button" class="addp" onclick={() => choose(null)} disabled={photos.length >= max}>+ 从手机添加（可多选）</button>
		<button type="button" class="addp" onclick={() => picker?.show()} disabled={photos.length >= max}>从我的照片选</button>
	</div>
	{#if notice}<p class="notice">{notice}</p>{/if}
	<input bind:this={input} type="file" accept="image/*" hidden onchange={pick} />
</div>
<PhotoPicker bind:this={picker} multiple max={Math.max(1, max - photos.length)} onpick={addFromLibrary} />

<style>
	.sum,
	.notice {
		margin: 4px 0 8px;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.6;
	}
	.notice {
		color: #b5651d;
	}
	.list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 8px;
	}
	.item {
		display: grid;
		grid-template-columns: 16px 64px minmax(0, 1fr) 32px;
		gap: 10px;
		align-items: start;
		padding: 8px;
		border: 1px solid var(--rule);
		border-radius: 10px;
		background: #fff;
	}
	.item.dim {
		opacity: 0.55;
	}
	.item.over {
		border-color: var(--ink);
	}
	.grip {
		align-self: center;
		color: #b8ad9f;
		cursor: grab;
		font-size: 14px;
		letter-spacing: -3px;
		user-select: none;
	}
	.thumb {
		position: relative;
		width: 64px;
		height: 64px;
		padding: 0;
		border: 1px dashed var(--line);
		border-radius: 8px;
		background: #f6f3ee;
		color: var(--muted);
		font-size: 22px;
		overflow: hidden;
		cursor: pointer;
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
		background: var(--accent);
		transition: width 0.2s;
	}
	.fields {
		display: grid;
		gap: 6px;
		min-width: 0;
	}
	.two {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 6px;
	}
	input {
		box-sizing: border-box;
		width: 100%;
		padding: 6px 10px;
		border: 1px solid var(--line);
		border-radius: 6px;
		background: #fff;
		font: inherit;
		font-size: 14px;
		color: inherit;
	}
	input:focus {
		outline: 2px solid #c9b79f;
		outline-offset: 0;
	}
	small {
		color: var(--muted);
		font-size: 12px;
	}
	small.err {
		color: #c0392b;
	}
	.ops {
		display: grid;
		gap: 2px;
	}
	.ops button {
		width: 32px;
		height: 24px;
		padding: 0;
		border: 0;
		border-radius: 6px;
		background: none;
		color: var(--muted);
		font: inherit;
		cursor: pointer;
	}
	.ops button:hover:not(:disabled) {
		background: #f1ece4;
	}
	.ops button:disabled {
		opacity: 0.3;
		cursor: default;
	}
	.adds {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 10px;
	}
	.addp {
		padding: 8px 14px;
		border: 1px dashed var(--line);
		border-radius: 8px;
		background: #fff;
		color: var(--accent);
		font: inherit;
		cursor: pointer;
	}
	.addp:disabled {
		opacity: 0.5;
		cursor: default;
	}
	@media (max-width: 520px) {
		.item {
			grid-template-columns: 56px minmax(0, 1fr) 32px;
		}
		.grip {
			display: none;
		}
		.thumb {
			width: 56px;
			height: 56px;
		}
		.two {
			grid-template-columns: 1fr;
		}
	}
</style>
