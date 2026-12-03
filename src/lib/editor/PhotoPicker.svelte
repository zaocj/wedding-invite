<!--
  「从我的照片里选」弹窗：列出这个账号照片库里的照片（新的在前），也能在这里上传新照片。
  单选（封面、头像）：点一张就选中并关闭；多选（相册）：可以选多张，按点选顺序返回，最多 max 张。
  用法：<PhotoPicker bind:this={picker} multiple max={n} onpick={(list) => …} />，然后 picker.show()
-->
<script lang="ts">
	import { mediaUrl } from '$lib/media';
	import { listLibrary, runLimited, uploadPhoto, type LibraryPhoto } from './upload';

	interface Props {
		multiple?: boolean;
		/** 多选时最多选几张 */
		max?: number;
		onpick: (photos: LibraryPhoto[]) => void;
	}
	let { multiple = false, max = 1, onpick }: Props = $props();

	let dialog = $state<HTMLDialogElement>();
	let input = $state<HTMLInputElement>();
	let photos = $state<LibraryPhoto[]>([]);
	let loading = $state(false);
	let err = $state('');
	/** 选中的照片 id，按点选顺序 */
	let picked = $state<number[]>([]);
	/** 正在上传的（显示在最前面）：进度 0–1 或错误文字 */
	let pending = $state<{ id: string; progress: number; err?: string }[]>([]);

	const limit = $derived(multiple ? max : 1);

	export async function show() {
		picked = [];
		err = '';
		dialog?.showModal();
		loading = true;
		try {
			photos = await listLibrary();
		} catch (e) {
			err = e instanceof Error ? e.message : '读取照片失败';
		} finally {
			loading = false;
		}
	}

	function done(list: LibraryPhoto[]) {
		dialog?.close();
		if (list.length) onpick(list);
	}

	function toggle(p: LibraryPhoto) {
		if (!multiple) return done([p]);
		if (picked.includes(p.id)) picked = picked.filter((id) => id !== p.id);
		else if (picked.length < limit) picked = [...picked, p.id];
	}

	async function pick(e: Event & { currentTarget: HTMLInputElement }) {
		const files = [...(e.currentTarget.files ?? [])];
		e.currentTarget.value = '';
		if (!files.length) return;
		const jobs = files.map((f) => ({ f, id: crypto.randomUUID() }));
		pending = [...jobs.map((j) => ({ id: j.id, progress: 0 })), ...pending];
		const set = (id: string, v: { progress: number; err?: string }) => (pending = pending.map((x) => (x.id === id ? { ...x, ...v } : x)));
		await runLimited(jobs, 3, async ({ f, id }) => {
			try {
				const p = await uploadPhoto(f, (v) => set(id, { progress: v }));
				pending = pending.filter((x) => x.id !== id);
				// 秒传回来的是库里已有的那张：挪到最前面，不重复显示
				photos = [p, ...photos.filter((x) => x.id !== p.id)];
				if (!multiple && files.length === 1) return done([p]);
				if (multiple && !picked.includes(p.id) && picked.length < limit) picked = [...picked, p.id];
			} catch (e) {
				set(id, { progress: 0, err: e instanceof Error ? e.message : '上传失败' });
			}
		});
	}

	const chosen = $derived(picked.map((id) => photos.find((p) => p.id === id)).filter((p): p is LibraryPhoto => !!p));
</script>

<dialog bind:this={dialog} aria-labelledby="pp-title" onclose={() => (pending = pending.filter((x) => !x.err))}>
	<div class="dlg">
		<header>
			<h3 id="pp-title">从我的照片里选</h3>
			<button type="button" class="x" onclick={() => dialog?.close()} aria-label="关闭">×</button>
		</header>
		<p class="tip">
			上传过的照片都在这里，做别的请帖也能直接用。{#if multiple}可以选多张，按点选的顺序加入（最多 {limit} 张）。{/if}
		</p>

		<div class="body">
			{#if loading}
				<p class="empty">正在读取…</p>
			{:else if err}
				<p class="empty err">{err}</p>
			{:else if !photos.length && !pending.length}
				<p class="empty">还没有照片。点下面「上传新照片」，传过一次以后做别的请帖就不用再传了。</p>
			{:else}
				<ul class="grid">
					{#each pending as u (u.id)}
						<li class="cell up">
							{#if u.err}<small class="err">{u.err}</small>{:else}<small>上传中 {Math.round(u.progress * 100)}%</small><i class="bar" style:width="{Math.round(u.progress * 100)}%"></i>{/if}
						</li>
					{/each}
					{#each photos as p (p.id)}
						{@const n = picked.indexOf(p.id)}
						<li class="cell">
							<button type="button" class={['ph', n >= 0 && 'on']} onclick={() => toggle(p)} aria-pressed={multiple ? n >= 0 : undefined} aria-label="选这张照片">
								<img src={mediaUrl(p.key, 'avatar')} alt="" loading="lazy" />
								{#if n >= 0}<span class="badge">{n + 1}</span>{/if}
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		<footer>
			<button type="button" class="btn ghost" onclick={() => input?.click()}>＋ 上传新照片</button>
			{#if multiple}
				<span class="grow"></span>
				<button type="button" class="btn ghost" onclick={() => dialog?.close()}>取消</button>
				<button type="button" class="btn solid" disabled={!chosen.length} onclick={() => done(chosen)}>
					{chosen.length ? `加入 ${chosen.length} 张` : '选好了'}
				</button>
			{/if}
		</footer>
	</div>
	<input bind:this={input} type="file" accept="image/*" multiple={multiple} hidden onchange={pick} />
</dialog>

<style>
	dialog {
		width: min(720px, calc(100vw - 24px));
		max-height: min(86vh, 760px);
		padding: 0;
		border: 0;
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
		color: var(--ink, #1f1b17);
		background: #fff;
	}
	dialog::backdrop {
		background: rgba(20, 16, 12, 0.45);
	}
	.dlg {
		display: flex;
		flex-direction: column;
		max-height: min(86vh, 760px);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 18px 20px 0;
	}
	h3 {
		margin: 0;
		font-size: 17px;
	}
	.x {
		width: 32px;
		height: 32px;
		border: 0;
		border-radius: 8px;
		background: none;
		color: var(--muted, #8a8277);
		font-size: 22px;
		line-height: 1;
		cursor: pointer;
	}
	.x:hover {
		background: #f3efe9;
	}
	.tip {
		margin: 6px 20px 12px;
		color: var(--muted, #8a8277);
		font-size: 13px;
		line-height: 1.6;
	}
	.body {
		flex: 1;
		min-height: 160px;
		overflow-y: auto;
		padding: 0 20px 16px;
	}
	.empty {
		margin: 40px 0;
		text-align: center;
		color: var(--muted, #8a8277);
		font-size: 14px;
		line-height: 1.7;
	}
	.err {
		color: #c0392b;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
		gap: 8px;
	}
	.cell {
		position: relative;
		aspect-ratio: 1;
		border-radius: 8px;
		overflow: hidden;
		background: #f6f3ee;
	}
	.cell.up {
		display: grid;
		place-items: center;
		padding: 8px;
		border: 1px dashed var(--line, #d8d2c8);
		text-align: center;
		font-size: 12px;
		color: var(--muted, #8a8277);
	}
	.bar {
		position: absolute;
		left: 0;
		bottom: 0;
		height: 3px;
		background: var(--accent, #b0413e);
		transition: width 0.2s;
	}
	.ph {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.ph img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.ph::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 8px;
		box-shadow: inset 0 0 0 0 var(--ink, #1f1b17);
		transition: box-shadow 0.12s;
	}
	.ph:hover::after {
		box-shadow: inset 0 0 0 2px rgba(31, 27, 23, 0.35);
	}
	.ph.on::after {
		box-shadow: inset 0 0 0 3px var(--ink, #1f1b17);
	}
	.badge {
		position: absolute;
		top: 6px;
		right: 6px;
		min-width: 22px;
		height: 22px;
		padding: 0 6px;
		border-radius: 11px;
		background: var(--ink, #1f1b17);
		color: #fff;
		font-size: 12px;
		line-height: 22px;
		text-align: center;
	}
	footer {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 20px;
		border-top: 1px solid var(--rule, #e6dfd4);
	}
	.grow {
		flex: 1;
	}
	.btn {
		height: 38px;
		padding: 0 16px;
		border-radius: 19px;
		font: inherit;
		font-size: 14px;
		cursor: pointer;
	}
	.btn.ghost {
		border: 1px solid var(--line, #d8d2c8);
		background: #fff;
		color: var(--ink, #1f1b17);
	}
	.btn.solid {
		border: 1px solid var(--ink, #1f1b17);
		background: var(--ink, #1f1b17);
		color: #fff;
	}
	.btn:disabled {
		opacity: 0.45;
		cursor: default;
	}
	@media (max-width: 560px) {
		.grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
</style>
