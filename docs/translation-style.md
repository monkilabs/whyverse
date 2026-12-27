# Translation style

How Whyverse addresses its readers in every language. It applies to the
web app's catalogs (`apps/*/src/content/`, `apps/*/src/units/*/content/`, `packages/story/content/` and `site/content/`) and to any other copy a user reads
(emails, notifications). Translators follow it, and so does anyone, person or
agent, who writes or edits a message.

## Who each screen speaks to

One audience: a curious adult who doesn't work in science. Every screen speaks
to them as an adult, in words that a child of twelve can follow too.

## Register map

| Language | A curious adult |
|---|---|
| en | "you", one form for everyone |
| cs | polite (vykání), or an infinitive where no person is needed |

## How we explain

* **One idea in a sentence, and no more than about 15 words.** Say what a thing
  does before what it is called.
* **A new word is explained where it first appears,** in the same sentence.
* **Compare with something from everyday life,** and make sure the comparison
  is right: check it with a calculation.
* **Say what we don't know.** "Scientists still argue about this" is a good
  sentence.
* **No baby talk, no jokes, no exclamation marks to sound exciting, no "Did you know".**
  The facts are exciting enough.
* **Czech never guesses the reader's gender.** Write "Povedlo se", not
  "Dokázal jste to", and use the present tense or a noun.
* **Numbers are rounded to what a reader can picture,** with the unit written
  out in running text. Units are metric in every language.

## How a stop explains

A stop is there so that its reader understands something, not so that they are
amazed. After it, somebody who last had physics in high school can tell a friend
how the thing works and why it is so.

* **Every stop answers the "but why?" of its own headline,** in one explanation
  in the open (the style `why`): at most 85 words, about half a minute.
* **Begin with what the reader knows and go one step at a time.** Each sentence
  follows from the one before it. A step left out is where they lose the thread.
* **When something was hard, say what was hard, what the idea was that solved it,
  and what we have from it.** A Nobel Prize without that is only a date.
* **A comparison says which part stands for what.** "Like a skater who pulls in
  her arms" explains why something spins faster. "Like a dance" explains nothing.
* **Records, dates and names that explain nothing go behind the button,** as more
  facts.
* **Let the curious reader read it cold** before you publish: the agent
  `curious-reader`, with nothing but what `node scripts/chapter-text.mjs <site>
  <chapter> <locale>` prints. What it can't explain back, the text didn't explain.

## Details

* **The register follows into the whole sentence:** verbs, imperatives,
  possessives, reflexives and greetings, not only the pronoun.
* **Buttons are commands the user gives the app**, not address. Keep each
  language's UI convention: an infinitive or a noun in some languages, the
  imperative in others.
* **The user's own voice is not address:** "Remind me", "Create my account"
  keep their first person.
* **Placeholders and examples** use a neutral name (`name@example.com`), not
  a pronoun.
* **A placeholder never runs into the next word.** Write `{email} gesendet`,
  not `{email}gesendet`, which renders as "anna@example.comgesendet".
  Languages written without spaces between words are exempt.
* **A plural carries every form its language gives a count:** Czech, Slovak
  and Croatian add `few` to `one` and `other`; Polish, Russian and Ukrainian
  add `few` and `many`. An exact branch such as `=0 {None}` does not replace
  a form.
* **Progress labels are a word and an ellipsis** ("Sending…"), with the single
  character "…", not three dots.
* **The product's name** is written the same way in every language.

* **One-letter Czech prepositions and conjunctions** (k, s, v, z, o, u, a, i)
  are followed by a no-break space, and so is a number before its unit.
* **Marks in a text** give it colour and size: `<big>`, `<glow>`, `<hand>`,
  `<red>`, `<blue>`. One or two in a piece are enough, on the words that
  matter most. Two things of the same kind get the same mark: a day's heat and
  a night's cold are both `<big>`.

## Checks

The tests of every chapter fail when a language lacks a text that another has,
or when a text is empty or has the wrong shape for its style, and when a stop has
no explanation or one of more than 85 words. Nothing checks whether it explains,
or the register: let the curious reader read it, and read every translation aloud.
