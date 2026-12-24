# ADR 6: One name for the family, Whyverse

Date: 2026-12-24 · Status: accepted

## Context

The sites had names, Universe and Quantum world, but the family had none, and no address of its own. More journeys will follow, on other sciences.

## Decision

- **The family is called Whyverse and lives at whyverse.org.** Every site is a journey inside it, under `/<site>/`, and doesn't get a domain of its own.
- **The name is on every page:** first in the header, before the journey's own, in the footer, in the title and on the picture of a shared link.
- **The entry page asks.** It leads to the journeys, and to every chapter by the question it answers.
- **The sign is a question mark made of a world and its moon.** [brand.md](../brand.md) says how to use it.
- **The sites are built for the root of the domain.** The path of a build is still a setting, so that they also work under `<owner>.github.io/<repository>/`.

## What we rejected

- **A domain for every journey.** Each one costs money, and visitors of one would never learn of the others.
- **A name about space, or about atoms.** The next journey may be about the brain or the sea.
- **`.science` as the ending.** It fits, but makes the address long.

## Consequences

- A new journey needs a sign and two sentences for the entry page, and no other decision about the brand.
- The pages name `https://whyverse.org` as their address even where another copy of them is opened, so search engines list only one.
