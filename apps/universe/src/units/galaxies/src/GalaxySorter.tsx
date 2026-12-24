'use client';

import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { LabGame, type GameProps, type PictureProps } from '@story';
import { judge } from './sorter';

export function GalaxySorter(props: GameProps) {
  return (
    <LabGame
      {...props}
      chapter="galaxies"
      controls={[{ id: 'shape', kind: 'choice', options: ['spiral', 'barred', 'elliptical', 'irregular'] }]}
      levels={[
        { id: 'whirl', start: { shape: 'elliptical' } },
        { id: 'egg', start: { shape: 'spiral' } },
        { id: 'bar', start: { shape: 'irregular' } },
        { id: 'mess', start: { shape: 'barred' } },
        { id: 'edge', start: { shape: 'irregular' } },
      ]}
      judge={judge}
      Picture={Snapshot}
    />
  );
}

/** The same row of numbers for the same picture. */
function randomFor(name: string): () => number {
  let state = [...name].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Light = [x: number, y: number, size: number, colour: string, strength: number];

/** One light of the galaxy on a level's picture, 1 from the middle to the edge, before it is tipped. */
function lightOf(level: string, random: () => number): Light {
  const bell = () => Math.sqrt(-2 * Math.log(random() + 1e-9)) * Math.cos(random() * 6.283);
  const old = ['#ffd9a0', '#ffc98a', '#ffe9c8'][Math.floor(random() * 3)] ?? '#fff';
  const young = ['#9cc0ff', '#c4d8ff', '#ffffff', '#ff8fbf'][Math.floor(random() ** 1.4 * 4)] ?? '#fff';
  const kind = random();
  if (level === 'egg') {
    const out = random() ** 2.1;
    const a = random() * 6.283;
    return [Math.cos(a) * out, Math.sin(a) * out * 0.74, 1.6, old, 0.5];
  }
  if (level === 'mess') {
    const lump = Math.floor(random() ** 1.6 * 6);
    const [x, y] = [[0, 0], [0.3, -0.22], [-0.34, 0.12], [0.1, 0.36], [-0.1, -0.35], [0.52, 0.2]][lump] ?? [0, 0];
    return [x! + bell() * (0.09 + lump * 0.03), y! + bell() * 0.1, 1.5, kind < 0.3 ? old : young, 0.6];
  }
  if (level === 'edge') return kind < 0.3 ? [bell() * 0.12, bell() * 0.055, 1.5, old, 0.5] : [bell() * 0.42, bell() * 0.012, 1.5, kind < 0.6 ? old : young, 0.5];
  const bar = level === 'bar';
  if (kind < 0.24) return bar ? [bell() * 0.16, bell() * 0.035, 1.5, old, 0.5] : [bell() * 0.085, bell() * 0.085, 1.5, old, 0.55];
  const from = bar ? 0.34 : 0.1;
  const out = from + random() ** 0.8 * (1 - from);
  const a = (random() < 0.5 ? 0 : Math.PI) + Math.log(out / from) * (bar ? 2.6 : 2.7) + bell() * (0.13 + out * 0.13) * (kind > 0.85 ? 3 : 1);
  return [Math.cos(a) * out, Math.sin(a) * out, 1.4 + random() ** 8 * 2.4, kind > 0.9 ? old : young, 0.62];
}

/** How each picture is turned and tipped. */
const VIEWS: Readonly<Record<string, { turn: number; flat: number }>> = {
  whirl: { turn: 0.5, flat: 0.78 }, egg: { turn: -0.4, flat: 1 }, bar: { turn: 0.7, flat: 0.86 }, mess: { turn: 0.2, flat: 1 }, edge: { turn: -0.32, flat: 1 },
};

function Snapshot({ level }: PictureProps) {
  const t = useTranslations('story.game.picture');
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const paper = canvas.current?.getContext('2d');
    if (!paper) return;
    const random = randomFor(level);
    const { turn, flat } = VIEWS[level] ?? { turn: 0, flat: 1 };
    const [width, height] = [960, 600];
    paper.globalCompositeOperation = 'source-over';
    paper.fillStyle = '#001219';
    paper.fillRect(0, 0, width, height);
    paper.globalCompositeOperation = 'lighter';
    const dot = (x: number, y: number, size: number, colour: string, strength: number) => {
      paper.globalAlpha = strength;
      paper.fillStyle = colour;
      paper.beginPath();
      paper.arc(x, y, size, 0, 7);
      paper.fill();
    };
    for (let i = 0; i < 90; i++) dot(random() * width, random() * height, 0.6 + random() ** 6 * 2.4, random() < 0.3 ? '#ffb48a' : '#dfe8ff', 0.8);
    for (let i = 0; i < 15_000; i++) {
      const [x, y, size, colour, strength] = lightOf(level, random);
      const [across, down] = [x * 285, y * 285 * flat];
      dot(width / 2 + across * Math.cos(turn) - down * Math.sin(turn), height / 2 + across * Math.sin(turn) + down * Math.cos(turn), size, colour, strength * 0.55);
    }
    if (level === 'edge') {
      // A lane of dust in front of it.
      paper.globalCompositeOperation = 'source-over';
      paper.translate(width / 2, height / 2);
      paper.rotate(turn);
      for (let i = 0; i < 900; i++) dot((random() - 0.5) * 540 * random() ** 0.3, (random() - 0.5) * 7 + 3, 3.4, '#120a08', 0.42);
      paper.setTransform(1, 0, 0, 1, 0, 0);
    }
    paper.globalAlpha = 1;
  }, [level]);
  return <canvas ref={canvas} width={960} height={600} role="img" aria-label={t('label')} />;
}
