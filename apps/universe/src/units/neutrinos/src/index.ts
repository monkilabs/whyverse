'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { WhereFrom } from './WhereFrom';

export default chapter('universe', STORY, () => import('../scenes'), WhereFrom);
