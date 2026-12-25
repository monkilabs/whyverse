---
id: matter.magnets
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Magnets

## Purpose

A visitor learns that magnetism comes from electrons that agree on a direction, that heat ends it, that a magnet always has two poles, and that the Earth is one too. In the minigame they turn a magnet until a compass needle beside it points where they want.

## Requirements

- MAG-1  The chapter has these stops, in this order: a crowd that agrees, never just one pole, why a nail sticks, we live on one.
- MAG-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- MAG-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- MAG-4  The needle follows the field of a small magnet: with the direction r from the magnet to the compass and the direction m of the magnet, it points along 3(m·r)r − m. All directions are in degrees clockwise from the top.
- MAG-5  A level is won when the magnet is at most 10 degrees away from the one position in which the needle points as wanted. Otherwise the hint is `right` when the shorter turn to it is clockwise, and `left` when it is not.
- MAG-6  Who can't see the picture hears where the compass is and where its needle should point. Where the needle really points is shown only after a check.

## Always true

- MAG-A1  Turning the magnet clockwise turns the needle anticlockwise.

## Stored data

Nothing. `learning.progress` keeps the stars.
