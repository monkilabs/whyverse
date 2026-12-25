# ADR 5: One look for all sites

Date: 2026-12-23 · Status: accepted

## Context

The first version had a colour and a typeface for every mood: four font families, a palette per stop, speech bubbles and a mascot. It looked like a page for small children, it was hard to see what could be pressed, and every new chapter had to invent its own look.

## Decision

- **Two font families.** Spectral for headings and reading, Karla for controls and small texts. Everything else is weight, size and italics.
- **One palette,** "Ocean Sunset" from coolors.co, in `packages/story/src/styles/base.css`. It runs from cold to hot, like the light of the things that the sites are about. The pages use its cold half.
- **Amber can be pressed.** Nothing else on a page is amber. Links in a text are underlined as well, so that nobody depends on the colour.
- **The header stays,** with the way home, the chapters and, in a chapter, its stops by name.
- **The page moves with the visitor.** It scrolls freely, and when they stop close to the start of a section, it eases the rest of the way (since 24 December 2026; before that it never moved by itself). Not the browser's own scroll snapping: that one also pulls back somebody who is leaving a section.
- **On a phone the words slide over the picture** (since 25 December 2026). Before that, the picture was pinned to the upper half and the words moved only below it, so half of the screen was all there was to scroll. Now each stop brings its picture along, and its words cover it on their way up.
- **On a touch screen the part below the header scrolls, not the page.** Phone browsers show the page through their address bar. A page that scrolls runs on up there, above a header that is fixed to the top. The price is that the address bar doesn't shrink while somebody scrolls.
- **Detailed pictures.** Light, surfaces and materials are calculated for each pixel in `packages/stage`. In a scene, a colour is there because the thing has it, or to tell two kinds of things apart.
- **The voice is an adult's.** `docs/translation-style.md` says how.

## What we rejected

- **A colour per chapter.** It says nothing a title doesn't say, and it takes away the one colour that means "press here".
- **A third font for remarks.** Italics do the same.
- **Pictures or videos from elsewhere.** They can't be turned, pressed or changed with a dial, and each one brings a licence.

## Consequences

- A new chapter needs no decisions about its look, only about its pictures.
- The scenes ask more of a graphics card. The stage lowers the resolution when frames are slow, and the stills carry the page where there is no 3D.
