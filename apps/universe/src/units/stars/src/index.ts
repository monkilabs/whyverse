'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { StarMaker } from './StarMaker';

export default chapter('universe', STORY, () => import('../scenes'), StarMaker);
