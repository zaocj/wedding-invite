<!--
  登录 / 注册表单（两页共用；注册现在不开放，/register 不再用它，「注册一个」点了弹出微信二维码）。普通表单 POST，不依赖 JS；有 JS 时用 enhance 不刷新整页。
-->
<script lang="ts">
	import { enhance } from '$app/forms';
	import RegisterLink from './RegisterLink.svelte';

	interface Props {
		mode: 'login' | 'register';
		/** 登录后跳回的地址 */
		next: string;
		/** 表单动作返回的错误 */
		form: { message?: string; username?: string } | null;
	}
	let { mode, next, form }: Props = $props();

	let busy = $state(false);
	/** 小眼睛：两个密码框一起切换明文 / 密文 */
	let show = $state(false);
	const isLogin = $derived(mode === 'login');
	const q = $derived(next && next !== '/me' ? `?next=${encodeURIComponent(next)}` : '');
</script>

<div class="card">
	<h1>{isLogin ? '登录' : '注册账号'}</h1>
	<p class="lead">{isLogin ? '登录后可以做请帖，也能找回你做过的每一份。' : '用一个账号保存你做的请帖，换手机、换电脑都能接着改。'}</p>

	<form
		method="POST"
		use:enhance={() => {
			busy = true;
			return async ({ update }) => {
				await update({ reset: false });
				busy = false;
			};
		}}
	>
		<input type="hidden" name="next" value={next} />
		<label class="f">
			<span>账号</span>
			<input
				name="username"
				value={form?.username ?? ''}
				autocomplete="username"
				autocapitalize="off"
				spellcheck="false"
				maxlength="20"
				placeholder={isLogin ? '你的账号' : '字母、数字或下划线，3–20 位'}
				required
			/>
		</label>
		<div class="f">
			<label for="af-password">密码</label>
			<div class="pw">
				<input
					id="af-password"
					name="password"
					type={show ? 'text' : 'password'}
					autocomplete={isLogin ? 'current-password' : 'new-password'}
					autocapitalize="off"
					spellcheck="false"
					minlength="6"
					maxlength="64"
					placeholder={isLogin ? '' : '至少 6 位'}
					required
				/>
				<button
					class="eye"
					type="button"
					aria-label={show ? '隐藏密码' : '显示密码'}
					aria-pressed={show}
					title={show ? '隐藏密码' : '显示密码'}
					onclick={() => (show = !show)}
				>
					{#if show}
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
					{:else}
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.9 3.8M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" /></svg>
					{/if}
				</button>
			</div>
		</div>
		{#if !isLogin}
			<label class="f">
				<span>再输一次密码</span>
				<input name="password2" type={show ? 'text' : 'password'} autocomplete="new-password" autocapitalize="off" spellcheck="false" minlength="6" maxlength="64" required />
			</label>
		{/if}
		{#if form?.message}<p class="err" role="alert">{form.message}</p>{/if}
		<button class="submit" type="submit" disabled={busy}>{busy ? '请稍候…' : isLogin ? '登录' : '注册并登录'}</button>
	</form>

	<p class="switch">
		{#if isLogin}还没有账号？<RegisterLink>注册一个</RegisterLink>{:else}已经有账号了？<a href="/login{q}">去登录</a>{/if}
	</p>
</div>

<style>
	.card {
		padding: 40px 36px 32px;
		background: #fff;
		border: 1px solid var(--rule);
		border-radius: 18px;
	}
	h1 {
		margin: 0;
		font-family: var(--serif);
		font-size: 28px;
		font-weight: 700;
		letter-spacing: 0.04em;
	}
	.lead {
		margin: 10px 0 28px;
		color: var(--body);
		font-size: 14px;
		line-height: 1.7;
	}
	form {
		display: grid;
		gap: 16px;
	}
	.f {
		display: grid;
		gap: 6px;
	}
	.f span,
	.f > label {
		font-size: 13px;
		color: var(--muted);
	}
	input {
		box-sizing: border-box;
		width: 100%;
		height: 44px;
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
	.pw {
		position: relative;
	}
	.pw input {
		padding-right: 46px;
	}
	.eye {
		position: absolute;
		top: 0;
		right: 0;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--muted);
		cursor: pointer;
	}
	.eye:hover {
		color: var(--ink);
	}
	.eye:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -6px;
		border-radius: 10px;
	}
	.eye svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.err {
		margin: 0;
		color: #c0392b;
		font-size: 14px;
	}
	.submit {
		height: 46px;
		margin-top: 4px;
		border: 0;
		border-radius: 999px;
		background: var(--ink);
		color: #fff;
		font: inherit;
		font-size: 16px;
		cursor: pointer;
	}
	.submit:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.switch {
		margin: 22px 0 0;
		text-align: center;
		color: var(--muted);
		font-size: 14px;
	}
	.switch :global(a) {
		color: var(--accent);
	}
	@media (max-width: 640px) {
		.card {
			padding: 28px 20px 24px;
		}
	}
</style>
