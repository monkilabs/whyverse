// The public types of learning.facts. Kept when the code is rebuilt: change it
// together with SPEC.md. `src` exports `auditFacts` and `FactNote`.
import type { ReactElement } from 'react';

/** `open`: scientists still argue about it. */
export type Certainty = 'settled' | 'open';

export interface Fact {
  id: string;
  source: { title: string; url: string };
  /** The day a person last read the source: `2026-12-22`. */
  checked: string;
  certainty: Certainty;
}

/** Language, then fact ID, then text. */
export type FactCatalogs = Readonly<Record<string, Readonly<Record<string, string | undefined>>>>;

export interface FactProblem {
  id: string;
  problem: 'no-source' | 'no-date' | 'duplicate' | 'overdue' | 'untranslated';
}

/** `today` is a day such as `2026-12-22`. */
export type AuditFacts = (
  facts: readonly Fact[],
  context: { today: string; catalogs: FactCatalogs },
) => FactProblem[];

export interface FactNoteLabels {
  /** Goes before the date: "Checked". */
  checked: string;
  /** Shown for an open fact: "Scientists still argue about this". */
  open: string;
}

export interface FactNoteProps {
  fact: Fact;
  /** The language to write the date in: `en`, `cs`. */
  locale: string;
  labels: FactNoteLabels;
}

export type FactNote = (props: FactNoteProps) => ReactElement;
