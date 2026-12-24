'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { TurnTheCoin } from './TurnTheCoin';

export default chapter('quantum', STORY, () => import('../scenes'), TurnTheCoin);
