# Docs

What Whyverse is as a whole. What one part does is in the `SPEC.md`
beside its code. Update a document in the pull request that makes it untrue.

| Doc | What it holds | Changes when |
|---|---|---|
| [HLD.md](HLD.md) | High-level design: who it is for, the parts, the main flows | A part or a service is added or removed |
| [LLD.md](LLD.md) | Low-level design: the data model, rules that always hold, flows across units | One of those changes |
| [units.md](units.md) | Every unit: what it's for, its risk, what it uses and who uses it | Never by hand: `npm run units` writes it from the specs |
| [architecture/](architecture/) | Decision records: what we chose, why, and what we rejected | Never: a new record replaces an old one |
| [brand.md](brand.md) | The name, the sign, colours, type and voice | The brand changes |
| [glossary.md](glossary.md) | One name for each concept | A concept is added or renamed |
| [quality-targets.md](quality-targets.md) | Speed, accessibility, uptime and cost, as numbers | A target changes |
| [data-and-threats.md](data-and-threats.md) | The personal data we hold, and what protects it | We store new data or open a new way in |
| [runbook.md](runbook.md) | How to deploy, undo and recover | After an incident or an infrastructure change |
| [translation-style.md](translation-style.md) | Who each screen addresses, and how, per language | An audience or a language is added |

When two of them disagree, the unit's `SPEC.md` wins on behaviour, and the
latest decision record wins on technology and structure.
