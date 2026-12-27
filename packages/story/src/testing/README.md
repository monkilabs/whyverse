# Test rig

`@story/testing` puts a page around a chapter or a home page and plays its minigame. A test of a chapter's game:

```tsx
import { act } from '@testing-library/react';
import { installBrowser, messagesOf, playLevel, renderPage, SHARED } from '@story/testing';
import en from '../../content/en.json';
import site from '../../../content/en.json';
import View from '../src';

test('STAR-6 …', async () => {
  installBrowser();
  renderPage(<View />, 'en', messagesOf('en', site, en));
  const play = await playLevel(en.game.levels.old.title, { start: 'Start', check: en.game.check, won: 'You got it' });
  await play.check(); // as the level opens
  expect(play.hint()).toBe(en.game.hints.short);
  act(() => play.set(en.game.controls.mass, 0)); // the left end
  await play.check();
  expect(play.won()).toBe(true);
});
```

Run one project's tests: `NODE_OPTIONS=--experimental-vm-modules npx jest --config=apps/universe/jest.config.ts stars`.
