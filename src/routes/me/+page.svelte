<script lang="ts">
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let copied = $state<string | null>(null);
	async function copy(path: string) {
		const url = location.origin + path;
		try {
			await navigator.clipboard.writeText(url);
			copied = path;
			setTimeout(() => (copied = copied === path ? null : copied), 1600);
		} catch {
			prompt('复制下面的链接：', url);
		}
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

<PaperPage username={data.username} current="me">
	<div class="head">
		<div>
			<p class="eyebrow">MY INVITATIONS</p>
			<h1>我的请帖</h1>
		</div>
		<a class="btn solid" href="/#list">＋ 新做一份</a>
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
					<a class="cover" href={inv.editUrl ?? inv.previewUrl ?? '#'} aria-label="打开「{inv.title}」">
						<img src="/plaza/{inv.templateId}.webp" alt="" loading="lazy" />
						<span class={['badge', inv.published && 'pub']}>{inv.published ? '已发布' : '草稿'}</span>
					</a>
					<div class="body">
						<h2>{inv.title}</h2>
						<p class="meta">{inv.templateName}{inv.date ? ` · ${inv.date}` : ''}{inv.venue ? ` · ${inv.venue}` : ''}</p>
						<p class="time">最后修改 {fmt(inv.updatedAt)}</p>
						<div class="acts">
							{#if inv.editUrl}<a class="btn solid sm" href={inv.editUrl}>继续编辑</a>{/if}
							{#if inv.previewUrl}<a class="btn line sm" href={inv.previewUrl} target="_blank" rel="noopener">预览</a>{/if}
							{#if inv.rsvpUrl}<a class="btn line sm" href={inv.rsvpUrl}>看回执</a>{/if}
						</div>
						{#if inv.publicPath}
							<div class="link">
								<code>{inv.publicPath}</code>
								<button type="button" onclick={() => copy(inv.publicPath!)}>{copied === inv.publicPath ? '已复制' : '复制请帖链接'}</button>
							</div>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</PaperPage>

<style>
	.head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 36px;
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
	.link {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: 10px;
		font-size: 12px;
	}
	.link code {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--muted);
	}
	.link button {
		flex: none;
		padding: 0;
		border: 0;
		background: none;
		color: var(--accent);
		font: inherit;
		cursor: pointer;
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
