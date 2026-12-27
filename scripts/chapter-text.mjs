#!/usr/bin/env node
// Prints a chapter the way a visitor reads it, without the pictures: every word of the built page, in its order.
// The curious reader (.opencastle/agents/curious-reader.agent.md) gets this and nothing else.
//
//   npm run build:site && node scripts/chapter-text.mjs matter light en
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const [site, chapter, locale = 'en'] = process.argv.slice(2);
if (!site || !chapter) throw new Error('Which chapter? node scripts/chapter-text.mjs matter light en');
const file = join(import.meta.dirname, '..', 'dist', 'site', site, locale, chapter, 'index.html');
const { document } = new JSDOM(readFileSync(file, 'utf8')).window;
const { stops: toys } = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'apps', site, 'src', 'units', chapter, 'content', `${locale}.json`), 'utf8'));
const words = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
const all = (node, selector) => Array.from(node.querySelectorAll(selector));

const lines = [`# ${words(document.querySelector('h1'))}`, '', words(document.querySelector('.opening p')), ''];
for (const stop of all(document, 'section.stop')) {
  lines.push(`## ${words(stop.querySelector('h2'))}`, `(${words(stop.querySelector('.tagline'))})`, '');
  for (const piece of all(stop, '.piece, .pin')) {
    if (piece.matches('details')) lines.push(`- [a question, closed until it is pressed] ${words(piece.querySelector('summary'))}`, `  [when opened] ${words(piece.querySelector('p'))}`);
    else if (piece.querySelector('ol')) lines.push(...all(piece, 'li').map((step, i) => `- ${i + 1}. ${words(step)}`));
    else if (piece.matches('.why')) lines.push(`- ${words(piece.querySelector('.why-title'))}`, `  ${words(piece.querySelector('p'))}`);
    else lines.push(`- ${all(piece, ':scope > p').map(words).join(': ') || words(piece)}`);
  }
  const { label, done, low, high } = toys[stop.id]?.toy ?? {};
  if (label) lines.push(done ? `- [a button below the picture] ${label} [after it is pressed] ${done}` : `- [a slider below the picture] ${label}, from "${low}" to "${high}"`);
  const more = all(stop, '.more-list > li');
  if (more.length > 0) lines.push('- [behind a button with more facts]', ...more.map((fact) => `  - ${words(fact.querySelector('h4'))}: ${words(fact.querySelector('p'))}`));
  lines.push('');
}
const game = document.querySelector('#game');
lines.push(`## Minigame: ${words(game.querySelector('h2'))}`, '', words(game.querySelector('.game-head p')), '', words(game.querySelector('.game-real p')));
console.log(lines.join('\n'));
