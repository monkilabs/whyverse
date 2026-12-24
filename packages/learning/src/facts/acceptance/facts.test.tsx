// Acceptance tests for learning.facts. They prove what SPEC.md promises, through the
// unit's public interface (../src and ../contract), and they outlive the code:
// write them from the spec, without reading src/. Each title starts with the ID
// of the requirement it proves.
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import * as fc from 'fast-check';
import { FactNote, auditFacts } from '../src';
import type { Fact, FactNoteLabels } from '../contract';

const TODAY = '2026-12-22';

const fact = (overrides: Partial<Fact> = {}): Fact => ({
  id: 'sun-mass',
  source: { title: 'Sun: Facts', url: 'https://science.nasa.gov/sun/facts/' },
  checked: '2026-12-01',
  certainty: 'settled',
  ...overrides,
});

/** Catalogs in which every one of these facts has a text in both languages. */
const translated = (...facts: Fact[]) => ({
  en: Object.fromEntries(facts.map(({ id }) => [id, `English text of ${id}`])),
  cs: Object.fromEntries(facts.map(({ id }) => [id, `Český text ${id}`])),
});

const audit = (facts: Fact[], today = TODAY) =>
  auditFacts(facts, { today, catalogs: translated(...facts) });

const DAY_MS = 24 * 60 * 60 * 1000;
const daysBefore = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) - days * DAY_MS).toISOString().slice(0, 10);

describe('learning.facts: the audit', () => {
  it('FACT-1 reports a source without a title', () => {
    const untitled = fact({ source: { title: '', url: 'https://science.nasa.gov/sun/' } });
    expect(audit([untitled])).toEqual([{ id: 'sun-mass', problem: 'no-source' }]);
  });

  it.each([
    ['no address', ''],
    ['an http address', 'http://science.nasa.gov/sun/'],
    ['an address without a scheme', 'science.nasa.gov/sun/'],
    ['another scheme', 'ftp://science.nasa.gov/sun/'],
    ['words with https in them', 'see https://science.nasa.gov/sun/'],
  ])('FACT-1 reports a source with %s', (_case, url) => {
    const badAddress = fact({ source: { title: 'Sun: Facts', url } });
    expect(audit([badAddress])).toEqual([{ id: 'sun-mass', problem: 'no-source' }]);
  });

  it.each([
    ['nothing', ''],
    ['words', 'yesterday'],
    ['a month that does not exist', '2026-13-01'],
    ['a day that does not exist', '2026-11-31'],
    ['30 February', '2026-02-30'],
    ['29 February outside a leap year', '2026-02-29'],
    ['a date written another way', '1. 12. 2026'],
    ['tomorrow', '2026-12-23'],
    ['next year', '2027-01-01'],
  ])('FACT-2 reports a check date that is %s', (_case, checked) => {
    expect(audit([fact({ checked })])).toEqual([{ id: 'sun-mass', problem: 'no-date' }]);
  });

  it('FACT-2 accepts today, and 29 February in a leap year', () => {
    expect(audit([fact({ checked: TODAY })])).toEqual([]);
    expect(audit([fact({ checked: '2028-02-29' })], '2028-03-01')).toEqual([]);
  });

  it('FACT-3 reports a shared ID once, however many facts share it', () => {
    const mass = fact({ id: 'sun-mass' });
    const heat = fact({ id: 'sun-heat' });
    const age = fact({ id: 'sun-age' });
    expect(audit([mass, heat, mass, age, mass])).toEqual([{ id: 'sun-mass', problem: 'duplicate' }]);
  });

  it('FACT-3 reports every ID that is shared', () => {
    const mass = fact({ id: 'sun-mass' });
    const heat = fact({ id: 'sun-heat' });
    const problems = audit([mass, heat, heat, mass]);
    expect(problems).toHaveLength(2);
    expect(problems).toEqual(
      expect.arrayContaining([
        { id: 'sun-mass', problem: 'duplicate' },
        { id: 'sun-heat', problem: 'duplicate' },
      ]),
    );
  });

  // 2026 has 365 days, 2024 had 366.
  it.each([
    ['settled', '2026-12-22', '2025-12-22', '2025-12-21'],
    ['settled', '2024-12-31', '2024-01-01', '2023-12-31'],
    ['open', '2026-12-22', '2026-06-22', '2026-06-21'],
    ['open', '2024-08-31', '2024-03-01', '2024-02-29'],
  ] as const)(
    'FACT-4 on the last day in time a %s fact passes, a day later it is overdue (%s)',
    (certainty, today, inTime, tooLate) => {
      expect(audit([fact({ certainty, checked: inTime })], today)).toEqual([]);
      expect(audit([fact({ certainty, checked: tooLate })], today)).toEqual([
        { id: 'sun-mass', problem: 'overdue' },
      ]);
    },
  );

  it('FACT-4 holds for any age and any day of the year', async () => {
    const day = fc.integer({ min: 0, max: 3000 }).map((days) => daysBefore('2030-01-01', days));
    await fc.assert(
      fc.property(
        day,
        fc.integer({ min: 0, max: 800 }),
        fc.constantFrom('settled' as const, 'open' as const),
        (today, age, certainty) => {
          const overdue = age > (certainty === 'settled' ? 365 : 183);
          expect(audit([fact({ certainty, checked: daysBefore(today, age) })], today)).toEqual(
            overdue ? [{ id: 'sun-mass', problem: 'overdue' }] : [],
          );
        },
      ),
    );
  });

  it.each([
    ['no text', undefined],
    ['an empty text', ''],
    ['only spaces', '   '],
  ])('FACT-5 reports a fact with %s in one language', (_case, text) => {
    const facts = [fact()];
    const reported = [{ id: 'sun-mass', problem: 'untranslated' }];
    const good = { 'sun-mass': 'The Sun holds nearly all the mass.' };
    const bad = { 'sun-mass': text };
    expect(auditFacts(facts, { today: TODAY, catalogs: { en: good, cs: bad } })).toEqual(reported);
    expect(auditFacts(facts, { today: TODAY, catalogs: { en: bad, cs: good } })).toEqual(reported);
  });

  it('FACT-5 reports a fact that one catalog does not know at all', () => {
    const facts = [fact()];
    const catalogs = { en: { 'sun-mass': 'The Sun holds nearly all the mass.' }, cs: {} };
    expect(auditFacts(facts, { today: TODAY, catalogs })).toEqual([
      { id: 'sun-mass', problem: 'untranslated' },
    ]);
  });

  it('FACT-6 reports nothing when nothing is wrong', () => {
    const facts = [
      fact({ id: 'sun-mass' }),
      fact({ id: 'sun-heat', checked: '2026-01-15' }),
      fact({ id: 'mars-life', certainty: 'open', checked: '2026-10-01' }),
    ];
    expect(audit(facts)).toEqual([]);
    expect(audit([])).toEqual([]);
  });

  it('FACT-1 FACT-2 FACT-4 FACT-5 reports each fact by its own ID, and only the ones with a problem', () => {
    const facts = [
      fact({ id: 'fine' }),
      fact({ id: 'unsourced', source: { title: '', url: 'https://nasa.gov/' } }),
      fact({ id: 'undated', checked: 'soon' }),
      fact({ id: 'old', checked: '2020-01-01' }),
      fact({ id: 'untold' }),
    ];
    const { cs, en } = translated(...facts);
    const problems = auditFacts(facts, { today: TODAY, catalogs: { en, cs: { ...cs, untold: ' ' } } });
    expect(problems).toHaveLength(4);
    expect(problems).toEqual(
      expect.arrayContaining([
        { id: 'unsourced', problem: 'no-source' },
        { id: 'undated', problem: 'no-date' },
        { id: 'old', problem: 'overdue' },
        { id: 'untold', problem: 'untranslated' },
      ]),
    );
  });
});

describe('learning.facts: the note', () => {
  const labels: FactNoteLabels = { checked: 'Checked on', open: 'Nobody is sure yet' };

  it('FACT-7 shows the source as a link', () => {
    render(<FactNote fact={fact()} locale="en" labels={labels} />);
    expect(screen.getByRole('link', { name: /Sun: Facts/ })).toHaveAttribute(
      'href',
      'https://science.nasa.gov/sun/facts/',
    );
  });

  it.each([
    ['en', '2026-12-01', 'December 1, 2026'],
    ['cs', '2026-12-01', '1. prosince 2026'],
    // A date without a time zone must not slip to the day before.
    ['en', '2026-01-01', 'January 1, 2026'],
    ['cs', '2026-01-01', '1. ledna 2026'],
  ])('FACT-7 shows in %s when %s was checked', (locale, checked, written) => {
    const { container } = render(<FactNote fact={fact({ checked })} locale={locale} labels={labels} />);
    const time = container.querySelector('time');
    expect(time).toHaveAttribute('datetime', checked);
    // Czech dates hold no-break spaces, which this matcher reads as spaces.
    expect(time).toHaveTextContent(new RegExp(`^${written.replaceAll('.', '\\.')}$`));
    expect(container).toHaveTextContent(labels.checked);
  });

  it('FACT-8 says that an open fact is still argued about', () => {
    render(<FactNote fact={fact({ certainty: 'open' })} locale="en" labels={labels} />);
    expect(screen.getByText(labels.open, { exact: false })).toBeInTheDocument();
  });

  it('FACT-8 does not say it about a settled fact', () => {
    render(<FactNote fact={fact({ certainty: 'settled' })} locale="en" labels={labels} />);
    expect(screen.getByRole('link', { name: /Sun: Facts/ })).toBeInTheDocument();
    expect(screen.queryByText(labels.open, { exact: false })).not.toBeInTheDocument();
  });
});
