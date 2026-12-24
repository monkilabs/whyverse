'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { ZoomIn } from './ZoomIn';

export default chapter('quantum', STORY, () => import('../scenes'), ZoomIn);
