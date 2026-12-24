'use client';

import { type ToggleEvent, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { Badges, MARKS, Sources } from './Pieces';
import type { Detail } from './types';

interface MoreProps {
  /** The stop's ID and its name as the visitor reads it. */
  stop: string;
  name: string;
  details: readonly Detail[];
  /** Whether the visitor is at this stop. */
  current: boolean;
}

/** Small facts for whoever wants more: a button, and a sheet that it opens. The browser itself opens and closes it, also without scripts. */
export function More({ stop, name, details, current }: MoreProps) {
  const t = useTranslations('chapter');
  const text = useTranslations('story.facts');
  const sheet = useRef<HTMLDivElement>(null);
  const open = useRef(false);

  const onToggle = ({ newState }: ToggleEvent<HTMLDivElement>) => {
    open.current = newState === 'open';
    // So that a screen reader and the arrow keys are in it. When it closes, the browser goes back to the button.
    if (open.current) sheet.current?.focus({ preventScroll: true });
  };
  // Whoever goes on leaves it behind.
  useEffect(() => {
    if (!current && open.current) sheet.current?.hidePopover();
  }, [current]);

  const id = `${stop}-more`;
  return (
    <>
      <button type="button" className="button button-quiet more-open" popoverTarget={id} aria-haspopup="dialog">
        {t('more', { count: details.length })}
      </button>
      <div ref={sheet} id={id} popover="auto" role="dialog" aria-labelledby={`${id}-name`} tabIndex={-1} className="more" onToggle={onToggle}>
        <div className="more-head">
          <h3 id={`${id}-name`}>{name}</h3>
          <button type="button" className="more-close" popoverTarget={id} popoverTargetAction="hide">
            <span className="visually-hidden">{t('close')}</span>
          </button>
        </div>
        <ul className="more-list">
          {details.map((detail) => (
            <li key={detail.fact.id}>
              <h4>{text.rich(`${detail.fact.id}.title`, MARKS)}</h4>
              <p><Badges of={detail} />{text.rich(`${detail.fact.id}.text`, MARKS)}</p>
            </li>
          ))}
        </ul>
        <Sources of={details} />
      </div>
    </>
  );
}
