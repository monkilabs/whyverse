# The brand

<img src="../site/share.jpg" alt="Whyverse, science you can touch. Beside the name, the Earth at night with the Sun behind its shoulder, and the Moon below it. Together they make a question mark." width="720">

## The name

**Whyverse**: a universe of whys. It is one word with a capital W, the same in every language, and Czech doesn't decline it: *na Whyverse*. It stands for the whole family. Each site in it is a **journey** with a name of its own that is translated, such as Universe (Vesmír).

- The public address is <https://whyverse.org>.
- The line below the name is "Science you can touch", in Czech "Věda na dosah".

## The sign

A question mark, made of a world with the Sun behind its shoulder and of its moon.

| Where | What to use |
|---|---|
| On a page of a site | `Sign` and `Brand` in `packages/story/src/Brand.tsx` |
| On its own, on something dark | `site/brand/sign.svg` |
| Where we don't control the ground: a tab, a home screen | `site/icon.svg`, `icon-48.png`, `apple-touch-icon.png` |
| Large, as a picture | `site/brand/world.webp` |
| When somebody shares a link | `site/share.jpg`, 1200 × 630 |

The shape and its measures are in `packages/story/src/brand.json`. After a change there, `node scripts/make-brand.mjs` draws all the files again.

- Leave as much room around it as its moon is wide.
- Below 20 pixels it needs its dark ground.
- Don't turn it, mirror it or take the moon away: then it no longer asks.
- On a page it may move in one way: the Sun goes once around the world.

A journey has a smaller sign, drawn with the same two colours: a sand body and mint lines, in a box of 64, without a ground (`apps/<site>/public/sign.svg`).

## The wordmark

*Why*verse: Spectral Light, with "Why" in italics, set as text and not as a picture. Only at the end of a page, where it is as wide as the page, it is a shape: `scripts/make-word.py` draws it in `packages/story/src/word.json`. In sand, never in amber. Wherever it is a link, it is labelled "Whyverse", because some screen readers stop where the italics end.

## Colours and type

They are the ones of all pages: [ADR 5](architecture/adr-0005-one-look.md) and `packages/story/src/styles/base.css`.

| Colour | Value | What for |
|---|---|---|
| Ink | `#001219` | The ground |
| Night | `#0b3a45` | The dark side of the sign, and nothing else |
| Sand | `#e9d8a6` | Names, headings, the lit side of the sign |
| Mint | `#94d2bd` | The moon, and what matters in a sentence |
| Amber | `#ee9b00` | What can be pressed. So it is never part of the sign |

Spectral for names and reading, Karla for controls and small texts.

## Who makes it

The footer of every page has the year and the logo of [MonkiLabs](https://monkilabs.dev), in one colour. Its shape is in `packages/story/src/brand.json` too, under `maker`.

## The voice

A curious adult who tells another one something they have just understood. It asks before it answers, says how we know, and says so when nobody does. [translation-style.md](translation-style.md) has the rules.

## Credits

The large picture is drawn from the maps of the Earth and the Moon by [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). A page that shows it names them.

The [licences of the repository](../README.md#licence) let anyone reuse the code, the words and the pictures, but not the names, the sign and the logo.
