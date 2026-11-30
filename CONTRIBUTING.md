# Contributing to Offset UI

Thanks for helping. Small, focused pull requests are easiest to review.

## Set up

```bash
npm install
npm run dev
```

Before opening a pull request, run `npm run typecheck`, `npm run lint` and `npm run build`. CI runs the same checks.

## Adding a component

- One component per file: `components/ui/<kebab-name>.tsx`. Add `"use client"` only if it uses state, effects, refs or events.
- Keep the props API small: expose only what a user would change, keep sizes and timings as constants, and take colours through one `colors` prop. Every prop has a default, so the component works with none. Accept `className`, merged with `cn()`, when the size depends on the container.
- Start the file with the two-line MIT notice (`SPDX-License-Identifier` and the copyright line). Copy it from any existing component, above `"use client"`.
- Export the prop types.
- Keyboard accessible, visible focus ring, semantic HTML, and respect `prefers-reduced-motion`. Check text contrast against WCAG AA.
- Dependencies stay at `motion`, `clsx` and `tailwind-merge`. Open an issue before adding another.
- Add a demo page at `app/preview/<kebab-name>/page.tsx` and an entry at the top of `ENTRIES` in `lib/registry.ts` (the site lists components in that order, newest first) with a short usage example and a one-line `propDocs` description for every prop. The build fails if `propDocs` names a prop that does not exist.
- Add a row to the component table in `README.md` and a line to `CHANGELOG.md`.
- Artwork goes in `public/<kebab-name>/`. Only submit images you have the right to share under the MIT licence.

## Keeping the code untangled

- One place per fact: routes in `lib/routes.ts`, links in `lib/site.ts`, the component list in `lib/registry.ts`. Do not repeat paths, URLs or commands by hand.
- Reuse the shared docs pieces (`NewBadge`, `SmartLink`, `useFlash`, the `focus-ring` utility) before adding a new one.
- Delete dead code and unused options in the same change that makes them unused.
- Comment only what the code cannot say, such as a third-party quirk. Do not restate the code.
- Card thumbnails are generated: run `npm run thumbnails -- http://localhost:3000` against a running site after adding or changing a demo page, and commit the new `public/thumbnails/<slug>.webp`. It needs Chrome or Edge (set `CHROME` to its path if it is not found).
- The home page crowd is generated: change `scripts/build-crowd.mjs` and run `npm run crowd -- <Open Peeps Bust folder>`.

## Reporting bugs and requesting components

Use the issue templates. For bugs, include the browser, what you expected and what happened.

## Code of conduct

Please follow our [Code of Conduct](CODE_OF_CONDUCT.md). For security issues, see [SECURITY.md](SECURITY.md).
