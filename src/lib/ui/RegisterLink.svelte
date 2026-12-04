<!--
  「注册」入口：现在不开放自助注册，点了弹出微信二维码（ContactQr），让对方扫码联系站长开通账号。
  没有 JS 时就是普通链接，去 /register（页面同样只显示二维码）。
  账号由站长用 scripts/create-user.js 建。
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import ContactQr from './ContactQr.svelte';

	interface Props {
		class?: string;
		children: Snippet;
	}
	let { class: cls = '', children }: Props = $props();

	let dialog = $state<HTMLDialogElement>();
	const uid = $props.id();
	const titleId = `rq-${uid}`;

	function open(e: MouseEvent) {
		// 新标签页打开等组合键交给浏览器
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || !dialog?.showModal) return;
		e.preventDefault();
		dialog.showModal();
	}
	/** 点遮罩（dialog 本身，而不是里面的卡片）关闭 */
	function backdrop(e: MouseEvent) {
		if (e.target === dialog) dialog?.close();
	}
</script>

<a class={cls} href="/register" onclick={open}>{@render children()}</a>

<dialog bind:this={dialog} class="rq" aria-labelledby={titleId} onclick={backdrop}>
	<div class="box">
		<button class="x" type="button" aria-label="关闭" onclick={() => dialog?.close()}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
		</button>
		<ContactQr {titleId} />
	</div>
</dialog>

<style>
	.rq {
		box-sizing: border-box;
		width: min(360px, calc(100vw - 32px));
		max-height: calc(100dvh - 32px);
		padding: 0;
		border: 0;
		border-radius: 18px;
		background: #fff;
		box-shadow: 0 24px 60px rgba(31, 27, 23, 0.22);
		font-family: -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
		letter-spacing: normal;
		text-align: left;
	}
	.rq::backdrop {
		background: rgba(31, 27, 23, 0.45);
	}
	.rq[open] {
		animation: rq-in 0.18s ease-out;
	}
	@keyframes rq-in {
		from {
			opacity: 0;
			transform: translateY(8px) scale(0.98);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rq[open] {
			animation: none;
		}
	}
	.box {
		position: relative;
		padding: 36px 28px 28px;
	}
	.x {
		position: absolute;
		top: 10px;
		right: 10px;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: #6f655b;
		cursor: pointer;
	}
	.x:hover {
		background: #f3efe8;
		color: #1f1b17;
	}
	.x svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
	}
	@media (max-width: 640px) {
		.box {
			padding: 32px 20px 24px;
		}
	}
</style>
