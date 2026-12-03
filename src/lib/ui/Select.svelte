<!--
  自绘下拉框。全站不用浏览器原生 <select>（jack 的要求，2026-12-03），新的下拉框一律用它。
  用法：<Select options={[{ value, label, sub? }]} value={v} onchange={(v) => ...} label="模板" />
  键盘：上下键移动，回车 / 空格选中，Esc 或 Tab 收起（Esc 不会关掉外层弹窗）。
-->
<script lang="ts" module>
	export interface Option<V extends string = string> {
		value: V;
		label: string;
		/** 第二行小字，如歌手、模板说明 */
		sub?: string;
	}
</script>

<script lang="ts" generics="T extends string">

	interface Props {
		options: Option<T>[];
		value: T | undefined;
		onchange: (value: T) => void;
		/** 无障碍名称（读屏用） */
		label: string;
		placeholder?: string;
		/** 左边的小图标（一个字符，如 ♪） */
		icon?: string;
		/** compact：顶栏用的矮版本，只显示 label */
		size?: 'normal' | 'compact';
	}
	let { options, value, onchange, label, placeholder = '请选择', icon, size = 'normal' }: Props = $props();

	const current = $derived(options.find((o) => o.value === value));
	let open = $state(false);
	let active = $state(0);
	let root = $state<HTMLDivElement>();
	let trigger = $state<HTMLButtonElement>();
	let list = $state<HTMLUListElement>();
	const uid = $props.id();

	function show() {
		active = Math.max(0, options.findIndex((o) => o.value === value));
		open = true;
		queueMicrotask(() => list?.children[active]?.scrollIntoView({ block: 'nearest' }));
	}
	function choose(i: number) {
		open = false;
		trigger?.focus();
		if (options[i] && options[i].value !== value) onchange(options[i].value);
	}
	function move(d: number) {
		active = Math.min(options.length - 1, Math.max(0, active + d));
		list?.children[active]?.scrollIntoView({ block: 'nearest' });
	}
	function onkeydown(e: KeyboardEvent) {
		if (!open) {
			if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
				e.preventDefault();
				show();
			}
			return;
		}
		if (e.key === 'ArrowDown') move(1);
		else if (e.key === 'ArrowUp') move(-1);
		else if (e.key === 'Home') move(-options.length);
		else if (e.key === 'End') move(options.length);
		else if (e.key === 'Enter' || e.key === ' ') choose(active);
		else if (e.key === 'Escape') open = false;
		else if (e.key === 'Tab') {
			open = false;
			return;
		} else return;
		e.preventDefault();
		e.stopPropagation();
	}

	// 点到外面就收起
	$effect(() => {
		if (!open) return;
		const off = (e: PointerEvent) => {
			if (root && !root.contains(e.target as Node)) open = false;
		};
		document.addEventListener('pointerdown', off, true);
		return () => document.removeEventListener('pointerdown', off, true);
	});
</script>

<div class={['sel', size]} bind:this={root}>
	<button
		bind:this={trigger}
		type="button"
		role="combobox"
		class={['trigger', open && 'open']}
		aria-haspopup="listbox"
		aria-expanded={open}
		aria-controls="{uid}-list"
		aria-label={label}
		aria-activedescendant={open ? `${uid}-${active}` : undefined}
		onclick={() => (open ? (open = false) : show())}
		{onkeydown}
	>
		{#if icon}<span class="icon" aria-hidden="true">{icon}</span>{/if}
		<span class="txt">
			<strong class={[!current && 'ph']}>{current?.label ?? placeholder}</strong>
			{#if current?.sub && size === 'normal'}<small>{current.sub}</small>{/if}
		</span>
		<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
	</button>
	{#if open}
		<ul bind:this={list} id="{uid}-list" class="opts" role="listbox" aria-label={label}>
			{#each options as o, i (o.value)}
				<!-- 键盘操作在触发按钮上（aria-activedescendant），列表项只处理鼠标 / 触摸 -->
				<!-- svelte-ignore a11y_click_events_have_key_events -->
				<li
					id="{uid}-{i}"
					role="option"
					aria-selected={o.value === value}
					class={[i === active && 'act', o.value === value && 'on']}
					onpointerenter={() => (active = i)}
					onpointerdown={(e) => e.preventDefault()}
					onclick={() => choose(i)}
				>
					<span class="txt">
						<strong>{o.label}</strong>
						{#if o.sub}<small>{o.sub}</small>{/if}
					</span>
					{#if o.value === value}<span class="tick" aria-hidden="true">✓</span>{/if}
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.sel {
		--sel-ink: var(--ink, #1f1b17);
		--sel-muted: #8a8277;
		--sel-line: var(--line, #d9d1c5);
		--sel-accent: var(--accent, #a33a2c);
		position: relative;
		min-width: 0;
	}
	.trigger {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 10px 14px;
		border: 1px solid var(--sel-line);
		border-radius: 12px;
		background: #fff;
		font: inherit;
		color: var(--sel-ink);
		text-align: left;
		cursor: pointer;
		transition: border-color 0.15s, box-shadow 0.15s;
	}
	.compact .trigger {
		gap: 8px;
		height: 36px;
		padding: 0 10px 0 14px;
		border-radius: 999px;
	}
	.trigger:hover,
	.trigger.open {
		border-color: var(--sel-ink);
	}
	.trigger:focus-visible {
		outline: none;
		border-color: var(--sel-accent);
		box-shadow: 0 0 0 3px rgba(163, 58, 44, 0.18);
	}
	.icon {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: #f6ece6;
		color: var(--sel-accent);
		font-size: 15px;
	}
	.compact .icon {
		width: 22px;
		height: 22px;
		font-size: 12px;
	}
	.txt {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}
	.txt strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 15px;
		font-weight: 500;
	}
	.compact .txt strong {
		font-size: 14px;
	}
	.txt strong.ph {
		color: var(--sel-muted);
		font-weight: 400;
	}
	.txt small {
		color: var(--sel-muted);
		font-size: 12px;
	}
	.chev {
		flex: none;
		width: 16px;
		height: 16px;
		color: var(--sel-muted);
		transition: transform 0.15s;
	}
	.trigger.open .chev {
		transform: rotate(180deg);
	}
	.opts {
		position: absolute;
		z-index: 20;
		top: calc(100% + 6px);
		left: 0;
		min-width: 100%;
		width: max-content;
		max-width: min(360px, calc(100vw - 32px));
		max-height: 300px;
		overflow: auto;
		box-sizing: border-box;
		margin: 0;
		padding: 6px;
		list-style: none;
		background: #fff;
		border: 1px solid #e6dfd4;
		border-radius: 12px;
		box-shadow: 0 12px 32px rgba(31, 27, 23, 0.14);
	}
	.opts li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 9px 12px;
		border-radius: 8px;
		cursor: pointer;
		color: var(--sel-ink);
	}
	.opts li.act {
		background: #f6f3ee;
	}
	.opts li.on strong {
		color: var(--sel-accent);
	}
	.tick {
		flex: none;
		color: var(--sel-accent);
		font-size: 14px;
	}
</style>
