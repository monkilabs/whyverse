---
id: universe.solar-system
risk: standard
owner: etylsarin
depends_on: [stage.view, story.chapter, universe.slingshot]
---

# Solar system chapter

## Purpose

A visitor flies from the Sun outwards and learns what each world is like, how it compares with Earth, and what was found there lately. At the end they see what holds all of it together: the pull of the Sun. Everything it says has a source.

## Requirements

- SOL-1  The chapter has these stops, in this order: Sun, Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune, beyond, and the pull that holds it all together.
- SOL-2  Each planet shows its width compared with Earth, the length of its day and its year, and how many moons we know.
- SOL-3  For each planet with solid ground, the visitor sees how high a jump would take them that reaches 50 cm on Earth. For the others they read that there is no ground to jump from.
- SOL-4  The chapter says what is not drawn to scale: the Sun, the distances, and the map of the minigame. The one distance that can be seen to scale is that of SOL-8. At the pull, the words beside the picture say that its distances and the sizes of the planets are squeezed, and that the planets pull much harder in it than they really do.
- SOL-5  The site names the source and the licence of the planet maps, on its home page.
- SOL-6  The Slingshot minigame comes after the last stop, with a fact beside it about a probe that did this for real.
- SOL-7  Every fact passes the audit of `learning.facts`, and every text exists in every language of the site.
- SOL-8  At Earth, the answer to how far away the Moon is has a button that shows the real distance. Earth, the Moon and the gap between them are then to scale with each other, for the Moon's average distance of 384,000 kilometres. As many Earths line up in the gap as fit into it: 29, which leaves room for half of another. The words beside it give both numbers.
- SOL-9  The last stop, just before the minigame, shows the pull of the Sun and the planets as lines, and the orbits of the planets as circles. The words beside it say which is which, and what a line stands for: the way a thing that hangs still there would start to fall. In the open, they explain why the planets don't fall into the Sun: they do fall, but they also fly sideways. A question answers where that speed comes from: the cloud they were born in was already turning.
- SOL-10  At the pull, a press stops the planets, and they fall into the Sun. The words say how long that would really take: 65 days for Earth, and 29 years for Neptune. Then the planets go round again.

## Always true

- SOL-A1  A jump is higher the weaker the gravity is: its height times the gravity is the same everywhere.
- SOL-A2  A planet that stops falls into the Sun in its year divided by 4 times the square root of 2. So whatever has the longer year also falls longer.

## Judged by eye

The lines of the pull are few and evenly spread. One can follow each of them, and they don't run together around the Sun.

## Why

The lines of the pull are not magnetic field lines, which look alike in many pictures. They are worked out from the pull of each body: its strength, divided by the square of the distance.
