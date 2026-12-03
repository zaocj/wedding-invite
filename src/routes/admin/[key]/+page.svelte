<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { shortTime, similarNames, toCsv, toTsv, type RsvpRow } from '$lib/rsvp-view';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Filter = 'all' | 'yes' | 'no' | 'msg';
	const FILTERS: [Filter, string][] = [
		['all', '全部'],
		['yes', '出席'],
		['no', '不出席'],
		['msg', '有留言']
	];
	/** 估算桌数用的每桌人数 */
	const PER_TABLE = 10;

	let tab = $state<'list' | 'wishes'>('list');
	let filter = $state<Filter>('all');
	let q = $state('');
	let toast = $state('');
	let refreshing = $state(false);
	let toastTimer: ReturnType<typeof setTimeout> | undefined;

	const rows = $derived(data.rsvps as RsvpRow[]);
	const yes = $derived(rows.filter((r) => r.attending));
	const stats = $derived.by(() => {
		const people = yes.reduce((n, r) => n + r.guests, 0);
		return { people, tables: Math.ceil(people / PER_TABLE), yes: yes.length, no: rows.length - yes.length, total: rows.length };
	});
	const similar = $derived(similarNames(rows.map((r) => r.name)));
	const wishes = $derived(rows.filter((r) => r.message));
	const shown = $derived.by(() => {
		const k = q.trim().toLowerCase();
		return rows.filter((r) => {
			if (filter === 'yes' && !r.attending) return false;
			if (filter === 'no' && r.attending) return false;
			if (filter === 'msg' && !r.message) return false;
			return !k || r.name.toLowerCase().includes(k) || (r.message ?? '').toLowerCase().includes(k);
		});
	});

	function say(text: string) {
		toast = text;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = ''), 2600);
	}

	async function copyText(text: string): Promise<boolean> {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// 微信等内置浏览器可能不给用 clipboard API，退回老办法
			const ta = document.createElement('textarea');
			ta.value = text;
			ta.setAttribute('readonly', '');
			ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
			document.body.appendChild(ta);
			ta.select();
			ta.setSelectionRange(0, text.length);
			let ok = false;
			try {
				ok = document.execCommand('copy');
			} catch {
				ok = false;
			}
			ta.remove();
			return ok;
		}
	}

	async function copyTable() {
		const ok = await copyText(toTsv(shown));
		say(ok ? `已复制 ${shown.length} 条，粘贴到 Excel / WPS / 腾讯文档会自动分列` : '复制失败，请在浏览器里打开再试');
	}

	function downloadCsv() {
		if (/MicroMessenger/i.test(navigator.userAgent)) {
			say('微信里不能下载文件：用「复制表格」，或点右上角「…」在浏览器打开');
			return;
		}
		const name = `回执-${data.invitation.couple || data.invitation.slug}-${data.invitation.audience}.csv`.replace(/[\\/:*?"<>|\s]+/g, '');
		const url = URL.createObjectURL(new Blob([toCsv(shown)], { type: 'text/csv;charset=utf-8' }));
		const a = document.createElement('a');
		a.href = url;
		a.download = name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}

	async function refresh() {
		refreshing = true;
		try {
			await invalidateAll();
			say('已更新到最新');
		} finally {
			refreshing = false;
		}
	}
</script>

<svelte:head>
	<title>回执 · {data.invitation.couple} · {data.invitation.audience}</title>
	<meta name="robots" content="noindex, nofollow" />
	<meta name="referrer" content="no-referrer" />
</svelte:head>

<main class="page">
	<header class="hd">
		<p class="eyebrow">宾客回执 · {data.invitation.audience}</p>
		<h1>{data.invitation.couple || '请帖'}</h1>
		{#if data.invitation.date}<p class="date">{data.invitation.date}</p>{/if}
		{#if !data.invitation.published}
			<p class="note">这份请帖还没发布，宾客暂时打不开。</p>
		{:else if !data.invitation.rsvpOpen}
			<p class="note">这份请帖关闭了回执表单，宾客不能再提交。</p>
		{/if}
	</header>

	<section class="stats" aria-label="统计">
		<div class="big">
			<span class="label">预计到场</span>
			<strong>{stats.people}<small>人</small></strong>
			<span class="sub">按每桌 {PER_TABLE} 人约 {stats.tables} 桌</span>
		</div>
		<div class="cell"><strong>{stats.yes}</strong><span>份出席</span></div>
		<div class="cell"><strong>{stats.no}</strong><span>份不出席</span></div>
		<div class="cell"><strong>{stats.total}</strong><span>份回复</span></div>
	</section>

	<div class="bar">
		<div class="tabs" role="tablist">
			<button role="tab" aria-selected={tab === 'list'} class={[tab === 'list' && 'on']} onclick={() => (tab = 'list')}>名单</button>
			<button role="tab" aria-selected={tab === 'wishes'} class={[tab === 'wishes' && 'on']} onclick={() => (tab = 'wishes')}>
				祝福 {wishes.length}
			</button>
		</div>
		<button class="ghost" onclick={refresh} disabled={refreshing}>{refreshing ? '刷新中…' : '刷新'}</button>
	</div>

	{#if tab === 'list'}
		<div class="tools">
			<input type="search" placeholder="搜名字或留言" bind:value={q} aria-label="搜名字或留言" />
			<div class="chips">
				{#each FILTERS as [id, text] (id)}
					<button class={['chip', filter === id && 'on']} onclick={() => (filter = id)}>{text}</button>
				{/each}
			</div>
		</div>

		{#if rows.length === 0}
			<p class="empty">还没有人提交回执。</p>
		{:else if shown.length === 0}
			<p class="empty">没有符合条件的回执。</p>
		{:else}
			<ul class="list">
				{#each shown as r (r.name)}
					<li class="row">
						<div class="top">
							<span class="name">{r.name}</span>
							<span class={['badge', r.attending ? 'yes' : 'no']}>{r.attending ? `出席 ${r.guests} 人` : '不出席'}</span>
						</div>
						{#if r.message}<p class="msg">{r.message}</p>{/if}
						<div class="meta">
							<span>{shortTime(r.at)}</span>
							{#if similar.has(r.name)}
								<span class="dup">可能重复：{similar.get(r.name)?.join('、')}</span>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	{:else if wishes.length === 0}
		<p class="empty">还没有人留言。</p>
	{:else}
		<ul class="wishes">
			{#each wishes as r (r.name)}
				<li>
					<p>{r.message}</p>
					<span>— {r.name}</span>
				</li>
			{/each}
		</ul>
	{/if}

	<footer class="ft">
		<p>名单按最后提交时间排序。同一个名字再次提交会覆盖之前的回执。</p>
		<p>这个链接只给自己人看，不要转发到群里。</p>
	</footer>

{#if tab === 'list' && rows.length > 0}
	<div class="actions">
		<button class="primary" onclick={copyTable}>复制表格{filter !== 'all' || q ? `（${shown.length} 条）` : ''}</button>
		<button class="ghost" onclick={downloadCsv}>下载 CSV</button>
	</div>
{/if}

{#if toast}<div class="toast" role="status">{toast}</div>{/if}
</main>

<style>
	:global(body) {
		margin: 0;
		background: #f7f0e4;
	}
	.page {
		--ink: #3a322b;
		--muted: #8a7d70;
		--line: #e6d9c4;
		--card: #fffaf1;
		--accent: #b3302f;
		--ok: #3f7a4c;
		max-width: 560px;
		margin: 0 auto;
		padding: 24px 16px 120px;
		color: var(--ink);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		font-size: 15px;
		line-height: 1.5;
	}
	button {
		font: inherit;
		cursor: pointer;
	}
	.hd {
		text-align: center;
		margin-bottom: 20px;
	}
	.eyebrow {
		margin: 0;
		color: var(--accent);
		font-size: 13px;
		letter-spacing: 0.15em;
	}
	h1 {
		margin: 6px 0 2px;
		font-family: 'Songti SC', 'STSong', serif;
		font-size: 26px;
	}
	.date {
		margin: 0;
		color: var(--muted);
		font-size: 13px;
	}
	.note {
		margin: 12px 0 0;
		padding: 8px 12px;
		border-radius: 8px;
		background: #fbe9d8;
		color: #8a4a1f;
		font-size: 13px;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 8px;
		margin-bottom: 20px;
	}
	.big,
	.cell {
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 12px;
		text-align: center;
	}
	.big {
		grid-column: 1 / -1;
		padding: 16px 12px 14px;
		display: flex;
		flex-direction: column;
		align-items: center;
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.big .label {
		font-size: 13px;
		opacity: 0.85;
	}
	.big strong {
		font-size: 44px;
		line-height: 1.1;
		font-variant-numeric: tabular-nums;
	}
	.big small {
		font-size: 16px;
		margin-left: 2px;
		font-weight: 400;
	}
	.big .sub {
		font-size: 13px;
		opacity: 0.85;
	}
	.cell {
		padding: 10px 4px;
		display: flex;
		flex-direction: column;
	}
	.cell strong {
		font-size: 22px;
		font-variant-numeric: tabular-nums;
	}
	.cell span {
		font-size: 12px;
		color: var(--muted);
	}
	.bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid var(--line);
		margin-bottom: 12px;
	}
	.tabs {
		display: flex;
		gap: 20px;
	}
	.tabs button {
		border: 0;
		background: none;
		padding: 8px 0;
		color: var(--muted);
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
	}
	.tabs button.on {
		color: var(--ink);
		font-weight: 600;
		border-bottom-color: var(--accent);
	}
	.ghost {
		border: 1px solid var(--line);
		background: var(--card);
		color: var(--ink);
		border-radius: 999px;
		padding: 4px 14px;
		font-size: 13px;
	}
	.ghost:disabled {
		opacity: 0.6;
	}
	.tools {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-bottom: 12px;
	}
	input[type='search'] {
		box-sizing: border-box;
		width: 100%;
		padding: 10px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fff;
		color: var(--ink);
		font: inherit;
		font-size: 16px; /* iOS 小于 16px 会自动放大页面 */
	}
	.chips {
		display: flex;
		gap: 8px;
		flex-wrap: wrap;
	}
	.chip {
		border: 1px solid var(--line);
		background: var(--card);
		color: var(--ink);
		border-radius: 999px;
		padding: 4px 12px;
		font-size: 13px;
	}
	.chip.on {
		background: var(--ink);
		border-color: var(--ink);
		color: #fff;
	}
	.list,
	.wishes {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.row {
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 12px 14px;
		margin-bottom: 8px;
	}
	.top {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
	}
	.name {
		font-weight: 600;
		font-size: 16px;
		word-break: break-all;
	}
	.badge {
		flex: none;
		font-size: 13px;
		padding: 1px 10px;
		border-radius: 999px;
	}
	.badge.yes {
		background: #e3f0e5;
		color: var(--ok);
	}
	.badge.no {
		background: #eee8df;
		color: var(--muted);
	}
	.msg {
		margin: 6px 0 0;
		white-space: pre-wrap;
		word-break: break-word;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 12px;
		margin-top: 6px;
		font-size: 12px;
		color: var(--muted);
	}
	.dup {
		color: #a0611c;
	}
	.wishes li {
		background: var(--card);
		border: 1px solid var(--line);
		border-radius: 12px;
		padding: 14px 16px;
		margin-bottom: 10px;
	}
	.wishes p {
		margin: 0 0 6px;
		font-family: 'Songti SC', 'STSong', serif;
		font-size: 16px;
		white-space: pre-wrap;
		word-break: break-word;
	}
	.wishes span {
		display: block;
		text-align: right;
		color: var(--muted);
		font-size: 13px;
	}
	.empty {
		text-align: center;
		color: var(--muted);
		padding: 32px 0;
	}
	.ft {
		margin-top: 24px;
		color: var(--muted);
		font-size: 12px;
		text-align: center;
	}
	.ft p {
		margin: 2px 0;
	}
	.actions {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		gap: 10px;
		justify-content: center;
		padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
		background: rgba(247, 240, 228, 0.94);
		border-top: 1px solid #e6d9c4;
		backdrop-filter: blur(6px);
	}
	.actions .primary {
		flex: 1;
		max-width: 320px;
		border: 0;
		border-radius: 999px;
		padding: 11px 16px;
		background: #b3302f;
		color: #fff;
		font-weight: 600;
	}
	.actions .ghost {
		padding: 10px 16px;
		font-size: 14px;
	}
	.toast {
		position: fixed;
		left: 50%;
		bottom: calc(84px + env(safe-area-inset-bottom));
		transform: translateX(-50%);
		max-width: calc(100% - 48px);
		padding: 10px 16px;
		border-radius: 10px;
		background: rgba(40, 34, 28, 0.92);
		color: #fff;
		font-size: 14px;
		text-align: center;
		font-family: -apple-system, 'PingFang SC', sans-serif;
		z-index: 10;
	}
</style>
