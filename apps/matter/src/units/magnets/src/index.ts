'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { TurnTheNeedle } from './TurnTheNeedle';

export default chapter('matter', STORY, () => import('../scenes'), TurnTheNeedle);
