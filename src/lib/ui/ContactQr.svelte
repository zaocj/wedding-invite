<!--
  「暂不开放注册，扫码加微信开通账号」的内容块：/register 页面和注册弹窗（RegisterLink）共用。
  二维码图片是 static/contact/wechat-qr.png，换微信号时直接替换这张图。
-->
<script lang="ts">
	interface Props {
		/** 标题的标签：页面里用 h1，弹窗里用 h2 */
		heading?: 'h1' | 'h2';
		/** 给弹窗的 aria-labelledby 用 */
		titleId?: string;
	}
	let { heading = 'h2', titleId }: Props = $props();
</script>

<div class="cq">
	<svelte:element this={heading} class="t" id={titleId}>扫码联系我开通账号</svelte:element>
	<p class="lead">现在还没有开放自助注册。加我微信，我帮你开通账号，有问题也可以直接问我。</p>
	<img class="qr" src="/contact/wechat-qr.png" alt="微信二维码" width="240" height="240" />
	<p class="tip">用微信扫一扫；在手机微信里可以长按二维码识别</p>
</div>

<style>
	.cq {
		text-align: center;
		color: #1f1b17;
	}
	.t {
		margin: 0;
		font-family: 'Noto Serif SC', 'Songti SC', 'STSong', 'SimSun', serif;
		font-size: 24px;
		font-weight: 700;
		letter-spacing: 0.04em;
	}
	.lead {
		margin: 10px 0 20px;
		color: #5c534a;
		font-size: 14px;
		line-height: 1.7;
	}
	.qr {
		display: block;
		width: 240px;
		max-width: 100%;
		height: auto;
		margin: 0 auto;
		border: 1px solid #e6dfd4;
		border-radius: 12px;
		background: #fff;
	}
	.tip {
		margin: 14px 0 0;
		color: #6f655b;
		font-size: 13px;
	}
</style>
