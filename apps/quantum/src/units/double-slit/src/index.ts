'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { MatchTheStripes } from './MatchTheStripes';

export default chapter('quantum', STORY, () => import('../scenes'), MatchTheStripes);
