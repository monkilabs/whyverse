# Whyverse — High-Level Design

## 1. Product overview

**Whyverse** ([whyverse.org](https://whyverse.org)) is a family of interactive websites about science, for everyone who still asks why. The sites, which a visitor knows as journeys, share their building blocks, so each new one is mostly new content.

**Universe** is the first one. It is for curious adults who don't work in science, and it speaks to them as adults. A child of ten or twelve can follow it too, because it takes nothing for granted, not because it is made for children. In ten chapters it shows what is out there and how we know. The scenes are 3D and move, every chapter ends in a minigame, and the newest discoveries are in.

| # | Chapter | Question it answers | Minigame |
|---|---|---|---|
| 1 | Solar system | What goes around our Sun? | Slingshot: reach a planet by letting gravity steer |
| 2 | Types of stars | Why do stars differ, and how do they end? | Star maker |
| 3 | Exoplanets and life | Are there other Earths? | Planet hunter |
| 4 | Black holes | What happens where gravity wins? | Bend the light |
| 5 | Galaxies | Where do stars live? | Galaxy sorter |
| 6 | Gravitational waves | How can space itself shake? | Match the chirp |
| 7 | Neutrinos | What flies through us all the time? | Where did it come from? |
| 8 | What the universe is made of | What is everything, and what is missing? | The dark matter puzzle |
| 9 | Big Bang and the future | How did it begin, and how may it end? | Cosmic timeline |
| 10 | How we know | How does light tell us all this? | Read the spectrum |

**What it promises**

- **Every fact has a source,** and the date we last checked it. A visitor can open both.
- **Open questions look open.** What scientists still argue about is marked as such.
- **Words around the picture.** Each stop is one picture with a few short pieces of text around it, in different sizes and shapes. Some have to be opened, and every picture can be touched.
- **Three depths.** Each topic is a sentence or two that anyone can follow. More is behind a question that opens. And for whoever still wants more, a button at the end of each stop opens a sheet of small facts. No long articles.
- **It looks grown-up.** Detailed pictures, one pair of fonts, one palette, no mascot and no jokes for children ([ADR 5](architecture/adr-0005-one-look.md)).
- **It works without the show.** The words and the minigames work with a keyboard, a screen reader, reduced motion, and no 3D.

**What it will not do**

- No accounts, ads, analytics, tracking or cookies. Progress stays in the visitor's browser.
- No chat, comments or anything else a visitor can publish.
- No timers that punish slow readers, and no streaks or notifications to bring anyone back.
- No made-up pictures presented as photos. A drawing says it is one.

The languages are English and Czech. More will follow, so every layout leaves room for longer texts.

**Quantum world** is the second site, for the same readers and with the same rules. It goes the other way: from an atom down to what nobody knows.

| # | Chapter | Question it answers | Minigame |
|---|---|---|---|
| 1 | How small is small? | What do you find when you keep zooming in? | Zoom in |
| 2 | Atoms and light | Where do colours come from? | Hit the step |
| 3 | The double slit | Wave or particle? | Match the stripes |
| 4 | Here and there at once | Can something be two things at a time? | Turn the coin |
| 5 | Never quite sure | Why can't we know everything? | Squeeze it |
| 6 | Through the wall | How do you pass without a door? | Through the wall |
| 7 | Linked | How can two things act like one? | Beat the odds |
| 8 | Antimatter and the Higgs | Why is there anything at all? | Whose track is it? |
| 9 | Quantum machines | What can we build with all this? | Find the door |

**Matter** is the third site. It lies between the other two: the things one can hold in one's hand, and why they are as they are.

| # | Chapter | Question it answers | Minigame |
|---|---|---|---|
| 1 | Solid ground | What keeps us from falling through the floor? | Take a seat |
| 2 | Ice, water, steam | Why does ice float? | How much heat? |
| 3 | Magnets | Why do magnets pull? | Turn the needle |
| 4 | The switch in every chip | What is a phone made of, deep down? | Make it decide |
| 5 | Light from a crystal | How does a crystal light up a room? | Mix the light |
| 6 | Floating on the cold | Can electricity flow forever? | Who still floats? |
| 7 | The liquid that climbs out | What happens close to absolute zero? | Until they touch |
| 8 | One atom thick | What is the thinnest thing there is? | How many pulls? |

The name, the sign and how to use them: [brand.md](brand.md).

## 2. System overview

- **`apps/universe`**, **`apps/matter`** and **`apps/quantum`** are Next.js apps that hold only content: the chapters, their scenes, texts and minigames. Each builds into plain files, two pages per chapter and language: every word is in the page before any script runs, and the 3D loads afterwards.
- **`packages/story`** turns a chapter's content into a page: the stops, the pieces of text, the things to press, the home page, the languages, and the frame around the "find the right settings" minigames.
- **`packages/stage`** draws the 3D: the camera's journey, the sky, and building blocks such as a star, a planet, a swarm of specks or a painted card.
- **`packages/learning`** holds sourced facts, progress in the browser, and the frame around a minigame.
- **`packages/ui`** holds plain interface components.
- **`site/`** is the entry page that leads to all sites and to every chapter by its question, the page for wrong addresses, and the icons.

A new site is a new app with a list of chapters and a `public/sign.svg`, and an entry in `scripts/assemble-site.mjs` and in `site/content/`.

There is no backend and no database ([ADR 1](architecture/adr-0001-one-repo-no-backend.md)). The 3D is Three.js ([ADR 2](architecture/adr-0002-three-js-and-open-planet-maps.md)). The files are on GitHub Pages ([ADR 3](architecture/adr-0003-plain-files-on-github-pages.md)), and all sites share one kind of chapter ([ADR 4](architecture/adr-0004-one-kind-of-chapter.md)) and one look ([ADR 5](architecture/adr-0005-one-look.md)).

## 3. Main flow

1. A visitor lands on the entry page or on the home page of a site, in their own language, and picks a chapter.
2. In a chapter, each stop has its picture and the words around it. The visitor presses, drags and turns things. Sources are one press away.
3. The chapter ends in its minigame. The stars they win stay in this browser, and the home page shows them.

## 4. External services

None while a visitor uses a site: fonts, textures and scripts come with the site itself. GitHub Pages hands out the files and, like any web server, sees the visitor's IP address.

## 5. Environments and deployment

There is one environment, whyverse.org. A merge to `main` builds all sites, joins them with the entry page, puts them on GitHub Pages and gives them a version (`pages.yml`). [runbook.md](runbook.md) has the steps.

## 6. Risks

- **Facts age.** Moon counts changed twice in 2026. Each fact carries the date it was checked, and a test fails when one is overdue.
- **3D on weak phones.** Only the scene in view is drawn, at a lower resolution when frames are slow, and the page works without it.
