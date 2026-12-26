'use client';

import { Home, type StopNames } from '@story';
import { CHAPTERS } from './chapters';

export const HomePage = ({ stops }: { stops: StopNames }) => <Home site="universe" chapters={CHAPTERS} stops={stops} load={() => import('./home-scene')} />;
