import adapterAuto from '@sveltejs/adapter-auto';
import adapterStatic from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const isPlaygroundBuild = process.env.BUILD_PLAYGROUND === '1';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: isPlaygroundBuild
			? adapterStatic({
					pages: 'build-playground',
					assets: 'build-playground',
					fallback: '404.html',
					strict: false,
				})
			: adapterAuto(),
		// Deployed at https://hiai.gg/ui (override with PUBLIC_BASE_PATH if mounted elsewhere)
		paths: { base: process.env.PUBLIC_BASE_PATH ?? '/ui' },
	},
};

export default config;
