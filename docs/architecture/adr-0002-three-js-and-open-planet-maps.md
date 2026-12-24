# ADR 2: Three.js, with openly licensed planet maps

Date: 2026-12-22 · Status: accepted

## Context

The site should look like real space, run on phones, and be free of licence problems.

## Decision

- Three.js through React Three Fiber draws the scenes.
- Planet surfaces are the maps by Solar System Scope, based on NASA imagery and licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `scripts/make-space-assets.py` resizes them, converts them to WebP, and makes a still picture of each planet from them. The home page names them, and `public/space/LICENSE.txt` says what we changed.
- Glow and air are drawn with small shaders instead of full-screen effects, which cost too much on phones.

## What we rejected

- **Video.** It can't be turned or explored, and every language would need its own.
- **Surfaces invented by code.** Cheap to load, but a made-up Earth or Jupiter would be wrong.

## Consequences

- The maps are about 1,600 pixels wide, so a very close view looks soft.
- The 3D code is large, so it loads after the page is readable.
