---
id: quantum.superposition
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# Here and there at once

## Purpose

A visitor learns that a quantum thing can be two things at once until somebody looks, and that this isn't the same as not knowing. In the minigame they turn a quantum coin and find that two halves make a whole.

## Requirements

- BOTH-1  The chapter has these stops, in this order: the spinning coin, a mixture of waves, the cat in the box.
- BOTH-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- BOTH-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- BOTH-4  The coin starts at heads. After turns that add up to an angle, the chance of tails is the square of the sine of half that angle.
- BOTH-5  Level `half` asks for 50% with a single turn. Level `twice` asks for 100% with turns of 90 degrees. Level `quarter` asks for 25%. Level `small` asks for 100% with turns of at most 45 degrees; a larger turn gives `large`.
- BOTH-6  A level is won within half a percent. Otherwise the hint is `far` when the arrow is already on its way up again, and `more` or `less` when it isn't. An arrow that is back at the top has all of its way before it: `more`.
- BOTH-7  The hundred test looks appear only after a check. As many of them show tails as the chance says.

## Always true

- BOTH-A1  The chance is never below 0 or above 1, and two full turns more change nothing.
