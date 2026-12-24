'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { GalaxySorter } from './GalaxySorter';

export default chapter('universe', STORY, () => import('../scenes'), GalaxySorter);
