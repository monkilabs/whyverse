'use client';

import { type CSSProperties, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { files, Stage } from '@stage';
import { FactNote } from '@learning';
import { useLocale } from 'next-intl';
import { Link } from './navigation';
import { More } from './More';
import { PieceView, Sources } from './Pieces';
import { Toy } from './Toy';
import type { ChapterProps, Stop } from './types';
import { useCurrentStop } from './useCurrentStop';
import { useMotion } from './useMotion';
import { usePress } from './usePress';
import { useSettle } from './useSettle';
import { useWide, type Wide } from './useWide';
import { useVisitorProgress } from './useVisitorProgress';
import { WideDoor } from './WideDoor';
import { WideView } from './WideView';

files.root = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export function Chapter({ site, story, load, Game, next }: ChapterProps) {
  const t = useTranslations('chapter');
  const text = useTranslations('story');
  const locale = useLocale();
  const progress = useVisitorProgress(site);
  const { moving, toggle } = useMotion();
  const voyage = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => story.stops.map(({ id }) => id) as [string, ...string[]], [story]);
  const sections = useMemo(() => [...ids, 'game'], [ids]);
  const { current, picture } = useCurrentStop(voyage, ids);
  useSettle(sections, moving);
  const wide = useWide();
  const isWide = wide.stop !== undefined;
  // What can be done with the picture belongs to it, not to the words that are leaving. Behind words that hide it, the next picture may be there already: a wide view brings back its own.
  const stop = story.stops.find(({ id }) => id === (wide.stop ?? picture.stop)) ?? story.stops[0];

  const [dials, setDials] = useState<Record<string, number>>({});
  const dial = dials[stop.id] ?? (stop.toy?.kind === 'dial' ? stop.toy.start : 0.5);
  const { presses, pressed, done, press } = usePress(stop, moving);
  const [drawn, setDrawn] = useState(false);

  return (
    <article className="chapter">
      <div className="voyage" ref={voyage} data-stop={current} data-moving={moving} data-wide={isWide || undefined} style={picture.from === undefined ? undefined : ({ '--from': `${picture.from}px` } as CSSProperties)}>
        <div className="voyage-way">
          {/* Whoever gets to its controls with the keyboard while words hide them comes to see them. */}
          <div className="voyage-scene" onFocus={() => picture.hidden && !isWide && document.getElementById(stop.id)?.scrollIntoView()}>
            <Stage
              load={load}
              stop={stop.id}
              moving={moving}
              covered={picture.hidden && !isWide}
              label={t('scene', { thing: text(`stops.${stop.id}.name`) })}
              still={`${files.root}/stills/${story.id}/${stop.id}.webp`}
              dial={dial}
              pokes={presses}
              wide={isWide}
              onDrawn={setDrawn}
              {...(stop.toy?.kind === 'press' && !done && !isWide && { onPoke: press })}
            />
            <Toy key={stop.id} stop={stop} says={pressed ? presses : 0} done={done} onPress={press} dial={dial} onDial={(value) => setDials((all) => ({ ...all, [stop.id]: value }))} />
            {isWide && <WideView stop={stop.id} closer={wide.closer} onClose={wide.close} />}
          </div>
        </div>
        <nav aria-label={t('stops')} className="rail">
          <ol>
            {story.stops.map(({ id }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={id === current ? 'true' : undefined}><span>{text(`stops.${id}.name`)}</span></a>
              </li>
            ))}
          </ol>
        </nav>
        <button type="button" className="motion" onClick={toggle}>
          <span aria-hidden="true" className={moving ? 'motion-icon' : 'motion-icon motion-icon-still'} />
          <span className="visually-hidden">{t(moving ? 'pause' : 'play')}</span>
        </button>

        <header className="opening">
          <h1 style={shapeOf(text('title'))}>{text('title')}</h1>
          <div>
            <p>{text('intro')}</p>
            <a href={`#${ids[0]}`} className="button button-quiet onward">{t('start')}</a>
          </div>
        </header>

        {story.stops.map((each, index) => (
          <StopView key={each.id} stop={each} current={each.id === current} number={index + 1} after={story.stops[index + 1]?.id ?? 'game'} {...(drawn && { wide })} />
        ))}
      </div>

      <section id="game" aria-labelledby="game-name" className="game">
        <div className="game-head">
          <h2 id="game-name">{text('game.title')}</h2>
          <p>{text('game.intro')}</p>
        </div>
        <Game progress={progress} moving={moving} />
        <div className="game-real">
          <p>{text(`facts.${story.gameFact.id}`)}</p>
          <FactNote fact={story.gameFact} locale={locale} labels={{ checked: t('checked'), open: t('open') }} />
        </div>
      </section>

      <div className="chapter-end">
        <div className="chapter-notes">
          <p className="chapter-honest">{text.has('note') ? `${text('note')} ` : ''}{t('drawn')}</p>
          <p><Link href="/">{t('allChapters')}</Link></p>
        </div>
        {next && (
          <WideDoor over={t('nextChapter')} text={next.question} picture={next.picture}>
            <Link href={next.href}>{next.title}</Link>
          </WideDoor>
        )}
      </div>
    </article>
  );
}

/** How wide a letter of our large type is, in its own size (Spectral, extra light). Accents don't matter. */
const LETTERS: [RegExp, number][] = [[/[ijl.,!’\s]/, 0.25], [/[frt-]/, 0.32], [/[acesvxyz?]/, 0.43], [/[mwMW]/, 0.83], [/[A-Z]/, 0.68]];
const widthOf = (word: string) =>
  Array.from(word.normalize('NFD').replace(/\p{M}/gu, '')).reduce((sum, letter) => sum + (LETTERS.find(([kind]) => kind.test(letter))?.[1] ?? 0.51), 0);
/** So much of a name fits on one line when it is as large as it may be. */
const LINE = 5;

/** The style sheet makes a name as large as its longest word allows, and as the number of its lines does. */
function shapeOf(name: string) {
  // A no-break space keeps its neighbours on one line, so they count as one word.
  const words = name.split(/[ \n]+/).map(widthOf);
  const widest = Math.max(1.5, ...words);
  const lines = words.reduce<number[]>((all, width) => {
    const longer = (all.at(-1) ?? Infinity) + widthOf(' ') + width;
    return longer <= Math.max(LINE, widest) ? [...all.slice(0, -1), longer] : [...all, width];
  }, []).length;
  return { '--widest': widest.toFixed(2), '--lines': lines } as CSSProperties;
}

function StopView({ stop, current, number, after, wide }: { stop: Stop; current: boolean; number: number; after: string; wide?: Wide }) {
  const t = useTranslations('chapter');
  const text = useTranslations('story');
  const { id, Extra } = stop;
  const name = text(`stops.${id}.name`);
  const on = (side: 'left' | 'right') =>
    stop.pieces.filter((each) => each.side === side && each.style !== 'pin' && each.style !== 'arc').map((each) => (
      <PieceView key={each.fact.id} piece={each} action={each.wide && wide && <button type="button" className="button button-quiet wide-open" onClick={(event) => wide.show(id, event.currentTarget)}>{text(`stops.${id}.wide.label`)}</button>} />
    ));
  const pins = stop.pieces.filter(({ style }) => style === 'pin');
  const arc = stop.pieces.find(({ style }) => style === 'arc');
  // The name changes sides, as in a book.
  const heading = (
    <div className="stop-heading">
      <h2 id={`${id}-name`} style={shapeOf(name)}>{name}</h2>
      <p className="tagline">{text(`stops.${id}.tagline`)}</p>
    </div>
  );
  return (
    <section id={id} aria-labelledby={`${id}-name`} className="stop" data-current={current || undefined} data-turned={number % 2 === 0 || undefined}>
      <div className="stop-main">
        {heading}
        {on(number % 2 === 0 ? 'right' : 'left')}
        {Extra && <Extra />}
      </div>
      <div className="stop-more">{on(number % 2 === 0 ? 'left' : 'right')}</div>
      {arc && <PieceView piece={arc} />}
      {pins.length > 0 && <div className="pins">{pins.map((each) => <PieceView key={each.fact.id} piece={each} />)}</div>}
      <div className="stop-foot">
        <div className="stop-know">
          {stop.more && <More stop={id} name={name} details={stop.more} current={current} />}
          <Sources of={stop.pieces} />
        </div>
        <a className="button button-quiet onward" href={`#${after}`}>{after === 'game' ? t('toGame') : text(`stops.${after}.name`)}</a>
      </div>
    </section>
  );
}
