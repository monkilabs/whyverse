# ADR 3: Plain files on GitHub Pages

Date: 2026-12-23 · Status: accepted; the address is now [whyverse.org](adr-0006-whyverse.md)

## Context

The first version of Universe was a Next.js server in a container. But the sites have no accounts, no backend and the same pages for everybody. This is a side project, so running it should cost no money and no attention.

## Decision

- Each site is exported to plain files (`output: 'export'`), and all of them go to GitHub Pages in one publication, under `/<repository>/<site>/`.
- An entry page at the root leads to the sites.
- A page without a language sends the visitor on to theirs with a small script. Every language has its own address.

## What we rejected

- **The container on our own server.** It can do more, but nothing here needs it, and somebody has to keep it alive.
- **One repository per site on Pages.** The addresses would be shorter, but every shared fix would have to be published several times.

## Consequences

- We can't send headers. The Content-Security-Policy is in each page instead and has to allow inline scripts. That is acceptable for a site that shows nothing a visitor typed.
- Whatever needs a server later, such as shared high scores, needs a new decision.
- Every address has to respect the base path. The browser tests run under one, so a mistake shows.
