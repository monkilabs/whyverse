'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { WhoseTrack } from './WhoseTrack';

export default chapter('quantum', STORY, () => import('../scenes'), WhoseTrack);
