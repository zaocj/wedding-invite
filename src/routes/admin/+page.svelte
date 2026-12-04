<!--
  用户管理（只有管理员能进，规则见 +page.server.ts）。白纸画廊风格，外壳 PaperPage。
  新增用户 / 重置密码都是弹窗表单；成功后弹出「账号 + 新密码」结果框，密码只显示这一次，可一键复制发给对方。
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import type { SubmitFunction } from '@sveltejs/kit';
	import PaperPage from '$lib/ui/PaperPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	type Item = (typeof data.list)[number];

	let createDlg = $state<HTMLDialogElement>();
	let resetDlg = $state<HTMLDialogElement>();
	let resultDlg = $state<HTMLDialogElement>();

	let busy = $state(false);
	let err = $state('');
	let target = $state<Item | null>(null);
	/** 操作结果：新建或重置成功后的账号和密码 */
	let result = $state<{ kind: 'create' | 'reset'; username: string; uid: number | null; password: string } | null>(null);
	let copied = $state(false);

	function openCreate() {
		err = '';
		createDlg?.querySelector('form')?.reset();
		createDlg?.showModal();
	}
	function openReset(u: Item) {
		err = '';
		target = u;
		resetDlg?.querySelector('form')?.reset();
		resetDlg?.showModal();
	}

	/** 两个表单共用：提交中禁用按钮；成功就关掉表单弹窗、刷新列表、弹出结果 */
	function submit(dlg: () => HTMLDialogElement | undefined): SubmitFunction {
		return () => {
			busy = true;
			err = '';
			return async ({ result: r, update }) => {
				busy = false;
				if (r.type === 'success' && r.data) {
					const d = r.data as { action: 'create' | 'reset'; username: string; uid: number | null; password: string };
					dlg()?.close();
					result = { kind: d.action, username: d.username, uid: d.uid, password: d.password };
					copied = false;
					await update({ reset: true });
					resultDlg?.showModal();
				} else if (r.type === 'failure') {
					err = String(r.data?.message ?? '操作失败');
				} else {
					err = '操作失败，请刷新后再试';
				}
			};
		};
	}

	async function copyResult() {
		if (!result) return;
		const text = `登录地址：${location.origin}/login\n账号：${result.username}\n密码：${result.password}`;
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
		} catch {
			prompt('复制下面的内容：', text.replace(/\n/g, '  '));
		}
	}

	const fmt = (t: number) => {
		const d = new Date(t);
		const p = (n: number) => String(n).padStart(2, '0');
		return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
	};
</script>

<svelte:head>
	<title>用户管理 · M · 喜帖</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PaperPage viewer={data.viewer}>
	<nav class="tabs" aria-label="管理后台">
		<a href="/admin" aria-current="page">用户管理</a>
		<a href="/admin/stats">访问统计</a>
	</nav>

	<div class="head">
		<div>
			<p class="eyebrow">ADMIN · USERS</p>
			<h1>用户管理</h1>
			<p class="sub">共 {data.total} 个用户。网站不开放自助注册，新账号在这里建好后把账号和密码发给对方。</p>
		</div>
		<button class="btn solid" type="button" onclick={openCreate}>＋ 新增用户</button>
	</div>

	<form class="search" method="GET" role="search">
		<input name="q" value={data.q} placeholder="搜账号、姓名或 UID" aria-label="搜索用户" autocomplete="off" />
		<button class="btn line sm" type="submit">搜索</button>
		{#if data.q}<a class="clear" href="/admin">清除</a>{/if}
	</form>

	{#if data.list.length === 0}
		<div class="empty">{data.q ? `没有找到「${data.q}」` : '还没有用户'}</div>
	{:else}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th>UID</th>
						<th>账号</th>
						<th>姓名</th>
						<th>角色</th>
						<th class="num">请帖</th>
						<th>建号时间</th>
						<th class="act"><span class="sr">操作</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.list as u (u.id)}
						<tr>
							<td class="mono">{u.uid ?? '—'}</td>
							<td class="mono">{u.username ?? '（无登录账号）'}{#if u.id === data.me}<span class="you">你</span>{/if}</td>
							<td>{u.name || '—'}</td>
							<td><span class={['role', u.role === 'admin' && 'admin']}>{u.role === 'admin' ? '管理员' : '用户'}</span></td>
							<td class="num">{u.invitations}</td>
							<td class="muted">{fmt(u.createdAt)}</td>
							<td class="act">
								{#if u.username}
									<button class="btn line sm" type="button" onclick={() => openReset(u)}>重置密码</button>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if data.truncated}<p class="more">只显示前 {data.list.length} 个，用搜索找其它用户。</p>{/if}
	{/if}
</PaperPage>

<!-- 新增用户 -->
<dialog bind:this={createDlg} aria-labelledby="create-title">
	<form class="dlg" method="POST" action="?/create" use:enhance={submit(() => createDlg)}>
		<h3 id="create-title">新增用户</h3>
		<label class="f">
			<span>账号</span>
			<input name="username" required maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="字母、数字或下划线，3–20 位" />
		</label>
		<label class="f">
			<span>姓名（可不填，默认等于账号）</span>
			<input name="name" maxlength="20" autocomplete="off" />
		</label>
		<label class="f">
			<span>密码（不填就自动生成）</span>
			<input name="password" minlength="6" maxlength="64" autocomplete="new-password" autocapitalize="off" spellcheck="false" placeholder="至少 6 位" />
		</label>
		{#if err}<p class="err" role="alert">{err}</p>{/if}
		<div class="dlg-acts">
			<button type="button" class="btn line sm" onclick={() => createDlg?.close()}>取消</button>
			<button type="submit" class="btn solid sm" disabled={busy}>{busy ? '创建中…' : '创建'}</button>
		</div>
	</form>
</dialog>

<!-- 重置密码 -->
<dialog bind:this={resetDlg} aria-labelledby="reset-title" onclose={() => (target = null)}>
	<form class="dlg" method="POST" action="?/reset" use:enhance={submit(() => resetDlg)}>
		{#if target}
			<input type="hidden" name="id" value={target.id} />
			<h3 id="reset-title">重置「{target.name}」（@{target.username}）的密码？</h3>
			<p>重置后旧密码立刻失效，{target.id === data.me ? '你其它设备上的登录会退出（当前这台不受影响）。' : '他所有已登录的设备都会退出。'}</p>
			<label class="f">
				<span>新密码（不填就自动生成）</span>
				<input name="password" minlength="6" maxlength="64" autocomplete="new-password" autocapitalize="off" spellcheck="false" placeholder="至少 6 位" />
			</label>
			{#if err}<p class="err" role="alert">{err}</p>{/if}
			<div class="dlg-acts">
				<button type="button" class="btn line sm" onclick={() => resetDlg?.close()}>取消</button>
				<button type="submit" class="btn danger sm" disabled={busy}>{busy ? '重置中…' : '重置密码'}</button>
			</div>
		{/if}
	</form>
</dialog>

<!-- 结果：账号和密码只显示这一次 -->
<dialog bind:this={resultDlg} aria-labelledby="result-title" onclose={() => (result = null)}>
	{#if result}
		<div class="dlg">
			<h3 id="result-title">{result.kind === 'create' ? '账号已创建' : '密码已重置'}</h3>
			<p>密码只显示这一次，关掉就看不到了，请复制后发给对方。</p>
			<dl class="cred">
				<dt>账号</dt>
				<dd class="mono">{result.username}{#if result.uid}<small>UID {result.uid}</small>{/if}</dd>
				<dt>密码</dt>
				<dd class="mono pw">{result.password}</dd>
			</dl>
			<div class="dlg-acts">
				<button type="button" class="btn line sm" onclick={() => resultDlg?.close()}>关闭</button>
				<button type="button" class="btn solid sm" onclick={copyResult}>{copied ? '已复制 ✓' : '复制账号和密码'}</button>
			</div>
		</div>
	{/if}
</dialog>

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
	.sub {
		margin: 10px 0 0;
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
	.btn.danger {
		border-color: #c0392b;
		background: #c0392b;
		color: #fff;
	}
	.btn.sm {
		height: 34px;
		padding: 0 14px;
		font-size: 13px;
	}
	.btn:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.search {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 20px;
	}
	input {
		box-sizing: border-box;
		width: 100%;
		height: 40px;
		padding: 0 14px;
		border: 1px solid var(--line);
		border-radius: 10px;
		background: #fff;
		font: inherit;
		font-size: 15px;
		color: inherit;
	}
	input:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: 0 0 0 3px rgba(163, 58, 44, 0.15);
	}
	.search input {
		max-width: 320px;
	}
	.clear {
		color: var(--muted);
		font-size: 14px;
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
	.num {
		text-align: right;
	}
	.act {
		text-align: right;
		width: 1%;
	}
	.mono {
		font-variant-numeric: tabular-nums;
	}
	.muted {
		color: var(--muted);
	}
	.you {
		margin-left: 6px;
		padding: 1px 6px;
		border-radius: 999px;
		background: #f1ece4;
		color: var(--muted);
		font-size: 11px;
	}
	.role {
		display: inline-block;
		padding: 2px 10px;
		border: 1px solid var(--line);
		border-radius: 999px;
		color: var(--body);
		font-size: 12px;
	}
	.role.admin {
		border-color: var(--accent);
		color: var(--accent);
	}
	.empty {
		padding: 56px 24px;
		border: 1px dashed var(--line);
		border-radius: 16px;
		text-align: center;
		color: var(--body);
	}
	.more {
		margin: 12px 0 0;
		color: var(--muted);
		font-size: 13px;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	dialog {
		width: min(420px, calc(100vw - 32px));
		padding: 0;
		border: 0;
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
		color: #1f1b17;
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
	}
	dialog::backdrop {
		background: rgba(20, 16, 12, 0.45);
	}
	.dlg {
		--line: #d9d1c5;
		--accent: #a33a2c;
		--ink: #1f1b17;
		display: grid;
		gap: 14px;
		padding: 24px;
	}
	.dlg h3 {
		margin: 0;
		font-size: 18px;
		overflow-wrap: anywhere;
	}
	.dlg p {
		margin: 0;
		color: #5c534a;
		font-size: 14px;
		line-height: 1.7;
	}
	.f {
		display: grid;
		gap: 6px;
	}
	.f span {
		font-size: 13px;
		color: #6f655b;
	}
	.dlg .err {
		color: #c0392b;
	}
	.dlg-acts {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		margin-top: 4px;
	}
	.cred {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 10px 16px;
		margin: 0;
		padding: 16px;
		border-radius: 12px;
		background: #f6f2ec;
	}
	.cred dt {
		color: #6f655b;
		font-size: 13px;
	}
	.cred dd {
		margin: 0;
		font-size: 15px;
		overflow-wrap: anywhere;
	}
	.cred small {
		margin-left: 8px;
		color: #6f655b;
		font-size: 12px;
	}
	.cred .pw {
		font-family: ui-monospace, 'SF Mono', Menlo, monospace;
		font-size: 17px;
		letter-spacing: 0.06em;
	}

	@media (max-width: 640px) {
		.head {
			flex-direction: column;
			align-items: stretch;
		}
		h1 {
			font-size: 28px;
		}
		.search input {
			max-width: none;
		}
		th,
		td {
			padding: 12px;
		}
	}
</style>
