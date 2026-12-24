---
id: quantum.light
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Atoms and light

## Purpose

A visitor learns that light comes in portions and that atoms take only the right ones, which is where colours come from. In the minigame they hit the energy steps of a real hydrogen atom.

## Requirements

- LIGHT-1  The chapter has these stops, in this order: drops of light, colours and energy, the ladder, the laser.
- LIGHT-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- LIGHT-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- LIGHT-4  The steps of hydrogen lie at 13.6 × (1 − 1/n²) eV above the lowest one, rounded to a tenth: 0, 10.2, 12.1, 12.8 and 13.1. From 13.6 on, the electron is free. The picture says how deep each step lies below that, from −13.6 up to 0, and not how much a jump takes: that is for the visitor to find out.
- LIGHT-5  A photon lifts the electron only when its energy is exactly the distance to a higher step, to a tenth of an eV, or enough to set it free. Any other flies past.
- LIGHT-6  Level `first` goes from step 1 to 2, `two` from 1 to 3, `red` from 2 to 3, and `out` from 1 out of the atom.
- LIGHT-7  A photon that flies past gives `weak` when it has less energy than the level needs and `strong` when it has more. One that lifts the electron to a wrong step gives `other`, and one that sets it free by mistake gives `gone`.
