'use client';

import { type CSSProperties, Fragment, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useProgress, type Progress } from '@learning';
import { files, Stage, type StageProps } from '@stage';
import { Button } from '@ui';
import { Link } from './navigation';
import { OtherSite } from './OtherSite';
import type { ChapterEntry, StopNames } from './types';
import { useMotion } from './useMotion';
import { useVisitorProgress } from './useVisitorProgress';

interface HomeProps {
  site: string;
  chapters: readonly [ChapterEntry, ...ChapterEntry[]];
  /** Each chapter names its stops, so that a visitor finds a subject without knowing its chapter. */
  stops: StopNames;
  /** The scene at the top. It has one stop, `cover`. */
  load: StageProps['load'];
}

/** How many lines the title takes when a line holds 16 letters. The style sheet has the same number. */
function linesOf(title: string): number {
  let [lines, left] = [1, 16];
  for (const { length } of title.split(' ')) {
    if (length > left) [lines, left] = [lines + 1, 16];
    left -= length + 1;
  }
  return lines;
}

export function Home({ site, chapters, stops, load }: HomeProps) {
  const t = useTranslations('home');
  const chapter = useTranslations('chapter');
  const progress = useVisitorProgress(site);
  const { moving, toggle } = useMotion();
  const [pokes, setPokes] = useState(0);
  const played = useProgress(progress, (p) => chapters.some(({ id }) => p.finishedLevels(id) > 0), false);

  return (
    <div className="home">
      <header className="home-hero">
        <Stage load={load} stop="cover" moving={moving} label={t('cover')} still={`${files.root}/stills/home/cover.webp`} pokes={pokes} onPoke={() => setPokes((count) => count + 1)} />
        <div className="home-hero-text">
          <h1 style={{ '--lines': linesOf(t('title')) } as CSSProperties}>{t('title')}</h1>
          <p>{t('intro')}</p>
          <Link className="button" href={`/${chapters[0].id}`}>{t('start')}</Link>
        </div>
        <button type="button" className="motion home-motion" onClick={toggle}>
          <span aria-hidden="true" className={moving ? 'motion-icon' : 'motion-icon motion-icon-still'} />
          <span className="visually-hidden">{chapter(moving ? 'pause' : 'play')}</span>
        </button>
      </header>

      <section aria-labelledby="chapters" className="home-chapters">
        <h2 id="chapters">{t('chapters')}</h2>
        <ol className="doors" data-count={chapters.length}>
          {chapters.map((entry, index) => (
            <li key={entry.id}>
              <Door entry={entry} stops={stops[entry.id] ?? []} number={index + 1} progress={progress} />
            </li>
          ))}
        </ol>
      </section>

      {played && (
        <div className="home-progress">
          <ClearProgress onClear={() => progress.clear()} />
        </div>
      )}
      <OtherSite all />
    </div>
  );
}

function Door({ entry: { id, levels }, stops, number, progress }: { entry: ChapterEntry; stops: readonly { id: string; name: string }[]; number: number; progress: Progress }) {
  const t = useTranslations('home');
  const text = useTranslations('chapters');
  const stars = useProgress<number>(progress, (p) => levels.reduce((sum, level) => sum + p.starsFor({ chapter: id, level }), 0), 0);
  return (
    <div className="door">
      <img src={`${files.root}/stills/${id}/cover.webp`} alt="" loading="lazy" width={1200} height={800} />
      <div className="door-words">
        <span className="door-number" aria-hidden="true">{number}</span>
        <h3><Link href={`/${id}`}>{text(`${id}.title`)}</Link></h3>
        <p>{text(`${id}.question`)}</p>
        <p className="door-stops">
          {stops.map((stop, index) => (
            <Fragment key={stop.id}>
              <Link href={`/${id}#${stop.id}`} prefetch={false}>{stop.name}</Link>
              {/* The dot stays on the line of the name before it. */}
              {index < stops.length - 1 && <span aria-hidden="true">{'\u00a0· '}</span>}
            </Fragment>
          ))}
        </p>
        {stars > 0 && <p className="door-stars"><span aria-hidden="true">★ </span>{t('stars', { stars, total: levels.length * 3 })}</p>}
      </div>
    </div>
  );
}

function ClearProgress({ onClear }: { onClear: () => void }) {
  const t = useTranslations('home');
  const [asking, setAsking] = useState(false);
  const keep = useRef<HTMLButtonElement>(null);
  // The button that was pressed is gone. Land on the harmless answer.
  useEffect(() => {
    if (asking) keep.current?.focus();
  }, [asking]);

  if (!asking) return <Button variant="secondary" onClick={() => setAsking(true)}>{t('clear')}</Button>;
  return (
    <div role="group" aria-labelledby="clear-question" className="clear">
      <p id="clear-question">{t('clearQuestion')}</p>
      <Button onClick={onClear}>{t('clearYes')}</Button>
      <Button variant="secondary" ref={keep} onClick={() => setAsking(false)}>{t('clearNo')}</Button>
    </div>
  );
}
