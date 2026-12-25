'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { MakeItDecide } from './MakeItDecide';

export default chapter('matter', STORY, () => import('../scenes'), MakeItDecide);
