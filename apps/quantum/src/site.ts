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
    'how-small': (locale) => import(`./units/how-small/content/${locale}.json`),
    light: (locale) => import(`./units/light/content/${locale}.json`),
    'double-slit': (locale) => import(`./units/double-slit/content/${locale}.json`),
    superposition: (locale) => import(`./units/superposition/content/${locale}.json`),
    uncertainty: (locale) => import(`./units/uncertainty/content/${locale}.json`),
    tunnelling: (locale) => import(`./units/tunnelling/content/${locale}.json`),
    entanglement: (locale) => import(`./units/entanglement/content/${locale}.json`),
    antimatter: (locale) => import(`./units/antimatter/content/${locale}.json`),
    machines: (locale) => import(`./units/machines/content/${locale}.json`),
  },
});
