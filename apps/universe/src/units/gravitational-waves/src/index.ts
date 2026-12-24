'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { MatchTheChirp } from './MatchTheChirp';

export default chapter('universe', STORY, () => import('../scenes'), MatchTheChirp);
