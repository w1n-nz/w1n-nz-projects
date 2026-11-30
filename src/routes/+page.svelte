<script lang="ts">
	import { resolve } from '$app/paths';
	import { ProjectCard } from '#lib/showcase/components.ts';
	import { projects } from '#lib/showcase/data.ts';
</script>

<svelte:head>
	<title>Projects · w1n.nz</title>
</svelte:head>

<main class="mx-auto max-w-3xl p-6 text-ink">
	<h1 class="text-2xl font-bold">Projects</h1>
	<div class="mt-6 grid items-start gap-4 sm:grid-cols-2">
		{#each projects as project (project.slug)}
			<ProjectCard {project} href="{resolve('/[slug]', { slug: project.slug })}/" />
		{/each}
	</div>
</main>
