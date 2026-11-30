import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import { projects } from '#lib/showcase/data.ts';
import type { EntryGenerator, PageLoad } from './$types';

const writeups = import.meta.glob<{ default: Component }>('/src/content/*/index.md');

/** Every page to prerender. */
export const entries: EntryGenerator = () => projects.map(({ slug }) => ({ slug }));

export const load: PageLoad = async ({ params }) => {
	const project = projects.find(({ slug }) => slug === params.slug);
	const writeup = writeups[`/src/content/${params.slug}/index.md`];
	if (!project || !writeup) error(404, 'Project not found');

	return { project, Writeup: (await writeup()).default };
};
