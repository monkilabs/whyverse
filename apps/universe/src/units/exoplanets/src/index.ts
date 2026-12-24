'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { PlanetHunter } from './PlanetHunter';

export default chapter('universe', STORY, () => import('../scenes'), PlanetHunter);
