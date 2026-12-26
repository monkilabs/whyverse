---
id: story.chapter
risk: standard
owner: etylsarin
depends_on: [learning.facts, learning.minigame, learning.progress, stage.view]
---

# Chapter

## Purpose

A chapter is a journey past a few pictures, with words around each one, things to press, and a minigame at the end. Every site builds its chapters from this unit, so a visitor learns once how they work, and an author only writes what is in them. The public types are in `src/types.ts`; `src/index.ts` exports `Chapter`, `chapter` and `Home`; `src/SiteFrame.tsx` exports `SiteFrame`, the header and the footer around every page; `src/brand.json` holds the name, the public address and the sign; `src/styles` has the look; `src/useCurrentStop.ts` exports `stopAt` and `pictureAt`; `src/useSettle.ts` exports `settleAt`; `src/define.ts` exports `isNew`, `factsOf` and `checkedOn`.

```ts
stopAt(sections: { id; top: number }[], line: number): id
pictureAt(sections: { id; top: number; words: number }[], room: { top: number; bottom: number; height: number }): { id; … }
settleAt(starts: number[], from: number, to: number, reach: number): number | undefined
isNew(found: string | undefined, today: string): boolean   // days such as 2026-12-23
factsOf(story: Story): Fact[]
```

## Way in

From whyverse.org to a site, and there a chapter's card, or the name of a stop on it. HOME-1, MHOME-1 and QHOME-1 hold every site to that.

## Requirements

- CHAP-1  A chapter shows its title and its introduction, then its stops in the order of the story, then its minigame. Each has a heading, and all of its words are in the page before any script runs, except the labels of what works only with scripts.
- CHAP-2  A list of the stops is always at hand. Each entry leads to its stop, and the entry of the current stop is marked as current.
- CHAP-3  The current stop is the last one that starts on or above the line where the visitor reads. Above the first stop, it is the first. It depends only on where the stops are now, and not on how the visitor got there, so the picture and the words always belong together.
- CHAP-4  The arrow keys right and left turn the pages: from the introduction through all stops to the minigame, and back. They do nothing while the visitor uses a slider or plays the minigame.
- CHAP-5  A question and a pin show a question or a name. What is behind them appears when the visitor opens them, with a mouse, a finger or the keyboard.
- CHAP-6  Each stop names the source of every fact in it and the date it was checked, each source once. The fact beside the minigame has its source next to it.
- CHAP-7  A fact that scientists still argue about says so.
- CHAP-8  A fact about something found in the last two years is marked as new. On the day two years later the mark is gone, by itself, and a day that lies ahead has no mark.
- CHAP-9  A stop with something to press has a button that says what it does. After a press, the page says in words what happened, and a screen reader announces it. As long as what it did lasts, the button is off and looks it, unless each press does something new. Then it is on again, and at the latest when the visitor comes back to the stop.
- CHAP-10  A stop with a dial has a slider with a name. It says its value in words, one for the lower third, one for the middle and one for the upper third.
- CHAP-11  One button stops and starts all motion. When the visitor's system asks for less motion, the chapter begins still.
- CHAP-12  The chapter ends with a link to all chapters and, when there is one, a link to the next chapter with its question. It says that the pictures are drawn. The page of the last chapter leads to another site instead.
- CHAP-13  What the visitor set or opened at one stop doesn't change another stop.
- CHAP-14  When the page has come to rest, its address names the place: the current stop, the minigame, or nothing in the introduction. So a reload or a shared link opens the same place, whichever way the visitor came.
- CHAP-15  On every page of a site, a header stays in sight wherever the visitor is. In it, Whyverse leads to the page where all journeys start, in the same language, and the site's name leads to the site's home page. A menu holds a link to every chapter, and the other languages lead to the same page in that language. Where there is no room for a name, its sign still leads there and still has the name for a screen reader.
- CHAP-16  What can be pressed can be told from what can only be read, without a mouse: a link in the text is underlined, everything else that can be pressed has a border, a filled shape or a sign of its own, and amber is the colour of these things alone.
- CHAP-17  When a visitor scrolls with a wheel, a finger or the keys and comes to rest near the start of a section, the page eases to exactly that start. The sections are the introduction, the stops and the minigame. Near means less than about a fifth of the window before it, or after it if they passed it in that move. The page never pulls them back to a section they are leaving, waits until no finger is on it, and gives way when they scroll on. Anywhere else it stays where they left it. Without motion it doesn't move by itself at all.
- CHAP-18  The menu's button is called "Chapters" and, in a chapter, also says its number and title. The menu opens by a press or from the keyboard, also without scripts. It marks the chapter the visitor is in. It closes when the visitor picks a chapter, presses Escape, or goes on somewhere else on the page. After Escape the focus is back on the button.
- CHAP-19  Every page of a site ends with a footer. It says what Whyverse and the site are about, that every fact has a source, that nothing about the visitor is sent anywhere, and who made the pictures. It has the copyright and the logo of MonkiLabs, which leads to its site. It leads to every chapter, to every other site and the page of all sites in the same language, and back to the top.
- CHAP-20  Every page carries what search engines and shared links show: its title with the site's name and Whyverse, what it is about, a picture, its public address, and its addresses in the other languages. The addresses start with `https://whyverse.org`, wherever the page was built for.
- CHAP-21  A stop can keep more facts for whoever wants them. A button says how many, and opens a sheet with the stop's name, each fact with a title and a text, and at the end their sources as in CHAP-6. What is open or new is marked as in CHAP-7 and CHAP-8. The sheet opens and closes with a mouse, a finger or the keyboard, also without scripts. Escape or a press beside it closes it, and the focus is back on the button. It closes when the visitor goes on to another stop.
- CHAP-22  Where the window is too narrow for words beside the picture, each stop brings its picture up with it. The picture then stays in the upper half, and the words slide over it, so that they have the whole window below the header to move in. There is one picture for all stops. It changes only while nobody sees it: after the words of a stop have hidden it, and before the next stop comes into the window.
- CHAP-23  On a touch screen, nothing of a page is ever above its header, where phones show the page through the browser's address bar: the page itself stands still, and what is below the header scrolls. All else works as on any page. A new page begins at its top, an address with a place in it opens right there, without gliding through what comes before, and going back leads to where the visitor was, however soon.
- CHAP-24  The page looks the same to every browser before and after its scripts start. No word in it depends on what a browser knows, such as the names of languages. Otherwise the browser would throw the page away and build it again.
- CHAP-25  What stands at an edge stands exactly at it, in every browser. The words and links of a stop begin on one line. On a phone, the signs beside its links (a plus, a minus, an arrow) end on another, and on a wide screen the buttons below the picture are level and the sign of a question begins on the line of the words. The end of the page keeps to the two edges of the page, and its large name goes from one to the other. That name is a shape and the arrows are pictures: browsers stretch a text each in their own way, and phones have arrows of their own.
- CHAP-26  Each stop explains its subject: how it works, why it is so, or what was hard about it. The explanation has a question or a short claim as its title and at most 85 words, and it is in the open, not behind something to press. A reader who last had physics in high school can tell the root of it afterwards in their own words. An agent with that persona reads each chapter before it is published (`.opencastle/agents/curious-reader.agent.md`).
- CHAP-27  Words, pictures and buttons keep apart, in every language and in every window from a small phone to a large screen. On a wide screen the picture has the middle, and the words have two columns of the same width, each at its edge of the page. Between the picture and the words there is always air (`--air`), and there is some between the words and the buttons below them. The first lines of both columns are level, at every stop, and so are the last ones. A name is only as large as its column lets it be. All lines of a text are equally far apart, also where a word in it is larger. In a low window the letters get a little smaller, so that a stop still fits.
- CHAP-28  The home page of a site has a card for each chapter. The whole card leads to the chapter. It also names the chapter's stops in their order, and each name leads straight to its stop, so that a visitor finds a subject without knowing its chapter. The order of the stops in the texts is the order in the story.
- CHAP-29  The answer to a question can have a button that shows a wide view of the picture. The words then make way, and the picture has the whole window below the list of stops. Both ends of the view have a name, a line says what one sees, and a screen reader reads it out. The view ends with its own button, with Escape, or when the visitor scrolls on or goes to another stop, but not when they turn the phone or change the window. After the button and after Escape, the words are where they were, and the focus is on the button in the answer again. Where there is no 3D, there is no such button.

## The look

One family for reading and headings, Spectral, and one for controls, Karla, each in several weights and in italics; no third one. One palette for all pages, in `src/styles/base.css`, that runs from cold to hot like a scale of temperature. Decided in `docs/architecture/adr-0005-one-look.md`. The sign and the name: `docs/brand.md`.
