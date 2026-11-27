/**
 * Project data shared with other sites (such as the CV).
 * Everything in this folder must work outside this app: relative imports only,
 * no `$app/*` or `$env`, and absolute URLs.
 */
export type Project = {
	/** Unique, URL-safe identifier. */
	slug: string;
	title: string;
	summary: string;
	tags: string[];
	url: string;
};

export const projects: Project[] = [
	{
		slug: 'w1n-nz',
		title: 'w1n.nz',
		summary: 'Placeholder entry: this website, built from three linked repos.',
		tags: ['SvelteKit', 'TypeScript', 'Tailwind CSS'],
		url: 'https://w1n.nz'
	}
];
