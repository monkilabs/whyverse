'use client';

import { type CSSProperties, type ReactNode, useId, useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { FactNote } from '@learning';
import { isNew } from './define';
import type { Detail, Piece } from './types';

/** Marks that the texts may use. */
export const MARKS = {
  big: (words: ReactNode) => <span className="big">{words}</span>,
  glow: (words: ReactNode) => <strong className="glow">{words}</strong>,
  hand: (words: ReactNode) => <em className="hand">{words}</em>,
  /** Warm and cold: for what is of two kinds, in the words as in the picture. */
  red: (words: ReactNode) => <span className="big in-red">{words}</span>,
  blue: (words: ReactNode) => <span className="big in-blue">{words}</span>,
};

const never = () => () => undefined;
const today = () => new Date().toISOString().slice(0, 10);
/** The page is built on one day and opened on another. Until scripts run, it doesn't know which day it is. */
const useToday = () => useSyncExternalStore(never, today, () => '');

/** What a visitor should know about a fact: that it is new, or that scientists still argue about it. */
export function Badges({ of: { fact, found } }: { of: Detail }) {
  const t = useTranslations('chapter');
  const day = useToday();
  return (
    <>
      {isNew(found, day) && <><span className="badge badge-new">{t('new')}</span>{' '}</>}
      {fact.certainty === 'open' && <><span className="badge badge-open">{t('open')}</span>{' '}</>}
    </>
  );
}

/** `action`: something to press in the answer to a question. */
export function PieceView({ piece, action }: { piece: Piece; action?: ReactNode }) {
  const { fact, style, spot } = piece;
  const t = useTranslations('story.facts');
  const text = (part?: string) => t.rich(part ? `${fact.id}.${part}` : fact.id, MARKS);
  const badges = <Badges of={piece} />;

  switch (style) {
    case 'number':
      return (
        <p className="piece number">
          <strong className="number-value">{text('number')}</strong>{' '}
          <span>{badges}{text('text')}</span>
        </p>
      );
    case 'warn':
      return (
        <div className="piece warn">
          <p className="warn-title">{text('title')}</p>
          <p>{badges}{text('text')}</p>
        </div>
      );
    case 'why':
      return (
        <div className="piece why">
          <h3 className="why-title">{text('title')}</h3>
          <p>{badges}{text('text')}</p>
        </div>
      );
    case 'question':
      return (
        <details className="piece question">
          <summary><span className="question-front">{text('front')}</span></summary>
          <div className="question-back">
            <p>{badges}{text('back')}</p>
            {action}
          </div>
        </details>
      );
    case 'pin': {
      const [x, y] = spot ?? [0, 0];
      return (
        <details className="pin" style={{ '--x': x, '--y': y } as CSSProperties} data-to={x > 0 ? 'left' : 'right'} data-low={y > 0 || undefined}>
          <summary><span className="pin-name">{text('front')}</span></summary>
          <p className="pin-text">{badges}{text('back')}</p>
        </details>
      );
    }
    case 'steps': {
      const steps: unknown = t.raw(fact.id);
      const keys = typeof steps === 'object' && steps !== null ? Object.keys(steps) : [];
      return (
        <div className="piece">
          {badges}
          <ol className="steps">
            {keys.map((key) => <li key={key}><span>{text(key)}</span></li>)}
          </ol>
        </div>
      );
    }
    case 'arc':
      return <Arc text={t(fact.id)} badges={badges} />;
    case 'note':
    case 'aside':
    case 'shout':
    case 'plain':
      return <p className={`piece ${style}`}>{badges}{text()}</p>;
  }
}

/** Follows the upper edge of the picture on a wide screen. Elsewhere it is a line like any other. */
function Arc({ text, badges }: { text: string; badges: ReactNode }) {
  const path = useId();
  // The picture's radius is 300 in these units. The arc runs a little outside, over at most 136 degrees.
  const radius = 326;
  const longest = (radius * Math.PI * 136) / 180;
  const size = Math.min(34, longest / (text.length * 0.52));
  return (
    <div className="arc">
      <p className="arc-badges">{badges}</p>
      <p className="piece shout arc-line">{text}</p>
      <svg className="arc-picture" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
        <path id={path} d={`M0 ${radius}A${radius} ${radius} 0 1 1 0.1 ${radius}`} fill="none" />
        <text fontSize={size} textAnchor="middle">
          <textPath href={`#${path}`} startOffset="50%">{text}</textPath>
        </text>
      </svg>
    </div>
  );
}

/** Where these facts come from, each source once. */
export function Sources({ of: facts }: { of: readonly Detail[] }) {
  const t = useTranslations('chapter');
  const locale = useLocale();
  const once = [...new Map(facts.map(({ fact }) => [fact.source.url, fact])).values()];
  return (
    <details className="sources">
      <summary>{t('sources')}</summary>
      <div className="sources-list">
        {once.map((fact) => (
          <FactNote key={fact.source.url} fact={{ ...fact, certainty: 'settled' }} locale={locale} labels={{ checked: t('checked'), open: t('open') }} />
        ))}
      </div>
    </details>
  );
}
