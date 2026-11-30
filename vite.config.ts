import { mdsvex } from 'mdsvex';
import { enhancedImages } from '@sveltejs/enhanced-img';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { writeupEmbeds } from './writeup-embeds.js';

export default defineConfig({
	plugins: [
		enhancedImages(),
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				// mdsvex turns a writeup's card details into a `context="module"` script.
				warningFilter: ({ code, filename }) =>
					!(code === 'script_context_deprecated' && filename?.endsWith('.md'))
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter(),
			preprocess: [mdsvex({ extensions: ['.svx', '.md'], remarkPlugins: [writeupEmbeds] })],
			extensions: ['.svelte', '.svx', '.md']
		})
	],
	// @w1n-nz packages ship source, and `npm run link:local` symlinks them from sibling folders.
	resolve: { dedupe: ['svelte', '@sveltejs/kit', '@w1n-nz/ui'] },
	ssr: { noExternal: [/^@w1n-nz\//] },
	server: { fs: { allow: ['../ui'] } }
});
