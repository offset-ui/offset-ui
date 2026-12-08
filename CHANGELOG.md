# Changelog

All notable changes are listed here, newest first.

## Unreleased

- Every rounded corner of 8px or more now uses one continuous (iOS-style) shape, built from `clip-path: shape()` and the exact Figma radius. It replaces `corner-shape` and the figma-squircle dependency. See the Rounded corners section in `CONTRIBUTING.md`.
- New component: Knit Image Loader (Winter Edition), a knitted loading card for AI image generation.
- New component: Hanging Profile Cards, profile cards on a real physics rope (needs `matter-js`).
- Every component file now starts with an MIT licence notice, and the install steps and Copy for AI prompt remind you to keep it.
- Added `BRAND.md`: the name, logo, brand files and website design are not covered by the MIT licence.

## 0.1.0

First public release.

- Components: Imposter Captcha, Memory Camera, Checklist, Proximity Scroll Indicator, Isometric Keyboard, Dynamic Metrics Chart, Share Panel, Grab Toggle.
- Docs site with a live preview, code and setup steps for every component.
