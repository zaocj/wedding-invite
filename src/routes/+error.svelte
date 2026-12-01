<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status}</title></svelte:head>

<div class="err">
	<h1>{page.status}</h1>
	<p>{page.error?.message}</p>
</div>

<style>
	.err { min-height: 100vh; display: grid; place-content: center; text-align: center; font-family: 'Songti SC', serif; color: #3a322b; background: #f7f0e4; }
	h1 { font-size: 64px; margin: 0; }
</style>
