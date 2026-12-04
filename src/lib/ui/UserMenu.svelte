<!--
  顶栏右边的用户菜单（参考 shadcn/ui 的 DropdownMenu）：点名字弹出，里面是头像、姓名、账号和 uid，
  「我的请帖」「我的照片」「用户管理」（只有管理员）「编辑资料」「退出登录」。编辑资料是一个弹窗，改姓名（PATCH /api/me）。
-->
<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { Viewer } from '$lib/viewer';
	import Avatar from './Avatar.svelte';

	let { viewer }: { viewer: Viewer } = $props();

	let open = $state(false);
	let root = $state<HTMLDivElement>();
	let trigger = $state<HTMLButtonElement>();
	let menu = $state<HTMLDivElement>();

	function toggle() {
		open = !open;
		if (open) queueMicrotask(() => menu?.querySelector<HTMLElement>('[role=menuitem]')?.focus());
	}
	function close(focusTrigger = false) {
		open = false;
		if (focusTrigger) trigger?.focus();
	}

	// 点外面、按 Esc 收起；上下键在菜单项之间移动
	$effect(() => {
		if (!open) return;
		const off = (e: PointerEvent) => {
			if (root && !root.contains(e.target as Node)) close();
		};
		document.addEventListener('pointerdown', off, true);
		return () => document.removeEventListener('pointerdown', off, true);
	});
	function onMenuKey(e: KeyboardEvent) {
		const items = [...(menu?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
		const i = items.indexOf(document.activeElement as HTMLElement);
		if (e.key === 'Escape') close(true);
		else if (e.key === 'ArrowDown') items[(i + 1) % items.length]?.focus();
		else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length]?.focus();
		else if (e.key === 'Tab') close();
		else return;
		if (e.key !== 'Tab') e.preventDefault();
	}

	// ---------- 编辑资料 ----------
	let dialog = $state<HTMLDialogElement>();
	let name = $state('');
	let saving = $state(false);
	let err = $state('');
	function openProfile() {
		close();
		name = viewer.name;
		err = '';
		dialog?.showModal();
	}
	async function saveProfile(e: SubmitEvent) {
		e.preventDefault();
		saving = true;
		err = '';
		try {
			const r = await fetch('/api/me', {
				method: 'PATCH',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ name })
			});
			if (!r.ok) throw new Error((await r.json().catch(() => null))?.message || `保存失败（${r.status}）`);
			await invalidateAll();
			dialog?.close();
		} catch (e) {
			err = e instanceof Error ? e.message : '保存失败';
		} finally {
			saving = false;
		}
	}
</script>

<div class="um" bind:this={root}>
	<button bind:this={trigger} type="button" class={['trigger', open && 'open']} aria-haspopup="menu" aria-expanded={open} onclick={toggle}>
		<Avatar name={viewer.name} uid={viewer.uid} size={30} />
		<span class="name">{viewer.name}</span>
		<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
	</button>

	{#if open}
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div class="menu" role="menu" tabindex="-1" bind:this={menu} onkeydown={onMenuKey}>
			<div class="who">
				<Avatar name={viewer.name} uid={viewer.uid} size={44} />
				<div>
					<strong>{viewer.name}</strong>
					<small>@{viewer.username} · UID {viewer.uid}</small>
				</div>
			</div>
			<hr />
			<a role="menuitem" href="/me" onclick={() => close()}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
				我的请帖
			</a>
			<a role="menuitem" href="/me/photos" onclick={() => close()}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></svg>
				我的照片
			</a>
			{#if viewer.admin}
				<a role="menuitem" href="/admin" onclick={() => close()}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2 .7 3.5 2.8 3.5 5.8" /></svg>
					用户管理
				</a>
				<a role="menuitem" href="/admin/stats" onclick={() => close()}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>
					访问统计
				</a>
			{/if}
			<button role="menuitem" type="button" onclick={openProfile}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
				编辑资料
			</button>
			<hr />
			<form method="POST" action="/logout">
				<button role="menuitem" type="submit">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
					退出登录
				</button>
			</form>
		</div>
	{/if}
</div>

<dialog bind:this={dialog} aria-labelledby="profile-title">
	<form class="dlg" onsubmit={saveProfile}>
		<h3 id="profile-title">编辑资料</h3>
		<div class="row">
			<Avatar name={name.trim() || viewer.name} uid={viewer.uid} size={52} />
			<dl>
				<dt>账号</dt>
				<dd>{viewer.username}</dd>
				<dt>UID</dt>
				<dd>{viewer.uid}</dd>
			</dl>
		</div>
		<label class="f">
			<span>姓名<small>显示在顶栏和菜单里，最多 20 个字</small></span>
			<input bind:value={name} maxlength="20" required autocomplete="name" />
		</label>
		{#if err}<p class="err" role="alert">{err}</p>{/if}
		<div class="acts">
			<button type="button" class="btn ghost" onclick={() => dialog?.close()}>取消</button>
			<button type="submit" class="btn solid" disabled={saving || !name.trim()}>{saving ? '保存中…' : '保存'}</button>
		</div>
	</form>
</dialog>

<style>
	.um {
		position: relative;
	}
	.trigger {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 40px;
		padding: 0 10px 0 5px;
		border: 1px solid transparent;
		border-radius: 999px;
		background: none;
		font: inherit;
		color: var(--ink, #1f1b17);
		cursor: pointer;
	}
	.trigger:hover,
	.trigger.open {
		background: #f1ece4;
	}
	.trigger:focus-visible {
		outline: 2px solid #c9b79f;
	}
	.name {
		max-width: 120px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 15px;
		font-weight: 500;
	}
	.chev {
		width: 14px;
		height: 14px;
		color: #8a8277;
		transition: transform 0.15s;
	}
	.trigger.open .chev {
		transform: rotate(180deg);
	}
	.menu {
		position: absolute;
		z-index: 50;
		top: calc(100% + 8px);
		right: 0;
		width: 264px;
		padding: 6px;
		background: #fff;
		border: 1px solid #e6dfd4;
		border-radius: 14px;
		box-shadow: 0 16px 40px rgba(31, 27, 23, 0.14);
		animation: pop 0.12s ease-out;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px) scale(0.98);
		}
	}
	.who {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 10px 10px 12px;
	}
	.who div {
		min-width: 0;
		display: grid;
		gap: 2px;
	}
	.who strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 15px;
		color: var(--ink, #1f1b17);
	}
	.who small {
		color: #8a8277;
		font-size: 12px;
	}
	hr {
		height: 1px;
		margin: 4px -6px;
		border: 0;
		background: #eee8df;
	}
	.menu form {
		margin: 0;
	}
	[role='menuitem'] {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		height: 40px;
		padding: 0 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		font: inherit;
		font-size: 15px;
		color: var(--ink, #1f1b17);
		text-align: left;
		text-decoration: none;
		cursor: pointer;
		box-sizing: border-box;
	}
	[role='menuitem']:hover,
	[role='menuitem']:focus-visible {
		background: #f6f3ee;
		outline: none;
	}
	[role='menuitem'] svg {
		flex: none;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	dialog {
		width: min(400px, calc(100vw - 32px));
		padding: 0;
		border: 0;
		border-radius: 16px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
		color: var(--ink, #1f1b17);
	}
	dialog::backdrop {
		background: rgba(20, 16, 12, 0.45);
	}
	.dlg {
		display: grid;
		gap: 18px;
		padding: 24px;
	}
	h3 {
		margin: 0;
		font-size: 18px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 4px 12px;
		margin: 0;
		font-size: 14px;
	}
	dt {
		color: #8a8277;
	}
	dd {
		margin: 0;
	}
	.f {
		display: grid;
		gap: 6px;
	}
	.f span {
		font-size: 13px;
		color: #6f655b;
	}
	.f small {
		margin-left: 8px;
		color: #9a8f84;
		font-size: 12px;
	}
	input {
		box-sizing: border-box;
		width: 100%;
		height: 42px;
		padding: 0 12px;
		border: 1px solid #d9d1c5;
		border-radius: 10px;
		font: inherit;
		font-size: 15px;
	}
	input:focus {
		outline: none;
		border-color: #a33a2c;
		box-shadow: 0 0 0 3px rgba(163, 58, 44, 0.15);
	}
	.err {
		margin: 0;
		color: #c0392b;
		font-size: 14px;
	}
	.acts {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
	.btn {
		height: 38px;
		padding: 0 18px;
		border-radius: 999px;
		font: inherit;
		cursor: pointer;
	}
	.btn.ghost {
		border: 1px solid #d9d1c5;
		background: #fff;
	}
	.btn.solid {
		border: 1px solid #1f1b17;
		background: #1f1b17;
		color: #fff;
	}
	.btn:disabled {
		opacity: 0.5;
		cursor: default;
	}
	@media (max-width: 640px) {
		.name {
			display: none;
		}
	}
</style>
