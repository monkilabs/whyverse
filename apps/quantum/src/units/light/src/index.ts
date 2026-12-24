'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { HitTheStep } from './HitTheStep';

export default chapter('quantum', STORY, () => import('../scenes'), HitTheStep);
