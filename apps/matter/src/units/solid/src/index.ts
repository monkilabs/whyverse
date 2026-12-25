'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { TakeASeat } from './TakeASeat';

export default chapter('matter', STORY, () => import('../scenes'), TakeASeat);
