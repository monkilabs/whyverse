---
id: universe.slingshot
risk: standard
owner: etylsarin
depends_on: [learning.entry, stage.view, ui.components]
---

# Slingshot

## Purpose

The minigame of the solar system chapter. The visitor aims a space probe and lets it go. By playing, they find out that gravity bends a path, and that a moving planet can throw a probe onwards, the way Voyager 2 reached Neptune.

## Requirements

- SLING-1  When the visitor launches, the probe leaves in the chosen direction at the chosen speed. From then on only the gravity of the Sun and the planets changes its path.
- SLING-2  When the probe comes within reach of the target, the flight ends as `arrived`.
- SLING-3  When the probe hits anything but its target, the flight ends as `crashed` and names what it hit.
- SLING-4  When the probe leaves the map, the flight ends as `lost`. When it is still flying after the level's time, it ends as `late`.
- SLING-5  A flight that arrives gets three stars at the level's `par` power or less, two up to 15% above it, and one beyond that. Any other flight gets none.
- SLING-6  Every level can be won with three stars, with an angle in whole degrees and a power in whole numbers.
- SLING-7  Every level forgives: at least 12 different aims win it.
- SLING-8  Saturn can't be reached in its level without Jupiter: with Jupiter taken away, no aim arrives.
- SLING-9  The five levels lead to the Moon, Venus, Mars, Saturn and Neptune, in this order.
- SLING-10  While the visitor aims, they see the first part of the path, at most a third of it. It is a part of the real one, so it never shows whether the flight arrives.
- SLING-11  The visitor can aim and launch with the keyboard alone. Each control says its name and its value.
- SLING-12  When a flight misses, the visitor is told what happened: what the probe hit, that it flew off the map, or that it took too long.
- SLING-13  The visitor's last aim is still set when they try again.
- SLING-14  When the visitor asked for no motion, the launch shows the whole path at once.
- SLING-15  Beside each control, two buttons change its value by one step, for a finger that can't set the slider so finely. After the largest direction comes the smallest, as on a compass; the power stops at its ends.
- SLING-16  Every body on the map shows its picture and its name.

## Always true

- SLING-A1  The same level and the same aim give the same flight.
- SLING-A2  With nothing that pulls, the path is a straight line at an even speed.
- SLING-A3  A probe that passes a planet standing still, and gets far away again, is as fast as it was before, within 2%.

## Not covered

Real distances and speeds: the map is squeezed so that it fits a screen, and the chapter around the game says so (SOL-4).
