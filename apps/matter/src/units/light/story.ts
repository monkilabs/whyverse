import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'light',
  stops: [
    {
      id: 'led',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('led-direct', S.led, 'shout', 'left'),
        piece('led-why', S.led, 'why', 'right'),
        piece('led-hours', S.led, 'number', 'right'),
        piece('led-bulb', S.nano, 'aside', 'right'),
      ],
      more: MORE.led,
    },
    {
      id: 'white',
      toy: { kind: 'dial', start: 0.0 },
      pieces: [
        piece('white-three', S.led, 'shout', 'right'),
        piece('white-why', S.led, 'why', 'left'),
        piece('white-quarter', S.ledpdf, 'question', 'left'),
      ],
      more: MORE.white,
    },
    {
      id: 'eye',
      toy: { kind: 'dial', start: 0.25 },
      pieces: [
        piece('eye-back', S.eye, 'shout', 'left'),
        piece('eye-why', S.eye, 'why', 'right'),
        piece('eye-ccd', S.phys, 'aside', 'right'),
      ],
      more: MORE.eye,
    },
    {
      id: 'fibre',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('fibre-inside', S.eye, 'shout', 'right'),
        piece('fibre-why', S.eye, 'why', 'left'),
      ],
      more: MORE.fibre,
    },
  ],
  gameFact: fact('game-mix', S.led),
};
