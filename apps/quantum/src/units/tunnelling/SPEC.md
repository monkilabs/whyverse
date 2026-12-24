---
id: quantum.tunnelling
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Through the wall

## Purpose

A visitor learns that a particle sometimes gets through a wall it can't climb, and that the Sun shines because of it. In the minigame they set a wall and an energy, and count who gets through.

## Requirements

- TUNNEL-1  The chapter has these stops, in this order: simply through, why the Sun shines, feeling atoms, large enough to hold.
- TUNNEL-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- TUNNEL-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- TUNNEL-4  The share that gets through follows the exact formula for an electron and a wall 1 eV high: 1 / (1 + sinh²(κd) / (4e(1 − e))), with κ = 5.123 √(1 − e) per nanometre, d the thickness and e the energy as a share of the wall's height.
- TUNNEL-5  Rounded to whole electrons, level `half` is won with 43 to 57 of a hundred, `energy` with 16 to 24, and `rare` with exactly one. So the hint never disagrees with the number on the picture. Otherwise the hint is `few` or `many`.
- TUNNEL-6  Level `energy` lets the visitor change only the energy.
- TUNNEL-7  How many got through is shown only after a check.

## Always true

- TUNNEL-A1  Through a thicker wall never go more. With more energy never go fewer.
- TUNNEL-A2  The share always lies between 0 and 1.
