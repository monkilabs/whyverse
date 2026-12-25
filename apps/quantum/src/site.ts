import dynamic from 'next/dynamic';
import { routesOf } from '@story/site';
import { CHAPTERS } from './chapters';

export const routes = routesOf({
  id: 'quantum',
  chapters: CHAPTERS,
  views: {
    'how-small': dynamic(() => import('./units/how-small/src')),
    light: dynamic(() => import('./units/light/src')),
    'double-slit': dynamic(() => import('./units/double-slit/src')),
    superposition: dynamic(() => import('./units/superposition/src')),
    uncertainty: dynamic(() => import('./units/uncertainty/src')),
    tunnelling: dynamic(() => import('./units/tunnelling/src')),
    entanglement: dynamic(() => import('./units/entanglement/src')),
    antimatter: dynamic(() => import('./units/antimatter/src')),
    machines: dynamic(() => import('./units/machines/src')),
  },
  texts: {
    'how-small': (locale) => import(`./units/how-small/texts/${locale}.json`),
    light: (locale) => import(`./units/light/texts/${locale}.json`),
    'double-slit': (locale) => import(`./units/double-slit/texts/${locale}.json`),
    superposition: (locale) => import(`./units/superposition/texts/${locale}.json`),
    uncertainty: (locale) => import(`./units/uncertainty/texts/${locale}.json`),
    tunnelling: (locale) => import(`./units/tunnelling/texts/${locale}.json`),
    entanglement: (locale) => import(`./units/entanglement/texts/${locale}.json`),
    antimatter: (locale) => import(`./units/antimatter/texts/${locale}.json`),
    machines: (locale) => import(`./units/machines/texts/${locale}.json`),
  },
});
