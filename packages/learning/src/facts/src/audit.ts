import type { AuditFacts, Certainty, FactProblem } from '../contract';

/** How many days a check stays good. What is still argued about changes sooner. */
const GOOD_FOR_DAYS: Record<Certainty, number> = { settled: 365, open: 183 };

const DAY_MS = 86_400_000;

/** The day as a count of days, or null when the calendar has no such day. */
function dayNumber(date: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const time = Date.parse(`${date}T00:00:00Z`);
  // Some engines roll 30 February over to March instead of refusing it.
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date) return null;
  return time / DAY_MS;
}

const isHttps = (url: string): boolean => URL.canParse(url) && new URL(url).protocol === 'https:';

export const auditFacts: AuditFacts = (facts, { today, catalogs }) => {
  const now = dayNumber(today);
  if (now === null) throw new Error(`auditFacts needs a real day such as 2026-12-22, got "${today}"`);

  const problems: FactProblem[] = [];
  const seen = new Map<string, number>();
  for (const fact of facts) {
    const add = (problem: FactProblem['problem']) => problems.push({ id: fact.id, problem });

    const count = (seen.get(fact.id) ?? 0) + 1;
    seen.set(fact.id, count);
    if (count === 2) add('duplicate');

    if (fact.source.title.trim() === '' || !isHttps(fact.source.url)) add('no-source');

    const checked = dayNumber(fact.checked);
    if (checked === null || checked > now) add('no-date');
    else if (now - checked > GOOD_FOR_DAYS[fact.certainty]) add('overdue');

    if (Object.values(catalogs).some((texts) => !texts[fact.id]?.trim())) add('untranslated');
  }
  return problems;
};
