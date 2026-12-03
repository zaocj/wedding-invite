import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// @jsquash/webp 用 new URL('*.wasm', import.meta.url) 加载 wasm，预构建会把路径弄丢，开发时要排除
	optimizeDeps: { exclude: ['@jsquash/webp'] }
});
