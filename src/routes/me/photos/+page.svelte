<script lang="ts">
	import { mediaUrl } from '$lib/media';
	import { runLimited, uploadPhoto } from '$lib/editor/upload';
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Item = (typeof data.photos)[number];
	// 页面上增删后的列表（上传、删除不重新加载整页）；data 变了会重新取
	let photos = $derived<Item[]>(data.photos);

	let toast = $state('');
	let toastTimer: ReturnType<typeof setTimeout>;
	function say(msg: string) {
		toast = msg;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = ''), 2200);
	}

	// ---------- 上传 ----------
	let input = $state<HTMLInputElement>();
	let pending = $state<{ id: string; progress: number; err?: string }[]>([]);
	async function pick(e: Event & { currentTarget: HTMLInputElement }) {
		const files = [...(e.currentTarget.files ?? [])];
		e.currentTarget.value = '';
		if (!files.length) return;
		const jobs = files.map((f) => ({ f, id: crypto.randomUUID() }));
		pending = [...jobs.map((j) => ({ id: j.id, progress: 0 })), ...pending];
		const set = (id: string, v: { progress: number; err?: string }) => (pending = pending.map((x) => (x.id === id ? { ...x, ...v } : x)));
		let same = 0;
		await runLimited(jobs, 3, async ({ f, id }) => {
			try {
				const p = await uploadPhoto(f, (v) => set(id, { progress: v }));
				pending = pending.filter((x) => x.id !== id);
				const old = photos.find((x) => x.id === p.id);
				if (old) same++;
				photos = [{ ...p, usedBy: old?.usedBy ?? [] }, ...photos.filter((x) => x.id !== p.id)];
			} catch (e) {
				set(id, { progress: 0, err: e instanceof Error ? e.message : '上传失败' });
			}
		});
		if (same) say(`有 ${same} 张以前传过，直接用了原来的`);
	}

	// ---------- 删除 ----------
	let dialog = $state<HTMLDialogElement>();
	let target = $state<Item | null>(null);
	let deleting = $state(false);
	let delErr = $state('');
	function askDelete(p: Item) {
		target = p;
		delErr = '';
		dialog?.showModal();
	}
	async function confirmDelete() {
		if (!target) return;
		deleting = true;
		delErr = '';
		try {
			const r = await fetch(`/api/photos/${target.id}${target.used ? '?force=1' : ''}`, { method: 'DELETE' });
			if (!r.ok) throw new Error((await r.json().catch(() => null))?.message || `删除失败（${r.status}）`);
			const id = target.id;
			photos = photos.filter((p) => p.id !== id);
			dialog?.close();
			say('已删除');
		} catch (e) {
			delErr = e instanceof Error ? e.message : '删除失败';
		} finally {
			deleting = false;
		}
	}
</script>

<svelte:head>
	<title>我的照片 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage viewer={data.viewer} current="me">
	<div class="head">
		<div>
			<p class="eyebrow"><a href="/me">我的请帖</a> · MY PHOTOS</p>
			<h1>我的照片</h1>
			<p class="lead">上传过的照片都在这里，做别的请帖时可以直接选，同一张照片不会重复上传。删掉请帖，照片也还留着。</p>
		</div>
		<button type="button" class="btn solid" onclick={() => input?.click()}>＋ 上传照片</button>
	</div>

	{#if !photos.length && !pending.length}
		<div class="empty">
			<p>还没有照片。在编辑请帖时上传的照片，或者在这里上传的，都会放在这里。</p>
			<button type="button" class="btn line" onclick={() => input?.click()}>上传照片</button>
		</div>
	{:else}
		<p class="count">共 {photos.length} 张</p>
		<ul class="grid">
			{#each pending as u (u.id)}
				<li class="tile up">
					{#if u.err}<small class="err">{u.err}</small>{:else}<small>上传中 {Math.round(u.progress * 100)}%</small><i class="bar" style:width="{Math.round(u.progress * 100)}%"></i>{/if}
				</li>
			{/each}
			{#each photos as p (p.id)}
				<li class="tile">
					<a class="img" href={mediaUrl(p.key)} target="_blank" rel="noopener" aria-label="查看原图">
						<img src={mediaUrl(p.key, 'avatar')} alt="" loading="lazy" />
					</a>
					<span class={['use', p.used && 'on']} title={p.usedBy.join('、')}>{p.used ? `${p.used} 张请帖在用` : '未使用'}</span>
					<button type="button" class="del" onclick={() => askDelete(p)} aria-label="删除这张照片">×</button>
				</li>
			{/each}
		</ul>
	{/if}
	<input bind:this={input} type="file" accept="image/*" multiple hidden onchange={pick} />
</PaperPage>

<dialog bind:this={dialog} aria-labelledby="del-title" onclose={() => (target = null)}>
	{#if target}
		<div class="dlg">
			<h3 id="del-title">删除这张照片？</h3>
			{#if target.used}
				<p>
					这张照片还在 <strong>{target.usedBy.join('、')}</strong> 里用着。删除后只是从「我的照片」里去掉，这些请帖里照常显示；以后要换照片，在编辑请帖时换掉就好。
				</p>
			{:else}
				<p>没有请帖在用这张照片，删除后无法恢复。</p>
			{/if}
			{#if delErr}<p class="err" role="alert">{delErr}</p>{/if}
			<div class="dlg-acts">
				<button type="button" class="btn line sm" onclick={() => dialog?.close()}>取消</button>
				<button type="button" class="btn danger sm" disabled={deleting} onclick={confirmDelete}>{deleting ? '删除中…' : '删除'}</button>
			</div>
		</div>
	{/if}
</dialog>

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 28px;
	}
	.eyebrow {
		margin: 0 0 8px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.2em;
	}
	.eyebrow a {
		color: inherit;
		text-decoration: none;
		letter-spacing: 0.1em;
	}
	.eyebrow a:hover {
		color: var(--ink);
	}
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-size: 36px;
		letter-spacing: 0.04em;
	}
	.lead {
		margin: 10px 0 0;
		max-width: 520px;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 42px;
		padding: 0 22px;
		border: 1px solid var(--ink);
		border-radius: 999px;
		font: inherit;
		font-size: 15px;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	.btn.solid {
		background: var(--ink);
		color: #fff;
	}
	.btn.line {
		background: #fff;
		color: var(--ink);
	}
	.btn.sm {
		height: 34px;
		padding: 0 14px;
		font-size: 13px;
	}
	.btn.danger {
		border-color: #c0392b;
		background: #c0392b;
		color: #fff;
	}
	.btn:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.empty {
		display: grid;
		justify-items: center;
		gap: 16px;
		padding: 64px 24px;
		border: 1px dashed var(--line);
		border-radius: 16px;
		text-align: center;
		color: var(--body);
		font-size: 14px;
	}
	.empty p {
		margin: 0;
	}
	.count {
		margin: 0 0 12px;
		color: var(--muted);
		font-size: 13px;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
		gap: 12px;
	}
	.tile {
		position: relative;
		aspect-ratio: 1;
		border-radius: 10px;
		overflow: hidden;
		background: #f1ece4;
	}
	.tile.up {
		display: grid;
		place-items: center;
		padding: 8px;
		border: 1px dashed var(--line);
		background: #fff;
		color: var(--muted);
		font-size: 12px;
		text-align: center;
	}
	.err {
		color: #c0392b;
	}
	.bar {
		position: absolute;
		left: 0;
		bottom: 0;
		height: 3px;
		background: var(--ink);
		transition: width 0.2s;
	}
	.img,
	.img img {
		display: block;
		width: 100%;
		height: 100%;
	}
	.img img {
		object-fit: cover;
	}
	.use {
		position: absolute;
		left: 8px;
		bottom: 8px;
		padding: 2px 8px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.88);
		color: var(--muted);
		font-size: 12px;
		pointer-events: auto;
	}
	.use.on {
		color: var(--ink);
	}
	.del {
		position: absolute;
		top: 8px;
		right: 8px;
		width: 28px;
		height: 28px;
		border: 0;
		border-radius: 50%;
		background: rgba(31, 27, 23, 0.6);
		color: #fff;
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.tile:hover .del,
	.del:focus-visible {
		opacity: 1;
	}
	@media (hover: none) {
		.del {
			opacity: 1;
		}
	}
	dialog {
		width: min(420px, calc(100vw - 32px));
		padding: 0;
		border: 0;
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
		color: var(--ink);
	}
	dialog::backdrop {
		background: rgba(20, 16, 12, 0.45);
	}
	.dlg {
		display: grid;
		gap: 12px;
		padding: 24px;
	}
	.dlg h3 {
		margin: 0;
		font-size: 18px;
	}
	.dlg p {
		margin: 0;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
	}
	.dlg-acts {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 8px;
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: 32px;
		z-index: 60;
		transform: translateX(-50%);
		padding: 10px 18px;
		border-radius: 999px;
		background: rgba(31, 27, 23, 0.9);
		color: #fff;
		font-size: 14px;
	}
	@media (max-width: 640px) {
		.head {
			flex-direction: column;
			align-items: flex-start;
		}
		h1 {
			font-size: 28px;
		}
		.grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 6px;
		}
		.use {
			left: 4px;
			bottom: 4px;
			padding: 1px 6px;
			font-size: 11px;
		}
	}
</style>
