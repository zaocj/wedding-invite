import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	compilerOptions: {
		// 强制 Svelte 5 runes 模式：写 export let / $: 会直接编译报错
		runes: true
	},
	kit: {
		adapter: adapter()
	}
};

export default config;
