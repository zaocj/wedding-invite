<script lang="ts">
	import { enhance } from '$app/forms';
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import InviteMenu from './InviteMenu.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// 底部的小提示（复制成功、删除成功）
	let toast = $state('');
	let toastTimer: ReturnType<typeof setTimeout>;
	function say(msg: string) {
		toast = msg;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = ''), 2000);
	}

	async function copy(path: string) {
		const url = location.origin + path;
		try {
			await navigator.clipboard.writeText(url);
			say('邀请链接已复制');
		} catch {
			prompt('复制下面的链接：', url);
		}
	}

	// ---------- 删除确认 ----------
	type Item = (typeof data.list)[number];
	let dialog = $state<HTMLDialogElement>();
	let target = $state<Item | null>(null);
	let deleting = $state(false);
	let delErr = $state('');
	function askDelete(inv: Item) {
		target = inv;
		delErr = '';
		dialog?.showModal();
	}

	const fmt = (t: number) => {
		const d = new Date(t);
		const p = (n: number) => String(n).padStart(2, '0');
		return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
	};
</script>

<svelte:head>
	<title>我的请帖 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage viewer={data.viewer} current="me">
	<div class="head">
		<div>
			<p class="eyebrow">MY INVITATIONS</p>
			<h1>我的请帖</h1>
		</div>
		<div class="head-acts">
			<a class="btn line" href="/me/photos">我的照片</a>
			<a class="btn solid" href="/#list">＋ 新做一份</a>
		</div>
	</div>

	{#if data.list.length === 0}
		<div class="empty">
			<p>还没有请帖。去模板广场挑一套，点「用这套做请帖」就开始了。</p>
			<a class="btn line" href="/#list">去挑模板</a>
		</div>
	{:else}
		<ul class="grid">
			{#each data.list as inv (inv.id)}
				<li class="card">
					<div class="more">
						<InviteMenu id={inv.id} title={inv.title} publicPath={inv.publicPath} onCopy={copy} onDelete={() => askDelete(inv)} />
					</div>
					<a class="cover" href={inv.previewUrl ?? '#'} target="_blank" rel="noopener" aria-label="预览「{inv.title}」">
						<img src="/plaza/{inv.templateId}.webp" alt="" loading="lazy" />
						<span class={['badge', inv.published && 'pub']}>{inv.published ? '已发布' : '草稿'}</span>
					</a>
					<div class="body">
						<h2>{inv.title}</h2>
						<p class="meta">{inv.templateName}{inv.date ? ` · ${inv.date}` : ''}{inv.venue ? ` · ${inv.venue}` : ''}</p>
						{#if inv.published}
							<p class="views">{inv.views ? `${inv.views.people} 人看过 · 打开 ${inv.views.views} 次` : '还没有人打开过'}</p>
						{/if}
						<p class="time">最后修改 {fmt(inv.updatedAt)}</p>
						{#if inv.previewUrl}
							<div class="acts">
								<a class="btn line sm" href={inv.previewUrl} target="_blank" rel="noopener">预览</a>
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</PaperPage>

<dialog bind:this={dialog} aria-labelledby="del-title" onclose={() => (target = null)}>
	{#if target}
		<form
			class="dlg"
			method="POST"
			action="?/delete"
			use:enhance={() => {
				deleting = true;
				delErr = '';
				return async ({ result, update }) => {
					deleting = false;
					if (result.type === 'success') {
						dialog?.close();
						say('已删除');
						await update();
					} else {
						delErr = result.type === 'failure' ? String(result.data?.message ?? '删除失败') : '删除失败，请刷新后再试';
					}
				};
			}}
		>
			<input type="hidden" name="id" value={target.id} />
			<h3 id="del-title">删除「{target.title}」？</h3>
			<p>删除后无法恢复，{target.published ? '已经发出去的邀请链接会打不开，' : ''}收到的回执也会一起删掉。用过的照片还留在「我的照片」里。</p>
			{#if delErr}<p class="err" role="alert">{delErr}</p>{/if}
			<div class="dlg-acts">
				<button type="button" class="btn line sm" onclick={() => dialog?.close()}>取消</button>
				<button type="submit" class="btn danger sm" disabled={deleting}>{deleting ? '删除中…' : '删除'}</button>
			</div>
		</form>
	{/if}
</dialog>

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 36px;
	}
	.head-acts {
		display: flex;
		gap: 8px;
	}
	.eyebrow {
		margin: 0 0 8px;
		color: var(--muted);
		font-size: 12px;
		letter-spacing: 0.2em;
	}
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-size: 36px;
		letter-spacing: 0.04em;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 42px;
		padding: 0 22px;
		border: 1px solid var(--ink);
		border-radius: 999px;
		font-size: 15px;
		text-decoration: none;
		white-space: nowrap;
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
	.empty {
		padding: 64px 24px;
		border: 1px dashed var(--line);
		border-radius: 18px;
		text-align: center;
		color: var(--body);
	}
	.empty p {
		margin: 0 0 20px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
		gap: 24px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.card {
		position: relative;
		display: flex;
		gap: 18px;
		padding: 18px;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 18px;
	}
	.cover {
		position: relative;
		flex: none;
		width: 108px;
		aspect-ratio: 9 / 16;
		overflow: hidden;
		border-radius: 12px;
		background: #f1ece4;
	}
	.cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.badge {
		position: absolute;
		left: 6px;
		top: 6px;
		padding: 2px 8px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.92);
		color: var(--muted);
		font-size: 11px;
	}
	.badge.pub {
		background: var(--accent);
		color: #fff;
	}
	.body {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	h2 {
		margin: 2px 0 6px;
		font-family: var(--serif);
		font-size: 20px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.meta {
		margin: 0;
		color: var(--body);
		font-size: 13px;
		line-height: 1.6;
	}
	.views {
		margin: 8px 0 0;
		color: var(--accent, #a33a2c);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	.time {
		margin: 4px 0 0;
		color: #9a8f84;
		font-size: 12px;
	}
	.acts {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: auto;
		padding-top: 14px;
	}
	.more {
		position: absolute;
		top: 10px;
		right: 10px;
	}
	h2 {
		padding-right: 30px;
	}
	button.btn {
		font: inherit;
		font-size: 13px;
		cursor: pointer;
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
	dialog {
		width: min(400px, calc(100vw - 32px));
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
		padding: 0;
		font-size: 18px;
		overflow-wrap: anywhere;
	}
	.dlg p {
		margin: 0;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
	}
	.dlg .err {
		color: #c0392b;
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
		h1 {
			font-size: 28px;
		}
		.grid {
			grid-template-columns: 1fr;
		}
		.cover {
			width: 88px;
		}
	}
</style>
