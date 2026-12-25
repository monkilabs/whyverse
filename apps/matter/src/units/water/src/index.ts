'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { HowMuchHeat } from './HowMuchHeat';

export default chapter('matter', STORY, () => import('../scenes'), HowMuchHeat);
