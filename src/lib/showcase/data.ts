/**
 * Project data shared with other sites (such as the CV), built from the folders in `src/content/`.
 * Everything in this folder must work outside this app: relative imports only,
 * no `$app/*` or `$env`, and absolute URLs.
 */
import { parse } from 'yaml';

/** Where the project pages are published. */
const SITE = 'https://projects.w1n.nz';

const STATUSES = ['in progress', 'finished', 'paused'] as const;

export type Project = {
	/** The folder name in `src/content/`. */
	slug: string;
	title: string;
	summary: string;
	tags: string[];
	/** The project's page. */
	url: string;
	/** Image URL, bundled by whichever site imports this. */
	cover: string;
	/** `YYYY`, `YYYY-MM` or `YYYY-MM-DD`. */
	date: string;
	status: (typeof STATUSES)[number];
	/** Your part, for team projects. */
	role?: string;
	links: { label: string; href: string }[];
};

const writeups = import.meta.glob<string>('../../content/*/index.md', {
	eager: true,
	query: '?raw',
	import: 'default'
});

const covers = import.meta.glob<string>('../../content/*/cover.{jpg,jpeg,png,webp,svg}', {
	eager: true,
	import: 'default'
});

function fail(slug: string, problem: string): never {
	throw new Error(`src/content/${slug}: ${problem}`);
}

/** Reads the block between the `---` lines at the top of a writeup. */
function readFrontmatter(slug: string, markdown: string): Record<string, unknown> {
	const block = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown)?.[1];
	if (block === undefined) fail(slug, 'index.md must start with a block between two --- lines');

	let fields: unknown;
	try {
		fields = parse(block);
	} catch (error) {
		fail(slug, `could not read the card details: ${(error as Error).message}`);
	}
	if (!isMapping(fields)) fail(slug, 'the card details must be "name: value" lines');
	return fields;
}

function isMapping(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toProject(slug: string, fields: Record<string, unknown>): Project {
	/** A single value, as text. Empty if the field is missing. */
	function text(name: string): string {
		const value = fields[name] ?? '';
		if (typeof value !== 'string' && typeof value !== 'number') {
			fail(slug, `"${name}" must be plain text`);
		}
		return String(value).trim();
	}

	function required(name: string): string {
		return text(name) || fail(slug, `"${name}" is missing`);
	}

	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
		fail(slug, 'folder names may only use lower-case letters, numbers and hyphens');
	}

	const date = required('date');
	if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(date)) {
		fail(slug, '"date" must look like 2026, 2026-11 or 2026-11-30');
	}

	const written = required('status');
	const status =
		STATUSES.find((option) => option === written) ??
		fail(slug, `"status" must be one of: ${STATUSES.join(', ')}`);

	const tags = fields.tags ?? [];
	if (!Array.isArray(tags)) fail(slug, '"tags" must be a list, like [rockets, hardware]');

	const links = fields.links ?? {};
	if (!isMapping(links)) fail(slug, '"links" must be "Label: https://..." lines');

	const cover = Object.entries(covers).find(([path]) =>
		path.startsWith(`../../content/${slug}/cover.`)
	)?.[1];
	if (!cover) fail(slug, 'add a cover image named cover.jpg, .jpeg, .png, .webp or .svg');

	return {
		slug,
		title: required('title'),
		summary: required('summary'),
		tags: [...new Set(tags.map(String))],
		url: `${SITE}/${slug}/`,
		cover,
		date,
		status,
		role: text('role') || undefined,
		links: Object.entries(links).map(([label, href]) => {
			if (typeof href !== 'string' || !/^https?:\/\//.test(href)) {
				fail(slug, `link "${label}" must be a full address starting with https://`);
			}
			return { label, href };
		})
	};
}

/** Newest first. */
export const projects: Project[] = Object.entries(writeups)
	.map(([path, markdown]) => {
		const slug = path.split('/').at(-2)!;
		return toProject(slug, readFrontmatter(slug, markdown));
	})
	.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
