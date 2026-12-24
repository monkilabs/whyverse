---
id: learning.progress
risk: standard
owner: etylsarin
depends_on: []
---

# Progress

## Purpose

A visitor who comes back sees what they have already finished, without an account and without telling us anything.

## Requirements

- PROG-1  When a level is finished, its stars are there again after the page is opened anew.
- PROG-2  When a level is finished again with fewer stars, the better result stays.
- PROG-3  When the browser refuses to store anything, or what it stored can't be read, nothing fails and progress lasts until the page is closed.
- PROG-4  When the visitor clears their progress, no result of this site is left, in the page or in the browser.
- PROG-5  When progress changes, everyone who listens is told once. After they stop listening they are told nothing.
- PROG-6  Two sites on the same address don't see or clear each other's progress.
- PROG-7  It counts how many levels of a chapter are finished.
- PROG-8  Two tabs of one browser don't work against each other: a new result in one keeps the results of the other, and doesn't bring back what was cleared there.

## Always true

- PROG-A1  After any series of results, a level has the most stars it ever got.
