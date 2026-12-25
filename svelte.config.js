import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter(),
		// Deployed at https://hiai.gg/ui (override with PUBLIC_BASE_PATH if mounted elsewhere)
		paths: { base: process.env.PUBLIC_BASE_PATH ?? '/ui' },
	},
};

export default config;
