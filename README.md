# izaanaamir.com

Personal site of Izaan Aamir, software engineer. Built with Astro (static output) and a single
Three.js particle scene. Deployed to Cloudflare.

## For Claude Code: integrating this into the existing repo

This project **replaces** the old Create React App site (React 18, react-scripts, EmailJS).

1. In the existing `izaanaamir` website repo, create a branch, e.g. `redesign-2026`.
2. Remove the old CRA app files (`src/`, `public/`, `package.json`, `package-lock.json`, and any
   CRA config). Keep `.git` and anything deployment-related you find, and tell the user what you
   kept or removed.
3. Copy everything from this zip into the repo root.
4. Run `npm install`, then `npm run build`. The build must finish with no errors and produce `dist/`.
5. Run `npm run preview` and check the page in a browser: particles load, theme toggle works
   (button, or press T), ⌘K opens quick actions, the job-description checker works with "Try a sample".
6. Commit and push the branch, then deploy (below). Do not delete the old EmailJS account or keys;
   the user can do that later.

## Deploying to Cloudflare

The domain izaanaamir.com is already on Cloudflare. Find out how the old site is deployed
(Cloudflare Pages project connected to GitHub, or a Worker) and keep using the same project:

- **Cloudflare Pages connected to GitHub:** set the build command to `npm run build`, the output
  directory to `dist`, and the Node version to 20 or later (environment variable `NODE_VERSION=20`).
  Pushing to the production branch deploys.
- **Cloudflare Workers (static assets):** `wrangler.jsonc` is included. Run `npx wrangler login`
  once, then `npm run deploy`. Attach the custom domain izaanaamir.com to the Worker in the dashboard
  if it is not already.

`public/_headers` sets long-lived caching for hashed assets. `404.astro` is served for unknown paths.

## Editing content

Almost everything lives in two files:

- `src/data/site.ts`: name, links, intro, metrics, jobs (summary, impact bullets, case study),
  skills (with "where I used it" notes and job-description match words), projects.
- `src/data/archs.ts`: the particle architecture drawn for each job (nodes, labels, connections).

The CV download is `public/izaan-aamir-cv.pdf`. Replace that file to update it.
The social preview image is `public/og.jpg` (1200 × 630).

## How the particles work

`src/scripts/scene.ts` holds one `THREE.Points` object. Every shape (the name, three architectures,
the skill word, the galaxy, "SAY HELLO") is stored as a GPU attribute, and the vertex shader blends
between two of them based on scroll position. Text shapes are sampled from real DOM text so particles
land exactly on the lettering. Three.js loads after first paint; without WebGL, or with reduced motion,
the page still works with solid text.

Sections that drive the scene carry `data-scene`, in order: hero, three job chapters, skills,
projects, contact. If you add or remove one, update `WIDE`, `NARROW`, `SCENE_NAMES` and `ORG_VARS`
in `scene.ts` to match.

## Commands

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Local dev server at localhost:4321   |
| `npm run build`   | Production build into `dist/`        |
| `npm run preview` | Serve the production build locally   |
| `npm run deploy`  | Build and deploy with Wrangler       |
