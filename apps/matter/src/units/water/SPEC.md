---
id: matter.water
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Ice, water, steam

## Purpose

A visitor learns why ice floats, where the heat goes while ice melts and water boils, and that there are many kinds of ice. In the minigame they work out how much energy each step takes.

## Requirements

- WATER-1  The chapter has these stops, in this order: ice floats, at arm’s length, the long goodbye, twenty kinds of ice.
- WATER-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site. Why hot water sometimes freezes first, and what the ice inside Uranus and Neptune is like, are marked as open.
- WATER-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- WATER-4  A kilogram of ice at 0 °C melts with 334 kJ, warms up by one degree with 4.186 kJ and boils away at 100 °C with 2,256 kJ, one after the other. While it melts and while it boils, the temperature stays.
- WATER-5  Level `melt` is won when no ice is left and the water has at most 3 °C, `half` with 45 to 55 percent of ice, `boil` with at least 97 °C and at most 1 percent of steam, and `gone` with at least 99 percent of steam and at most 50 kJ too much. Otherwise the hint is `more` or `less`.
- WATER-6  What the heat did is shown only after a check.

## Always true

- WATER-A1  More heat never means more ice, less steam or a lower temperature.

## Stored data

Nothing. `learning.progress` keeps the stars.
