'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { WhoFloats } from './WhoFloats';

export default chapter('matter', STORY, () => import('../scenes'), WhoFloats);
