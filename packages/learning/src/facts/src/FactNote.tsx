import type { FactNoteProps } from '../contract';

/** Where a fact comes from, and when we last looked. */
export function FactNote({ fact, locale, labels }: FactNoteProps) {
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${fact.checked}T00:00:00Z`),
  );
  return (
    <p className="fact-note">
      {fact.certainty === 'open' && <><strong className="fact-note-open">{labels.open}</strong>{' '}</>}
      <a href={fact.source.url} rel="noreferrer" target="_blank">
        {fact.source.title}
      </a>{' '}
      <span className="fact-note-date">
        {labels.checked} <time dateTime={fact.checked}>{date}</time>
      </span>
    </p>
  );
}
