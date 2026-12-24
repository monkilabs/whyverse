---
id: universe.stars
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Types of stars

## Purpose

A visitor learns that a star's mass decides everything: its colour, how long it shines, and how it ends. In the minigame they build stars and see for themselves.

## Requirements

- STAR-1  The chapter has these stops, in this order: the cradle, the colours, red dwarfs, red giants, supernovas, neutron stars.
- STAR-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- STAR-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- STAR-4  The lighter a star is, the cooler and redder it is and the longer it lives. A star like the Sun has about 5,500 °C and lives about 10 billion years.
- STAR-5  A star lighter than 8 Suns ends as a white dwarf, one from 8 to 20 Suns as a neutron star, and a heavier one as a black hole.
- STAR-6  Level `old` is won by a star that lives longer than 100 billion years. Otherwise the hint is `short`.
- STAR-7  Level `blue` is won by a star hotter than 10,000 °C that lives at least 100 million years. Too cool: `cool`. Hot, but gone too soon: `short`.
- STAR-8  Level `pulsar` is won by a star that ends as a neutron star. Otherwise the hint says `light` or `heavy`.
- STAR-10  How hot the star is, how long it lives and how it ends are said only when the visitor checks. Before that they see its colour and its size.
- STAR-9  Level `hole` is won by a star that ends as a black hole. Otherwise the hint says what it became: `light` for a white dwarf, `neutron` for a neutron star.

## Always true

- STAR-A1  Of two stars, the heavier one is never cooler, never lives longer and is never smaller.
