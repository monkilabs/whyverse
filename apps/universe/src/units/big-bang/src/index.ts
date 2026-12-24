'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { CosmicTimeline } from './CosmicTimeline';

export default chapter('universe', STORY, () => import('../scenes'), CosmicTimeline);
