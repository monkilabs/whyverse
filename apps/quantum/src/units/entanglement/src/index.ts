'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { BeatTheOdds } from './BeatTheOdds';

export default chapter('quantum', STORY, () => import('../scenes'), BeatTheOdds);
