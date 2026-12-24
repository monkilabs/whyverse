'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { SqueezeIt } from './SqueezeIt';

export default chapter('quantum', STORY, () => import('../scenes'), SqueezeIt);
