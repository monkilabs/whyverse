---
id: matter.thin
risk: standard
owner: etylsarin
depends_on: [story.chapter, story.lab, learning.facts]
---

# One atom thick

## Purpose

A visitor learns that graphite is a stack of sheets one atom thick, how a single one was found, and what it can do. In the minigame they find out how few pulls with sticky tape it takes to get from a thick stack to one sheet.

## Requirements

- THIN-1  The chapter has these stops, in this order: what is in a pencil, a net of atoms, clear, and yet tight.
- THIN-2  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- THIN-3  Every level of the minigame can be won with the controls it shows, and none is won as it opens.
- THIN-4  Each pull leaves half of the sheets, and when they can't be halved, the larger half. There is always at least one.
- THIN-5  The stacks have 8 sheets in level `flake`, 500 in `speck`, 20,000 in `line` and 3,000,000 in `lead`. A level is won with the smallest number of pulls that leaves a single sheet. With fewer the hint is `more`, with more it is `less`.
- THIN-6  How many sheets are left is shown only after a check.

## Always true

- THIN-A1  One pull more never leaves more sheets.

## Stored data

Nothing. `learning.progress` keeps the stars.
