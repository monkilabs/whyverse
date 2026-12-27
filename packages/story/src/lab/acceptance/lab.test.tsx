// Acceptance tests for story.lab. They prove what SPEC.md promises, through the
// unit's public interface (LabGame and starsFor, and ../contract), and they outlive the code:
// write them from the spec, without reading the rest of the folder. Each title starts with
// the ID of the requirement it proves.
import '@testing-library/jest-dom';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as fc from 'fast-check';
import { createProgress } from '@learning';
import { installBrowser, messagesOf, playLevel, renderPage } from '../../testing';
import { LabGame, starsFor } from '../LabGame';
import enShared from '../../../content/en.json';
import csShared from '../../../content/cs.json';
import type { Judge, LabControl, LabLevel, PictureProps } from '../contract';

// A flower pot instead of a real minigame, so that no editor's change breaks these tests.

const CLICKS = [1, 10, 100, 1000] as const;
const CONTROLS: readonly LabControl[] = [
  { id: 'water', kind: 'dial', min: 0, max: 10, step: 2 },
  { id: 'seeds', kind: 'clicks', of: CLICKS },
  { id: 'soil', kind: 'choice', options: ['sand', 'clay', 'loam'] },
];
const LEVELS: readonly [LabLevel, ...LabLevel[]] = [
  { id: 'cactus', uses: ['water', 'soil'], start: { water: 4, seeds: 1, soil: 'clay' } },
  { id: 'meadow', start: { water: 0, seeds: 10, soil: 'sand' } },
];
/** Both levels want sand and 6 litres; the meadow wants 100 seeds as well. */
const judge: Judge = (level, { water, seeds, soil }) => {
  if (Number(water) !== 6) return Number(water) < 6 ? 'dry' : 'wet';
  if (soil !== 'sand') return 'soil';
  return level === 'meadow' && seeds !== 100 ? 'few' : 'won';
};

const en = {
  title: 'The garden',
  game: {
    title: 'A flower pot',
    intro: 'Make it grow.',
    controls: { water: 'Water', seeds: 'Seeds', soil: 'Soil' },
    values: { water: '{n, number} litres', seeds: '{n, number} seeds' },
    options: { sand: 'light sand', clay: 'heavy clay', loam: 'good loam' },
    hints: { dry: 'It is thirsty.', wet: 'It is drowning.', soil: 'It does not like this soil.', few: 'Bees want more flowers.' },
    levels: {
      cactus: { title: 'One cactus', goal: 'Keep it alive.', takeaway: 'Even a cactus drinks.' },
      meadow: { title: 'A whole meadow', goal: 'Make the bees happy.', takeaway: 'Bees count flowers.' },
    },
  },
};
const cs: typeof en = {
  title: 'Zahrada',
  game: {
    title: 'Květináč',
    intro: 'Ať to roste.',
    controls: { water: 'Voda', seeds: 'Semínka', soil: 'Hlína' },
    values: { water: '{n, number} litrů', seeds: '{n, number} semínek' },
    options: { sand: 'lehký písek', clay: 'těžký jíl', loam: 'dobrá hlína' },
    hints: { dry: 'Má žízeň.', wet: 'Topí se.', soil: 'Tahle hlína jí nesedí.', few: 'Včely chtějí víc květů.' },
    levels: {
      cactus: { title: 'Jeden kaktus', goal: 'Udrž ho naživu.', takeaway: 'I kaktus pije.' },
      meadow: { title: 'Celá louka', goal: 'Udělej včelám radost.', takeaway: 'Včely počítají květy.' },
    },
  },
};
const TEXTS = { en, cs };
const LABELS = { en: enShared.game, cs: csShared.game };
const { controls, hints, levels } = en.game;

function Picture({ level, settings, verdict, onSet }: PictureProps) {
  return (
    <section aria-label="Picture">
      <p>{`${level}: ${settings.water} litres, ${settings.seeds} seeds, ${settings.soil}`}</p>
      <p>{verdict === null ? 'not checked' : `checked: ${verdict}`}</p>
      <button onClick={() => onSet('water', 8)}>Pour from the can</button>
    </section>
  );
}

function openLab(locale: 'en' | 'cs' = 'en') {
  installBrowser();
  const progress = createProgress('test', null);
  const lab = <LabGame chapter="garden" controls={CONTROLS} levels={LEVELS} judge={judge} Picture={Picture} progress={progress} moving={false} />;
  renderPage(lab, locale, messagesOf(locale, {}, TEXTS[locale]));
  return progress;
}
async function play(level: 'cactus' | 'meadow', locale: 'en' | 'cs' = 'en') {
  const progress = openLab(locale);
  const lab = await playLevel(TEXTS[locale].game.levels[level].title, LABELS[locale]);
  return { progress, lab, user: userEvent.setup() };
}

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const less = (control: string) => press(LABELS.en.less.replace('{control}', control));
const more = (control: string) => press(LABELS.en.more.replace('{control}', control));
const slider = (name: string) => screen.getByRole<HTMLInputElement>('slider', { name });
const says = (name: string) => slider(name).getAttribute('aria-valuetext');
const picture = () => screen.getByRole('region', { name: 'Picture' });
const announced = () => screen.getAllByRole('status').map((status) => status.textContent).join(' ');

describe('story.lab: the controls', () => {
  test.each([['en', '4 litres'], ['cs', '4 litrů']] as const)('LAB-1 a dial is a slider that says its name and value (%s)', async (locale, value) => {
    await play('cactus', locale);
    const name = TEXTS[locale].game.controls.water;
    expect(says(name)).toBe(value);
    expect(screen.getByText(name)).toBeVisible();
    expect(screen.getByText(value)).toBeVisible();
  });

  test.each(['en', 'cs'] as const)('LAB-1 a choice is a group of options that says its name and which one is chosen (%s)', async (locale) => {
    const { lab } = await play('cactus', locale);
    const { controls: names, options } = TEXTS[locale].game;
    const group = screen.queryByRole('group', { name: names.soil }) ?? screen.getByRole('radiogroup', { name: names.soil });
    const chosen = () => within(group).getAllByRole<HTMLInputElement>('radio').map((option) => option.checked);
    for (const option of Object.values(options)) expect(within(group).getByRole('radio', { name: option })).toBeInTheDocument();
    expect(chosen()).toEqual([false, true, false]);
    await lab.choose(options.loam);
    expect(chosen()).toEqual([false, false, true]);
  });

  test('LAB-2 two buttons change a dial by one step, and it stops at its ends', async () => {
    await play('cactus');
    const seen = [says(controls.water)];
    for (let times = 0; times < 5; times += 1) {
      await more(controls.water);
      seen.push(says(controls.water));
    }
    expect(seen).toEqual(['4 litres', '6 litres', '8 litres', '10 litres', '10 litres', '10 litres']);
    for (let times = 0; times < 7; times += 1) {
      await less(controls.water);
      seen.push(says(controls.water));
    }
    expect(seen.slice(6)).toEqual(['8 litres', '6 litres', '4 litres', '2 litres', '0 litres', '0 litres', '0 litres']);
  });

  test('LAB-2 the buttons are named after their dial, in the language of the page', async () => {
    const { user } = await play('cactus', 'cs');
    await user.click(screen.getByRole('button', { name: 'Voda: více' }));
    expect(says('Voda')).toBe('6 litrů');
    await user.click(screen.getByRole('button', { name: 'Voda: méně' }));
    expect(says('Voda')).toBe('4 litrů');
  });

  test('LAB-3 a dial with given values goes through exactly these, from low to high', async () => {
    const { lab } = await play('meadow');
    const values = CLICKS.map((n) => `${n.toLocaleString('en')} seeds`);
    // Along the slider, place by place.
    const { min, max, step } = slider(controls.seeds);
    const places: (string | null)[] = [];
    for (let place = Number(min); place <= Number(max); place += Number(step)) {
      act(() => lab.set(controls.seeds, place));
      places.push(says(controls.seeds));
    }
    expect(places).toEqual(values);
    // And with the buttons, from one end to the other.
    const pressed = [says(controls.seeds)];
    for (let times = 0; times < 4; times += 1) {
      await less(controls.seeds);
      pressed.unshift(says(controls.seeds));
    }
    expect(pressed).toEqual([values[0], ...values]);
  });

  test('LAB-4 a level shows only the controls it uses', async () => {
    await play('cactus');
    expect(screen.getAllByRole('slider')).toEqual([slider(controls.water)]);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.queryByText(controls.seeds)).not.toBeInTheDocument();
  });

  test('LAB-4 a level without a list shows all of them', async () => {
    await play('meadow');
    expect(screen.getAllByRole('slider')).toEqual([slider(controls.water), slider(controls.seeds)]);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  test('LAB-5 the picture always shows the current settings', async () => {
    const { lab } = await play('meadow');
    expect(picture()).toHaveTextContent('meadow: 0 litres, 10 seeds, sand');
    await more(controls.water);
    expect(picture()).toHaveTextContent('meadow: 2 litres, 10 seeds, sand');
    act(() => lab.set(controls.water, 10));
    expect(picture()).toHaveTextContent('meadow: 10 litres, 10 seeds, sand');
    act(() => lab.set(controls.seeds, 3));
    expect(picture()).toHaveTextContent('meadow: 10 litres, 1000 seeds, sand');
    await lab.choose(en.game.options.loam);
    expect(picture()).toHaveTextContent('meadow: 10 litres, 1000 seeds, loam');
    await lab.check();
    expect(picture()).toHaveTextContent('meadow: 10 litres, 1000 seeds, loam');
  });

  test('LAB-5 what the visitor sets in the picture shows in the picture and in the control', async () => {
    await play('cactus');
    await press('Pour from the can');
    expect(picture()).toHaveTextContent('cactus: 8 litres');
    expect(says(controls.water)).toBe('8 litres');
  });

  test('LAB-5 another level starts from its own settings', async () => {
    await play('cactus');
    await more(controls.water);
    await playLevel(levels.meadow.title, LABELS.en);
    expect(picture()).toHaveTextContent('meadow: 0 litres, 10 seeds, sand');
  });
});

describe('story.lab: the check', () => {
  test('LAB-6 the first or second check gives three stars, the third or fourth two, any later one a single star', async () => {
    expect([1, 2, 3, 4, 5, 6].map(starsFor)).toEqual([3, 3, 2, 2, 1, 1]);
    await fc.assert(fc.property(fc.integer({ min: 5, max: 1_000_000 }), (tries) => expect(starsFor(tries)).toBe(1)));
  });

  test.each([[1, 3], [2, 3], [3, 2], [4, 2], [5, 1], [7, 1]])('LAB-6 right settings at check %i win the level with %i stars', async (checks, stars) => {
    const { lab, progress } = await play('cactus');
    for (let miss = 1; miss < checks; miss += 1) {
      await lab.check();
      expect(lab.won()).toBe(false);
    }
    await more(controls.water);
    await lab.choose(en.game.options.sand);
    await lab.check();
    expect(lab.won()).toBe(true);
    expect(announced()).toContain(`${stars} star${stars === 1 ? '' : 's'} out of 3`);
    expect(progress.starsFor({ chapter: 'garden', level: 'cactus' })).toBe(stars);
  });

  test('LAB-6 the judge gets the level it has to judge', async () => {
    const { lab, progress } = await play('meadow');
    for (let step = 0; step < 3; step += 1) await more(controls.water); // enough for the cactus, not for the bees
    await lab.check();
    expect(lab.won()).toBe(false);
    expect(lab.hint()).toBe(hints.few);
    await more(controls.seeds);
    await lab.check();
    expect(lab.won()).toBe(true);
    expect(progress.starsFor({ chapter: 'garden', level: 'meadow' })).toBe(3);
  });

  test('LAB-7 a miss shows and announces the hint that the judge names, and the settings stay', async () => {
    const { lab, progress } = await play('cactus');
    const before = screen.getAllByRole('status');
    await lab.check();
    expect(screen.getByText(hints.dry)).toBeVisible();
    // Screen readers only notice a change in an element that was there before.
    expect(before.map((status) => status.textContent).join(' ')).toContain(hints.dry);
    expect(says(controls.water)).toBe('4 litres');
    expect(screen.getByRole('radio', { name: en.game.options.clay })).toBeChecked();
    expect(picture()).toHaveTextContent('cactus: 4 litres, 1 seeds, clay');
    expect(progress.finishedLevels('garden')).toBe(0);

    await more(controls.water); // goes on from where they were
    await lab.check();
    expect(announced()).toContain(hints.soil);
    expect(announced()).not.toContain(hints.dry);
  });

  test('LAB-7 the hint is in the language of the page', async () => {
    const { lab } = await play('cactus', 'cs');
    await lab.check();
    expect(lab.hint()).toBe(cs.game.hints.dry);
  });

  test.each<[string, () => unknown]>([
    ['a slider', () => fireEvent.change(slider(controls.water), { target: { value: '8' } })],
    ['a button beside it', () => less(controls.water)],
    ['a choice', () => userEvent.click(screen.getByRole('radio', { name: en.game.options.loam }))],
    ['the picture', () => press('Pour from the can')],
  ])('LAB-8 the hint goes away when the visitor changes a setting with %s', async (_with, change) => {
    const { lab } = await play('cactus');
    await lab.check();
    expect(announced()).toContain(hints.dry);
    await change();
    expect(announced()).not.toContain(hints.dry);
    expect(screen.queryByText(hints.dry)).not.toBeInTheDocument();
  });

  test('LAB-10 the picture learns how the settings do from a check, and forgets it with the next change', async () => {
    const { lab } = await play('cactus');
    expect(picture()).toHaveTextContent('not checked');
    await more(controls.water); // 6 litres, which is right
    expect(picture()).toHaveTextContent('not checked');
    await lab.check();
    expect(picture()).toHaveTextContent('checked: soil');
    await lab.choose(en.game.options.sand); // the answer
    expect(picture()).toHaveTextContent('not checked');
    await lab.check();
    expect(picture()).toHaveTextContent('checked: won');
  });

  test('LAB-9 a level can be started, set, missed and won with the keyboard alone', async () => {
    const progress = openLab();
    const user = userEvent.setup();
    const tabTo = async (role: 'button' | 'radio' | 'slider', name: string | RegExp) => {
      const target = screen.getByRole(role, { name });
      for (let tabs = 0; document.activeElement !== target; tabs += 1) {
        if (tabs > 40) throw new Error(`Tab never reaches "${name}"`);
        await user.tab();
      }
    };
    await tabTo('button', new RegExp(levels.meadow.title));
    await user.keyboard('{Enter}');
    await tabTo('button', LABELS.en.start);
    await user.keyboard('{Enter}');
    // A browser moves a native slider with the arrow keys; jsdom doesn't, so the test only gets there.
    await tabTo('slider', controls.water);
    expect(slider(controls.water)).toHaveAttribute('type', 'range');
    await tabTo('button', `${controls.water}: more`);
    await user.keyboard('{Enter}{Enter} ');
    expect(says(controls.water)).toBe('6 litres');
    await tabTo('radio', en.game.options.sand);
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: en.game.options.clay })).toBeChecked();
    await tabTo('button', LABELS.en.check);
    await user.keyboard('{Enter}');
    expect(announced()).toContain(hints.soil);
    await tabTo('radio', en.game.options.clay);
    await user.keyboard('{ArrowUp}');
    await tabTo('button', `${controls.seeds}: more`);
    await user.keyboard(' ');
    await tabTo('button', LABELS.en.check);
    await user.keyboard(' ');
    expect(progress.starsFor({ chapter: 'garden', level: 'meadow' })).toBe(3);
  });
});
