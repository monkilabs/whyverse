<!-- Written by "check.mjs list" from the SPEC.md files. Change those and run it again. -->

# Units

39 units. Each one can be deleted and built again from its folder, which its name links to. A unit never contains another one: they use each other.

An arrow means "uses".

```mermaid
flowchart LR
  n0["learning<br>4 units"]
  n1["matter<br>9 units"]
  n2["quantum<br>10 units"]
  n3["stage<br>1 unit"]
  n4["story<br>2 units"]
  n5["ui<br>1 unit"]
  n6["universe<br>12 units"]
  n0 --> n5
  n1 --> n3
  n1 --> n4
  n2 --> n3
  n2 --> n4
  n4 --> n0
  n4 --> n3
  n4 --> n5
  n6 --> n3
  n6 --> n4
  n6 --> n5
  n6 --> n0
```

## learning

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [learning.entry](../packages/learning/SPEC.md) | The sites import facts, minigames and progress from one place, `src/index.ts`. | low | learning.facts, learning.minigame, learning.progress | story.chapter, story.lab, universe.slingshot |
| [learning.facts](../packages/learning/src/facts/SPEC.md) | A visitor can trust what a site says, because every fact names its source and the date we last checked it. | standard | | learning.entry |
| [learning.minigame](../packages/learning/src/minigame/SPEC.md) | Every minigame starts, ends and continues the same way, so a visitor learns it once. | standard | learning.progress, ui.components | learning.entry |
| [learning.progress](../packages/learning/src/progress/SPEC.md) | A visitor who comes back sees what they have already finished, without an account and without telling us anything. | standard | | learning.entry, learning.minigame |

## matter

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [matter.climbing](../apps/matter/src/units/climbing/SPEC.md) | A visitor learns what a superfluid does and why: close to absolute zero, atoms spread out as waves until they all act as one. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.floating](../apps/matter/src/units/floating/SPEC.md) | A visitor learns what a superconductor is, how electrons pass through it without resistance, why a magnet floats above it, and how warm it may be. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.home](../apps/matter/src/SPEC.md) | A visitor sees what the site is about, picks a chapter, and finds back to where they were. | low | matter.climbing, matter.floating, matter.light, matter.magnets, matter.solid, matter.switch, matter.thin, matter.water, stage.view, story.chapter | |
| [matter.light](../apps/matter/src/units/light/SPEC.md) | A visitor learns how an LED turns electricity into light, why blue was needed for white, how a camera turns light back into electricity, and why light stays inside a glass fibre. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.magnets](../apps/matter/src/units/magnets/SPEC.md) | A visitor learns that magnetism comes from electrons that agree on a direction, that heat ends it, that a magnet always has two poles, and that the Earth is one too. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.solid](../apps/matter/src/units/solid/SPEC.md) | A visitor learns that atoms are almost empty, and that things are solid because electrons keep out of each other's way. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.switch](../apps/matter/src/units/switch/SPEC.md) | A visitor learns what a transistor is, how small and how many they are, and how switches that only open and close come to decisions. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.thin](../apps/matter/src/units/thin/SPEC.md) | A visitor learns that graphite is a stack of sheets one atom thick, how a single one was found, and what it can do. | standard | stage.view, story.chapter, story.lab | matter.home |
| [matter.water](../apps/matter/src/units/water/SPEC.md) | A visitor learns why ice floats, where the heat goes while ice melts and water boils, and that there are many kinds of ice. | standard | stage.view, story.chapter, story.lab | matter.home |

## quantum

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [quantum.antimatter](../apps/quantum/src/units/antimatter/SPEC.md) | A visitor learns that every particle has a twin that destroys it, that even the shortest-lived twins seem to hold on to each other for a moment, that nobody knows why any matter is left, and that a field gives electrons the mass without which there would be no atoms. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.double-slit](../apps/quantum/src/units/double-slit/SPEC.md) | A visitor sees that single particles make the pattern of a wave, and that looking spoils it. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.entanglement](../apps/quantum/src/units/entanglement/SPEC.md) | A visitor learns that two particles can belong together at any distance, that no secret agreement explains it, and how a net of such links could be built. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.home](../apps/quantum/src/SPEC.md) | A visitor sees what the site is about, picks a chapter, and finds back to where they were. | low | quantum.antimatter, quantum.double-slit, quantum.entanglement, quantum.how-small, quantum.light, quantum.machines, quantum.superposition, quantum.tunnelling, quantum.uncertainty, stage.view, story.chapter | |
| [quantum.how-small](../apps/quantum/src/units/how-small/SPEC.md) | A visitor zooms from a grain down to quarks and learns how empty matter is, and that an electron is a cloud and no planet. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.light](../apps/quantum/src/units/light/SPEC.md) | A visitor learns that light comes in portions and that atoms take only the right ones, which is where colours come from. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.machines](../apps/quantum/src/units/machines/SPEC.md) | A visitor learns that they already carry quantum physics in their pocket, what a quantum computer is and isn't good for, and what is still open. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.superposition](../apps/quantum/src/units/superposition/SPEC.md) | A visitor learns that a quantum thing can be two things at once until somebody looks, and that this isn't the same as not knowing. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.tunnelling](../apps/quantum/src/units/tunnelling/SPEC.md) | A visitor learns that a particle sometimes gets through a wall it can't climb, and that the Sun shines because of it. | standard | stage.view, story.chapter, story.lab | quantum.home |
| [quantum.uncertainty](../apps/quantum/src/units/uncertainty/SPEC.md) | A visitor learns that nature doesn't let anybody know a place and a speed exactly at once, and that no better instrument would help. | standard | stage.view, story.chapter, story.lab | quantum.home |

## stage

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [stage.view](../packages/stage/SPEC.md) | The picture that a chapter moves through: a 3D scene for each stop. | standard | | 32 units |

## story

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [story.chapter](../packages/story/SPEC.md) | A chapter is a journey past a few pictures, with words around each one, things to press, and a minigame at the end. | standard | learning.entry, stage.view, story.lab, ui.components | 30 units |
| [story.lab](../packages/story/src/lab/SPEC.md) | Most minigames work the same way: turn the dials, watch the picture, check. | standard | learning.entry, ui.components | 28 units |

## ui

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [ui.components](../packages/ui/SPEC.md) | The sites get their plain interface components here, such as the button, so that each one looks and works the same everywhere. | low | | learning.minigame, story.chapter, story.lab, universe.gravitational-waves, universe.slingshot |

## universe

| Unit | What it's for | Risk | Uses | Used by |
| --- | --- | --- | --- | --- |
| [universe.big-bang](../apps/universe/src/units/big-bang/SPEC.md) | A visitor learns what the first moments were like, what the oldest light tells us, and that nobody knows for sure how it ends. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.black-holes](../apps/universe/src/units/black-holes/SPEC.md) | A visitor learns what a black hole is and that it is no vacuum cleaner: far away, it pulls like any star of the same mass. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.exoplanets](../apps/universe/src/units/exoplanets/SPEC.md) | A visitor learns that most stars have planets, and how somebody can find a planet that nobody can see. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.galaxies](../apps/universe/src/units/galaxies/SPEC.md) | A visitor learns that stars live together in galaxies, that galaxies have shapes, and that they meet. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.gravitational-waves](../apps/universe/src/units/gravitational-waves/SPEC.md) | A visitor learns that space itself can shake, and how people measure it: fast waves with light on the ground, the slowest ones with pulsars, and those in between, from the 2030s on, with spacecraft. | standard | stage.view, story.chapter, story.lab, ui.components | universe.home |
| [universe.home](../apps/universe/src/SPEC.md) | A visitor sees what the site is about, picks a chapter, and finds back to where they were. | low | stage.view, story.chapter, story.lab, universe.big-bang, universe.black-holes, universe.exoplanets, universe.galaxies, universe.gravitational-waves, universe.how-we-know, universe.matter, universe.neutrinos, universe.solar-system, universe.stars | |
| [universe.how-we-know](../apps/universe/src/units/how-we-know/SPEC.md) | A visitor learns that nearly everything we know about space comes from light, and how to read it. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.matter](../apps/universe/src/units/matter/SPEC.md) | A visitor learns that everything we can see is only a twentieth of what there is, and that nobody knows what the rest is. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.neutrinos](../apps/universe/src/units/neutrinos/SPEC.md) | A visitor meets the particles that fly through everything, learns what they tell about the Sun and about faraway galaxies, and sees how a block of ice became a telescope. | standard | stage.view, story.chapter, story.lab | universe.home |
| [universe.slingshot](../apps/universe/src/units/slingshot/SPEC.md) | The minigame of the solar system chapter. | standard | learning.entry, stage.view, ui.components | universe.solar-system |
| [universe.solar-system](../apps/universe/src/units/solar-system/SPEC.md) | A visitor flies from the Sun outwards and learns what each world is like, how it compares with Earth, and what was found there lately. | standard | stage.view, story.chapter, universe.slingshot | universe.home |
| [universe.stars](../apps/universe/src/units/stars/SPEC.md) | A visitor learns that a star's mass decides everything: its colour, how long it shines, and how it ends. | standard | stage.view, story.chapter, story.lab | universe.home |

## Across units

- [Quality targets](quality-targets.md)
