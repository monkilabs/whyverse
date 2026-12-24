# ADR 1: One repository for the science sites, with no backend

Date: 2026-12-22 · Status: accepted

## Context

Universe is the first of several science sites. They will share a look, sourced facts, progress and minigames. The audience includes children, so holding no personal data is worth a lot.

## Decision

- One Nx repository, one app per site under `apps/`, and shared code under `packages/`.
- No backend, no database and no accounts. Progress lives in the visitor's browser.

## What we rejected

- **One repository per site.** Every shared fix would need a package release and an update in each site.
- **A database for progress and high scores.** It needs accounts or tracking, consent from parents, and someone to run it.

## Consequences

- Progress doesn't follow a visitor to another device.
- A shared leaderboard would need a new decision.
