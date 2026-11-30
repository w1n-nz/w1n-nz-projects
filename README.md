# w1n-nz-projects

A personal website to promote my projects and hobbies.

**Live:** [projects.w1n.nz](https://projects.w1n.nz) · **Dev:** [projects.dev.w1n.nz](https://projects.dev.w1n.nz)

## About

The home for my projects and hobbies, built to link out to each project's own `*.w1n.nz` site.

## Stack

- [SvelteKit](https://svelte.dev/docs/kit) with `adapter-static` (prerendered, no server), Svelte 5 and TypeScript
- [Tailwind CSS](https://tailwindcss.com) 4 and [mdsvex](https://mdsvex.pngwn.io) for Markdown pages
- The Node version is in `.nvmrc`

## Getting started

```sh
npm ci
npm run dev           # local dev server
npm run build:site    # static site in build/
```

Other scripts: `npm run preview`, `npm run check`, `npm run lint` and `npm run format`.

The script is `build:site`, not `build`, because other repos install this one as a package.

## Adding a project

Each project is a folder in `src/content/` holding `index.md`, a cover image and a `static/` folder for anything the story
uses. Start from `src/content/_template.md`.

## Development

Work on `dev`: every push updates the dev URL above. Open a pull request from `dev` into `main` to publish. `main` only
accepts pull requests (merge commits), and CI (`.github/workflows/ci.yml`) builds the site on each one.

## Deployment

Pushes to `main` and `dev` deploy to the w1n.nz server with GitHub Actions (`.github/workflows/deploy.yaml`), set up with
`newsite adopt` from [w1n-nz-maintenance](https://github.com/w1n-nz/w1n-nz-maintenance). The workflow is written out in this
repo because a public repo can't call the reusable workflows in a private one.

## License

[MIT](LICENSE) © 2026 w1n-nz
