/**
 * Remark plugin for the writeups in `src/content/<project>/index.md`:
 *
 * - `![alt](static/photo.jpg)` imports the image, so the build includes it
 * - `![alt](static/clip.mp4)` does the same and shows a video player
 * - `[label](static/part.stl)` becomes a download
 * - a code fence opened with `cpp file=static/main.cpp lines=10-30` is filled from that file
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The parts of a Markdown syntax tree node used here.
 * @typedef {object} Node
 * @property {string} type
 * @property {Node[]} [children]
 * @property {string} [url]
 * @property {string | null} [alt]
 * @property {string | null} [title]
 * @property {string | null} [lang]
 * @property {string | null} [meta]
 * @property {string} [value]
 */

/** Not a web address, a site path or an anchor, so it points to a file next to the writeup. */
const isRelative = (/** @type {string} */ url) => !/^([a-z][a-z0-9+.-]*:|\/|#|$)/i.test(url);

const isVideo = (/** @type {string} */ url) => /\.(mp4|webm)$/i.test(url);

/** The image plugin re-compresses these if their import has a query, which stops GIFs moving. */
const isPhoto = (/** @type {string} */ url) => /\.(avif|gif|heif|jpe?g|png|tiff|webp)$/i.test(url);

/** Makes text safe inside a quoted attribute in Svelte markup. */
const attribute = (/** @type {string} */ text) =>
	text.replace(/[&"<>{}]/g, (character) => `&#${character.charCodeAt(0)};`);

/**
 * Replaces the contents of a code fence that has `file=` with the file, or part of it.
 * @param {Node} node
 * @param {string} folder The writeup's folder.
 */
function fillFromFile(node, folder) {
	const info = `${node.lang ?? ''} ${node.meta ?? ''}`;
	const source = /(?:^|\s)file=(\S+)/.exec(info)?.[1];
	if (!source) return;

	const target = path.resolve(folder, source);
	if (path.relative(folder, target).startsWith('..')) {
		throw new Error(`file=${source} is outside ${folder}`);
	}
	if (!existsSync(target)) throw new Error(`file=${source} does not exist in ${folder}`);

	let lines = readFileSync(target, 'utf8').replace(/\r\n/g, '\n').trimEnd().split('\n');

	const range = /(?:^|\s)lines=(\S+)/.exec(info)?.[1];
	if (range) {
		const [, first, last] = /^(\d+)-(\d+)$/.exec(range) ?? [];
		if (!(Number(first) >= 1 && Number(last) >= Number(first) && Number(last) <= lines.length)) {
			throw new Error(`lines=${range} does not fit ${source}, which has ${lines.length} lines`);
		}
		lines = lines.slice(Number(first) - 1, Number(last));
	}

	// Without a language the fence starts with `file=`, so use the file's extension.
	if (node.lang?.startsWith('file=')) node.lang = path.extname(target).slice(1);
	node.value = lines.join('\n');
}

export function writeupEmbeds() {
	/**
	 * @param {Node} tree
	 * @param {{ filename?: string }} file
	 */
	return (tree, file) => {
		const folder = path.dirname(file.filename ?? '');
		/** @type {string[]} */
		const imports = [];

		/**
		 * Adds an import for a file next to the writeup and returns the variable holding its URL.
		 * @param {string} url
		 * @param {string} query
		 */
		function importFile(url, query) {
			const name = `__embed${imports.length}`;
			const source = url.startsWith('.') ? url : `./${url}`;
			imports.push(`import ${name} from ${JSON.stringify(source + query)};`);
			return name;
		}

		/**
		 * @param {Node} node
		 * @returns {Node[]} What to put in place of the node.
		 */
		function transform(node) {
			if (node.children) node.children = node.children.flatMap(transform);
			const url = node.url ?? '';

			if (node.type === 'code') fillFromFile(node, folder);

			if (node.type === 'image' && isRelative(url)) {
				const source = importFile(url, '');
				const alt = attribute(node.alt ?? '');
				const title = node.title ? ` title="${attribute(node.title)}"` : '';
				const value = isVideo(url)
					? // Svelte asks every video for a captions track, which hobby clips will not have.
						`<!-- svelte-ignore a11y_media_has_caption -->\n<video src={${source}} aria-label="${alt}"${title} controls playsinline preload="metadata"></video>`
					: `<img src={${source}} alt="${alt}"${title} loading="lazy" />`;
				return [{ type: 'html', value }];
			}

			// Only files in `static/` are downloads, so links between pages are left alone.
			if (node.type === 'link' && isRelative(url) && /^(\.\/)?static\//.test(url)) {
				const source = importFile(url, isPhoto(url) ? '' : '?url&no-inline');
				const name = attribute(path.basename(url));
				return [
					{ type: 'html', value: `<a href={${source}} download="${name}">` },
					...(node.children ?? []),
					{ type: 'html', value: '</a>' }
				];
			}

			return [node];
		}

		transform(tree);
		if (!imports.length) return;

		// Svelte allows one script per component, so join the writeup's own script if it has one.
		const script = tree.children?.find(
			(node) =>
				node.type === 'html' && /^<script(?![^>]*(context=|\smodule))/.test(node.value ?? '')
		);
		if (script) {
			script.value = script.value?.replace(/^<script[^>]*>/, (tag) => [tag, ...imports].join('\n'));
		} else {
			tree.children?.push({ type: 'html', value: `<script>\n${imports.join('\n')}\n</script>` });
		}
	};
}
