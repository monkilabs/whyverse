import dynamic from 'next/dynamic';
import { routesOf } from '@story/site';
import { CHAPTERS } from './chapters';

export const routes = routesOf({
  id: 'universe',
  chapters: CHAPTERS,
  views: {
    'solar-system': dynamic(() => import('./units/solar-system/src')),
    stars: dynamic(() => import('./units/stars/src')),
    exoplanets: dynamic(() => import('./units/exoplanets/src')),
    'black-holes': dynamic(() => import('./units/black-holes/src')),
    galaxies: dynamic(() => import('./units/galaxies/src')),
    'gravitational-waves': dynamic(() => import('./units/gravitational-waves/src')),
    neutrinos: dynamic(() => import('./units/neutrinos/src')),
    matter: dynamic(() => import('./units/matter/src')),
    'big-bang': dynamic(() => import('./units/big-bang/src')),
    'how-we-know': dynamic(() => import('./units/how-we-know/src')),
  },
  texts: {
    'solar-system': (locale) => import(`./units/solar-system/texts/${locale}.json`),
    stars: (locale) => import(`./units/stars/texts/${locale}.json`),
    exoplanets: (locale) => import(`./units/exoplanets/texts/${locale}.json`),
    'black-holes': (locale) => import(`./units/black-holes/texts/${locale}.json`),
    galaxies: (locale) => import(`./units/galaxies/texts/${locale}.json`),
    'gravitational-waves': (locale) => import(`./units/gravitational-waves/texts/${locale}.json`),
    neutrinos: (locale) => import(`./units/neutrinos/texts/${locale}.json`),
    matter: (locale) => import(`./units/matter/texts/${locale}.json`),
    'big-bang': (locale) => import(`./units/big-bang/texts/${locale}.json`),
    'how-we-know': (locale) => import(`./units/how-we-know/texts/${locale}.json`),
  },
});
