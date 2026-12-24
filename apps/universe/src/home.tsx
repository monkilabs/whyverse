'use client';

import { Home } from '@story';
import { CHAPTERS } from './chapters';

export const HomePage = () => <Home site="universe" chapters={CHAPTERS} load={() => import('./home-scene')} />;
