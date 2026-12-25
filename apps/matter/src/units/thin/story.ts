import { checkedOn } from '@story/define';
import type { Story } from '@story/types';
import { MORE } from './more';
import { S } from './sources';

const { fact, piece } = checkedOn('2026-12-25');

export const STORY: Story = {
  id: 'thin',
  stops: [
    {
      id: 'pencil',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('pencil-tape', S.odinity, 'shout', 'left'),
        piece('pencil-million', S.odinity, 'number', 'right'),
        piece('pencil-write', S.odinity, 'aside', 'right'),
      ],
      more: MORE.pencil,
    },
    {
      id: 'net',
      toy: { kind: 'dial', start: 0.8 },
      pieces: [
        piece('net-steel', S.speech, 'shout', 'left'),
        piece('net-cat', S.legacy, 'question', 'right'),
      ],
      more: MORE.net,
    },
    {
      id: 'clear',
      toy: { kind: 'press', lasts: 7 },
      pieces: [
        piece('clear-see', S.legacy, 'shout', 'left'),
        piece('clear-tight', S.legacy, 'question', 'right'),
        piece('clear-screen', S.mail, 'aside', 'right'),
      ],
      more: MORE.clear,
    },
  ],
  gameFact: fact('game-pulls', S.odinity),
};
