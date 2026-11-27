<script lang="ts">
	import { Card } from '@w1n-nz/ui';
	import type { Project } from './data';

	let { project }: { project: Project } = $props();
</script>

<Card title={project.title} href={project.url}>
	<p class="mt-2 text-muted">{project.summary}</p>
	<ul class="mt-3 flex flex-wrap gap-2 text-sm">
		{#each project.tags as tag (tag)}
			<li class="rounded-full border border-line px-2 py-0.5">{tag}</li>
		{/each}
	</ul>
</Card>
