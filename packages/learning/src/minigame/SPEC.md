---
id: learning.minigame
risk: standard
owner: etylsarin
depends_on: [learning.progress, ui.components]
---

# Minigame frame

## Purpose

Every minigame starts, ends and continues the same way, so a visitor learns it once. A minigame only has to draw its play area and say how a try went.

## Requirements

- GAME-1  Before a level starts, the visitor sees its title, its goal and a start button. The play area appears only after they press it.
- GAME-2  When a level is won, the visitor sees the stars they got and what the level shows about the real world, and can go to the next level.
- GAME-3  When a try misses, the visitor sees why, and can try again as often as they like. A new try gets a fresh play area.
- GAME-4  When a try ends, a screen reader announces the result, and the keyboard focus is on the button that continues.
- GAME-5  The visitor can open any level at any time. The list marks the one that is open and says how many stars each finished level has.
- GAME-6  When the last level is won, the frame says that the game is finished and offers no next level.
- GAME-7  When the visitor opens the game, the first level they haven't finished is ready. When all are finished, it is the first one.
- GAME-8  A won level is recorded in the visitor's progress.
