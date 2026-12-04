<!--
  访问统计（只有管理员能进，规则见 +page.server.ts）。白纸画廊风格，外壳 PaperPage，样式跟 /admin 用户管理一致。
  上面是推广漏斗：请帖打开 → 点署名 → 从署名进广场 → 看模板 → 点「用这套做请帖」；下面是每份已发布请帖。
-->
<script lang="ts">
	import { goto } from '$app/navigation';
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import Select from '$lib/ui/Select.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type SortKey = 'views' | 'people' | 'credits' | 'last';
	let sortKey = $state<SortKey>('views');
	const sorted = $derived([...data.list].sort((a, b) => (b[sortKey] ?? 0) - (a[sortKey] ?? 0)));

	const steps = $derived([
		{ label: '请帖被打开', sub: '不含新人自己和管理员', v: data.funnel.view },
		{ label: '点了底部署名', sub: '「我也做一份 →」', v: data.funnel.credit },
		{ label: '从署名进了广场', sub: '署名带来的访客', v: data.funnel.plaza },
		{ label: '看了模板效果', sub: '署名带来的访客', v: data.funnel.tpl },
		{ label: '点了「用这套做请帖」', sub: '署名带来的访客', v: data.funnel.use }
	]);

	/** 和上一步比的转化率（按人数） */
	const rate = (i: number) => {
		if (i === 0) return '';
		const prev = steps[i - 1].v.people;
		return prev ? `${Math.round((steps[i].v.people / prev) * 100)}%` : '—';
	};

	const fmt = (t: number | null) => {
		if (!t) return '—';
		const d = new Date(t);
		const p = (n: number) => String(n).padStart(2, '0');
		return `${d.getMonth() + 1}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
	};
</script>

<svelte:head>
	<title>访问统计 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage viewer={data.viewer}>
	<nav class="tabs" aria-label="管理后台">
		<a href="/admin">用户管理</a>
		<a href="/admin/stats" aria-current="page">访问统计</a>
	</nav>

	<div class="head">
		<div>
			<p class="eyebrow">ADMIN · STATS</p>
			<h1>访问统计</h1>
			<p class="sub">「人」按浏览器去重：同一台手机同一个浏览器算 1 人。同一人 30 分钟内反复打开同一份请帖只算 1 次。</p>
		</div>
		<div class="range">
			<Select
				label="时间范围"
				options={data.ranges}
				value={data.range}
				onchange={(v) => goto(`?range=${v}`, { keepFocus: true, noScroll: true })}
			/>
		</div>
	</div>

	<h2>推广漏斗</h2>
	<ol class="funnel">
		{#each steps as s, i (s.label)}
			<li>
				{#if i > 0}<span class="rate" title="和上一步比（按人数）">{rate(i)}</span>{/if}
				<p class="label">{s.label}</p>
				<p class="big">{s.v.people}<small>人</small></p>
				<p class="n">{s.v.n} 次 · {s.sub}</p>
			</li>
		{/each}
	</ol>
	<p class="ref">
		参照：同一时间所有来源一共 {data.all.plaza.people} 人进过模板广场，{data.all.tpl.people} 人看过模板效果，{data.all.use.people} 人点过「用这套做请帖」。
	</p>

	<h2>每份请帖</h2>
	{#if sorted.length === 0}
		<div class="empty">还没有已发布的请帖</div>
	{:else}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th>请帖</th>
						<th>主人</th>
						{#each [['views', '打开次数'], ['people', '人数'], ['credits', '点署名'], ['last', '最近打开']] as [k, label] (k)}
							<th class="num">
								<button type="button" class={['sort', sortKey === k && 'on']} onclick={() => (sortKey = k as SortKey)}>
									{label}{sortKey === k ? ' ↓' : ''}
								</button>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each sorted as r (r.id)}
						<tr>
							<td>
								<a href="/{r.slug}" target="_blank" rel="noopener">{r.title}</a>
								{#if r.demo}<span class="tag">示例</span>{/if}
								<small class="slug">/{r.slug}</small>
							</td>
							<td class="muted">{r.owner || '—'}</td>
							<td class="num mono">{r.views}</td>
							<td class="num mono">{r.people}</td>
							<td class="num mono">{r.credits}</td>
							<td class="num muted mono">{fmt(r.last)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	<p class="more">统计从 2026 年 12 月上线这个功能时开始，之前的打开没有记录。</p>
</PaperPage>

<style>
	.tabs {
		display: flex;
		gap: 22px;
		margin-bottom: 26px;
		border-bottom: 1px solid var(--rule);
		font-size: 14px;
	}
	.tabs a {
		padding: 0 0 10px;
		margin-bottom: -1px;
		color: var(--muted);
		text-decoration: none;
		border-bottom: 2px solid transparent;
	}
	.tabs a[aria-current='page'] {
		color: var(--ink);
		border-bottom-color: var(--ink);
	}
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
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-size: 36px;
		letter-spacing: 0.04em;
	}
	h2 {
		margin: 32px 0 14px;
		font-family: var(--serif);
		font-size: 20px;
		font-weight: 500;
		letter-spacing: 0.04em;
	}
	.sub {
		margin: 10px 0 0;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
		max-width: 560px;
	}
	.range {
		flex: none;
		width: 160px;
	}

	.funnel {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.funnel li {
		position: relative;
		padding: 18px 18px 16px;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 16px;
	}
	.funnel p {
		margin: 0;
	}
	.label {
		color: var(--body);
		font-size: 13px;
	}
	.big {
		margin: 8px 0 4px !important;
		font-family: var(--serif);
		font-size: 32px;
		font-variant-numeric: tabular-nums;
	}
	.big small {
		margin-left: 4px;
		font-size: 13px;
		color: var(--muted);
	}
	.n {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.5;
	}
	.rate {
		position: absolute;
		top: 14px;
		right: 14px;
		padding: 1px 8px;
		border-radius: 999px;
		background: #f1ece4;
		color: var(--accent);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.ref,
	.more {
		margin: 12px 0 0;
		color: var(--muted);
		font-size: 13px;
		line-height: 1.7;
	}

	.table-wrap {
		overflow-x: auto;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 16px;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 14px;
	}
	th,
	td {
		padding: 14px 16px;
		text-align: left;
		white-space: nowrap;
		border-bottom: 1px solid var(--rule);
	}
	tbody tr:last-child td {
		border-bottom: 0;
	}
	th {
		color: var(--muted);
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.1em;
		background: #fcfbf8;
	}
	tbody tr:hover {
		background: #fcfaf6;
	}
	td a {
		color: var(--ink);
		text-decoration: none;
	}
	td a:hover {
		text-decoration: underline;
	}
	.sort {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		letter-spacing: inherit;
		cursor: pointer;
	}
	.sort.on {
		color: var(--ink);
	}
	.num {
		text-align: right;
	}
	.mono {
		font-variant-numeric: tabular-nums;
	}
	.muted {
		color: var(--muted);
	}
	.slug {
		display: block;
		margin-top: 2px;
		color: var(--muted);
		font-size: 12px;
	}
	.tag {
		margin-left: 6px;
		padding: 1px 6px;
		border-radius: 999px;
		background: #f1ece4;
		color: var(--muted);
		font-size: 11px;
	}
	.empty {
		padding: 40px;
		text-align: center;
		color: var(--muted);
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 16px;
	}

	@media (max-width: 860px) {
		.funnel {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 640px) {
		.head {
			flex-direction: column;
			align-items: stretch;
		}
		h1 {
			font-size: 28px;
		}
		.range {
			width: auto;
		}
	}
</style>
