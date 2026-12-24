'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { ThroughTheWall } from './ThroughTheWall';

export default chapter('quantum', STORY, () => import('../scenes'), ThroughTheWall);
