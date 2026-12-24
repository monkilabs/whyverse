---
id: learning.facts
risk: standard
owner: etylsarin
depends_on: []
---

# Facts

## Purpose

A visitor can trust what a site says, because every fact names its source and the date we last checked it. An editor finds out which facts need another look.

## Requirements

- FACT-1  When a fact has no title or no `https` address for its source, the audit reports it as `no-source`.
- FACT-2  When the date a fact was checked is not a real calendar date, or lies after today, the audit reports it as `no-date`.
- FACT-3  When two facts share an ID, the audit reports that ID as `duplicate`, once.
- FACT-4  When a settled fact was checked more than 365 days ago, or an open one more than 183 days ago, the audit reports it as `overdue`.
- FACT-5  When a fact has no text, or only spaces, in one of the languages, the audit reports it as `untranslated`.
- FACT-6  When nothing is wrong, the audit reports nothing.
- FACT-7  The note of a fact shows its source as a link and the date it was checked, written the way the visitor's language writes dates.
- FACT-8  The note of an open fact says that scientists still argue about it. The note of a settled one doesn't.

## Not covered

Whether a fact is true. A person reads the source and sets the date.
