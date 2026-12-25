import dynamic from 'next/dynamic';
import { routesOf } from '@story/site';
import { CHAPTERS } from './chapters';

export const routes = routesOf({
  id: 'matter',
  chapters: CHAPTERS,
  views: {
    solid: dynamic(() => import('./units/solid/src')),
    water: dynamic(() => import('./units/water/src')),
    magnets: dynamic(() => import('./units/magnets/src')),
    switch: dynamic(() => import('./units/switch/src')),
    light: dynamic(() => import('./units/light/src')),
    floating: dynamic(() => import('./units/floating/src')),
    climbing: dynamic(() => import('./units/climbing/src')),
    thin: dynamic(() => import('./units/thin/src')),
  },
  texts: {
    solid: (locale) => import(`./units/solid/texts/${locale}.json`),
    water: (locale) => import(`./units/water/texts/${locale}.json`),
    magnets: (locale) => import(`./units/magnets/texts/${locale}.json`),
    switch: (locale) => import(`./units/switch/texts/${locale}.json`),
    light: (locale) => import(`./units/light/texts/${locale}.json`),
    floating: (locale) => import(`./units/floating/texts/${locale}.json`),
    climbing: (locale) => import(`./units/climbing/texts/${locale}.json`),
    thin: (locale) => import(`./units/thin/texts/${locale}.json`),
  },
});
