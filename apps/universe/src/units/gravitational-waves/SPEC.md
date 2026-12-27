---
id: universe.gravitational-waves
risk: standard
owner: etylsarin
depends_on: [stage.view, story.chapter, story.lab, ui.components]
---

# Gravitational waves

## Purpose

A visitor learns that space itself can shake, and how people measure it: fast waves with light on the ground, the slowest ones with pulsars, and those in between, from the 2030s on, with spacecraft. In the minigame they do what the scientists at LIGO do: find the pair of black holes whose chirp fits the measured one.

## Requirements

- WAVE-1  The chapter has these stops, in this order: ripples, a pair, the detectors, what we have caught, the pulsars, the detector in space.
- WAVE-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- WAVE-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- WAVE-4  A chirp gets faster and louder until the crash. A tenth of the time shown later, less than a tenth of the loudness is left.
- WAVE-5  Of two pairs, the lighter one makes the higher tone.
- WAVE-6  A near pair is louder, and its tone is the same.
- WAVE-7  A level is won when the mass is within 7% and the nearness within 20% of the hidden pair. A wrong mass comes first and gives `heavier` or `lighter`, the way the visitor has to go; then a wrong nearness gives `louder` or `quieter`.
- WAVE-8  What the detector wrote down is the same on every visit. In the levels without a rumble, it is exactly the chirp of the hidden pair.
- WAVE-9  The visitor can hear the two waves, and only when they press for it.
