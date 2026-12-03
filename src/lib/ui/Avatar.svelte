<!-- 圆形文字头像：取姓名第一个字，底色按 uid 在几种柔和的颜色里挑 -->
<script lang="ts">
	let { name, uid, size = 32 }: { name: string; uid: number; size?: number } = $props();

	const COLORS = [
		['#f6e3dc', '#a33a2c'],
		['#e7ecdf', '#4f6b3a'],
		['#e3e8f1', '#3d5a8a'],
		['#f3ead6', '#8a6420'],
		['#ece3f0', '#6c4580'],
		['#dfeeee', '#2f6f6c']
	];
	const c = $derived(COLORS[Math.abs(uid) % COLORS.length]);
	const ch = $derived([...(name.trim() || '?')][0].toUpperCase());
</script>

<span class="av" style:width="{size}px" style:height="{size}px" style:font-size="{Math.round(size * 0.44)}px" style:background={c[0]} style:color={c[1]} aria-hidden="true">{ch}</span>

<style>
	.av {
		flex: none;
		display: inline-grid;
		place-items: center;
		border-radius: 50%;
		font-family: 'Noto Serif SC', 'Songti SC', serif;
		font-weight: 700;
		line-height: 1;
		user-select: none;
	}
</style>
