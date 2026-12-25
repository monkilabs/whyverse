'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { MixTheLight } from './MixTheLight';

export default chapter('matter', STORY, () => import('../scenes'), MixTheLight);
