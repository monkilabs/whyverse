---
id: story.lab
risk: standard
owner: etylsarin
depends_on: [learning.entry, ui.components]
---

# Lab

## Purpose

Most minigames work the same way: turn the dials, watch the picture, check. A miss gives a hint instead of a punishment, and the visitor goes on from where they were. A chapter brings only its picture, its levels and a plain function that judges the settings. The public types are in `contract.ts`; `LabGame.tsx` exports `LabGame` and `starsFor`.

## Requirements

- LAB-1  Each control says its name and its value. A dial is a slider, a choice is a group of options.
- LAB-2  Beside each dial, two buttons change it by one step. It stops at its ends.
- LAB-3  A dial with given values goes through exactly these values, from low to high.
- LAB-4  A level shows only the controls it uses. Without a list, it shows all.
- LAB-5  The picture always shows the current settings.
- LAB-6  When the visitor checks and the settings are right, the level is won. The first or second check gives three stars, the third or fourth two, and any later one a single star.
- LAB-7  When they are not right, the visitor reads the hint that the judge names, and a screen reader announces it. The settings stay.
- LAB-8  When the visitor changes a setting, the hint goes away.
- LAB-9  Everything works with the keyboard alone.
- LAB-10  Nothing gives the answer away. The picture learns how a setting does only when the visitor checks, and forgets it as soon as they change something. A picture that shows a result, a name or a limit waits for that.
