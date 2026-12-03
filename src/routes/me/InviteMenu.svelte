<!--
  「我的请帖」卡片右上角的「⋯」更多菜单（和顶栏用户菜单同一套样式，参考 shadcn/ui DropdownMenu）：
  编辑、复制邀请链接、查看回执、删除。编辑 / 查看回执是普通表单 POST（服务端没有密钥时当场生成再跳转），
  复制和删除交给页面处理（onCopy / onDelete），删除要先在页面的确认弹窗里点确定。
-->
<script lang="ts">
	interface Props {
		id: string;
		title: string;
		/** 已发布的正式链接路径，没发布为 null（不能复制） */
		publicPath: string | null;
		onCopy: (path: string) => void;
		onDelete: () => void;
	}
	let { id, title, publicPath, onCopy, onDelete }: Props = $props();

	let open = $state(false);
	let root = $state<HTMLDivElement>();
	let trigger = $state<HTMLButtonElement>();
	let menu = $state<HTMLDivElement>();

	const items = () => [...(menu?.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled=true])') ?? [])];
	function toggle() {
		open = !open;
		if (open) queueMicrotask(() => items()[0]?.focus());
	}
	function close(focusTrigger = false) {
		open = false;
		if (focusTrigger) trigger?.focus();
	}
	$effect(() => {
		if (!open) return;
		const off = (e: PointerEvent) => {
			if (root && !root.contains(e.target as Node)) close();
		};
		document.addEventListener('pointerdown', off, true);
		return () => document.removeEventListener('pointerdown', off, true);
	});
	function onKey(e: KeyboardEvent) {
		const list = items();
		const i = list.indexOf(document.activeElement as HTMLElement);
		if (e.key === 'Escape') close(true);
		else if (e.key === 'ArrowDown') list[(i + 1) % list.length]?.focus();
		else if (e.key === 'ArrowUp') list[(i - 1 + list.length) % list.length]?.focus();
		else if (e.key === 'Tab') close();
		else return;
		if (e.key !== 'Tab') e.preventDefault();
	}
</script>

<div class="im" bind:this={root}>
	<button
		bind:this={trigger}
		type="button"
		class={['dots', open && 'open']}
		aria-label="「{title}」的更多操作"
		aria-haspopup="menu"
		aria-expanded={open}
		onclick={toggle}
	>
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
	</button>

	{#if open}
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div class="menu" role="menu" tabindex="-1" bind:this={menu} onkeydown={onKey}>
			<form method="POST" action="?/edit">
				<input type="hidden" name="id" value={id} />
				<button role="menuitem" type="submit">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
					编辑
				</button>
			</form>
			<button
				role="menuitem"
				type="button"
				aria-disabled={!publicPath}
				title={publicPath ? undefined : '发布后才有邀请链接'}
				onclick={() => {
					if (!publicPath) return;
					close();
					onCopy(publicPath);
				}}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
				复制邀请链接
				{#if !publicPath}<small>未发布</small>{/if}
			</button>
			<form method="POST" action="?/rsvp">
				<input type="hidden" name="id" value={id} />
				<button role="menuitem" type="submit">
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z" /><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2M9 13l2 2 4-4" /></svg>
					查看回执
				</button>
			</form>
			<hr />
			<button
				role="menuitem"
				type="button"
				class="danger"
				onclick={() => {
					close();
					onDelete();
				}}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
				删除
			</button>
		</div>
	{/if}
</div>

<style>
	.im {
		position: relative;
	}
	.dots {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border: 0;
		border-radius: 8px;
		background: none;
		color: #8a8277;
		cursor: pointer;
	}
	.dots:hover,
	.dots.open {
		background: #f1ece4;
		color: #1f1b17;
	}
	.dots:focus-visible {
		outline: 2px solid #c9b79f;
	}
	.dots svg {
		width: 20px;
		height: 20px;
		fill: currentColor;
	}
	.menu {
		position: absolute;
		z-index: 30;
		top: calc(100% + 6px);
		right: 0;
		width: 200px;
		padding: 6px;
		background: #fff;
		border: 1px solid #e6dfd4;
		border-radius: 12px;
		box-shadow: 0 16px 40px rgba(31, 27, 23, 0.14);
		animation: pop 0.12s ease-out;
	}
	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px) scale(0.98);
		}
	}
	form {
		margin: 0;
	}
	hr {
		height: 1px;
		margin: 4px -6px;
		border: 0;
		background: #eee8df;
	}
	[role='menuitem'] {
		display: flex;
		align-items: center;
		gap: 10px;
		width: 100%;
		height: 38px;
		padding: 0 10px;
		border: 0;
		border-radius: 8px;
		background: none;
		font: inherit;
		font-size: 14px;
		color: #1f1b17;
		text-align: left;
		cursor: pointer;
		box-sizing: border-box;
	}
	[role='menuitem']:hover,
	[role='menuitem']:focus-visible {
		background: #f6f3ee;
		outline: none;
	}
	[role='menuitem'][aria-disabled='true'] {
		color: #b5ada3;
		cursor: default;
		background: none;
	}
	[role='menuitem'] small {
		margin-left: auto;
		font-size: 12px;
	}
	[role='menuitem'].danger {
		color: #c0392b;
	}
	[role='menuitem'].danger:hover,
	[role='menuitem'].danger:focus-visible {
		background: #fbeeec;
	}
	[role='menuitem'] svg {
		flex: none;
		width: 17px;
		height: 17px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
