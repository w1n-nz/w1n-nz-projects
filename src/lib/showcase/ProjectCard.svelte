<script lang="ts">
	import { Card } from '@w1n-nz/ui';
	import type { Project } from './data';

	type Props = {
		project: Project;
		/** Overrides where the title links to, so the projects site can use local links. */
		href?: string;
	};

	let { project, href = project.url }: Props = $props();
</script>

<Card title={project.title} {href}>
	<img
		class="mt-3 aspect-video w-full rounded-card object-cover"
		src={project.cover}
		alt=""
		loading="lazy"
	/>
	<p class="mt-3 text-muted">{project.summary}</p>
	<ul class="mt-3 flex flex-wrap gap-2 text-sm">
		{#each project.tags as tag (tag)}
			<li class="rounded-full border border-line px-2 py-0.5">{tag}</li>
		{/each}
	</ul>
</Card>
