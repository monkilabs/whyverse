'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { BendTheLight } from './BendTheLight';

export default chapter('universe', STORY, () => import('../scenes'), BendTheLight);
