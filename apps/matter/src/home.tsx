'use client';

import { Home } from '@story';
import { CHAPTERS } from './chapters';

export const HomePage = () => <Home site="matter" chapters={CHAPTERS} load={() => import('./home-scene')} />;
