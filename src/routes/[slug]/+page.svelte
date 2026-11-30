<script lang="ts">
	import 'prismjs/themes/prism-tomorrow.css';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let project = $derived(data.project);
</script>

<svelte:head>
	<title>{project.title} · w1n.nz</title>
	<meta name="description" content={project.summary} />
</svelte:head>

<main class="mx-auto max-w-3xl p-6 text-ink">
	<a class="text-brand hover:underline" href={resolve('/')}>All projects</a>

	<header>
		<h1 class="mt-4 text-3xl font-bold">{project.title}</h1>
		<ul class="mt-3 flex flex-wrap gap-2 text-sm">
			{#each project.tags as tag (tag)}
				<li class="rounded-full border border-line px-2 py-0.5">{tag}</li>
			{/each}
		</ul>
		<p class="mt-3 text-lg text-muted">{project.summary}</p>
		<img class="mt-4 aspect-video w-full rounded-card object-cover" src={project.cover} alt="" />
		<dl class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
			<div class="flex gap-2">
				<dt class="text-muted">Date</dt>
				<dd>{project.date}</dd>
			</div>
			<div class="flex gap-2">
				<dt class="text-muted">Status</dt>
				<dd>{project.status}</dd>
			</div>
			{#if project.role}
				<div class="flex gap-2">
					<dt class="text-muted">Role</dt>
					<dd>{project.role}</dd>
				</div>
			{/if}
		</dl>
		{#if project.links.length}
			<ul class="mt-3 flex flex-wrap gap-4">
				{#each project.links as link (link.label)}
					<li>
						<a class="text-brand hover:underline" href={link.href} rel="external">{link.label}</a>
					</li>
				{/each}
			</ul>
		{/if}
	</header>

	<article
		class="prose mt-8 max-w-none [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full"
	>
		<data.Writeup />
	</article>
</main>
