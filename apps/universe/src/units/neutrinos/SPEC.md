---
id: universe.neutrinos
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Neutrinos

## Purpose

A visitor meets the particles that fly through everything, learns what they tell about the Sun and about faraway galaxies, and sees how a block of ice became a telescope. In the minigame they find out from the flashes in the ice where a neutrino came from.

## Requirements

- NEUT-1  The chapter has these stops, in this order: right through you, from the heart of the Sun, changed on the way, a telescope made of ice, messages from afar.
- NEUT-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site. That NGC 1068 sends neutrinos is marked as open.
- NEUT-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- NEUT-4  A level is won when the arrow is at most 10 degrees off. When the arrow lies on the right line but the wrong way round, again to 10 degrees, the hint is `back`. Otherwise it is `right` when the shorter turn to the answer is clockwise, and `left` when it is not.
- NEUT-5  The flashes tell the answer: the first ones lie on the side the neutrino came from, and the last ones on the other side. The first is at time 0 and the last at time 1.
- NEUT-6  Only level `noise` has sensors that flash by themselves, and none of them stands where the light of the neutrino came. Level `faint` has fewer flashes than any other.
- NEUT-7  Who can't see the picture hears on which side the first flash was, and on which the last.

## Always true

- NEUT-A1  The hint always shortens the way: whoever turns the arrow by 5 degrees in the direction of `right` or `left`, again and again, wins in at most 36 turns.

## Stored data

Nothing. `learning.progress` keeps the stars.
