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
        piece('led-hours', S.led, 'number', 'right'),
        piece('led-bulb', S.nano, 'aside', 'right'),
      ],
      more: MORE.led,
    },
    {
      id: 'white',
      toy: { kind: 'dial', start: 0.0 },
      pieces: [
        piece('white-three', S.led, 'shout', 'left'),
        piece('white-quarter', S.ledpdf, 'question', 'right'),
      ],
      more: MORE.white,
    },
    {
      id: 'eye',
      toy: { kind: 'dial', start: 0.25 },
      pieces: [
        piece('eye-back', S.eye, 'shout', 'left'),
        piece('eye-ccd', S.phys, 'aside', 'right'),
      ],
      more: MORE.eye,
    },
    {
      id: 'fibre',
      toy: { kind: 'press', lasts: 6 },
      pieces: [
        piece('fibre-length', S.phys, 'number', 'left'),
        piece('fibre-inside', S.eye, 'question', 'right'),
      ],
      more: MORE.fibre,
    },
  ],
  gameFact: fact('game-mix', S.led),
};
