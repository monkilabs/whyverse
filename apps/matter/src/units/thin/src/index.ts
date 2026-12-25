'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { HowManyPulls } from './HowManyPulls';

export default chapter('matter', STORY, () => import('../scenes'), HowManyPulls);
