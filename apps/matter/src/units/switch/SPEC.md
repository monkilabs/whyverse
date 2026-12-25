---
id: matter.switch
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# The switch in every chip

## Purpose

A visitor learns what a transistor is, how small and how many they are, and how switches that only open and close come to decisions. In the minigame they wire two switches so that a lamp follows a rule.

## Requirements

- SWITCH-1  The chapter has these stops, in this order: neither metal nor glass, a tap for electricity, a city on a fingernail, the very first one.
- SWITCH-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- SWITCH-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- SWITCH-4  A switch that a button closes lets current through while the button is pressed. A switch that a button opens lets it through while the button is not pressed. One behind the other, both have to let it through; side by side, one is enough.
- SWITCH-5  The rules are: `both` on only when A and B are pressed, `either` when at least one is, `neither` when none is, `only` when A is pressed and B is not.
- SWITCH-6  A check tries nothing, A, B, and A with B, in this order. The hint names the first case in which the lamp does something else than the rule says. When there is none, the level is won.
- SWITCH-7  What the lamp does in the four cases is shown only after a check.

## Always true

- SWITCH-A1  For each rule exactly one of the eight circuits is right.

## Stored data

Nothing. `learning.progress` keeps the stars.
