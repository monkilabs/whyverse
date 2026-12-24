'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { FindTheDoor } from './FindTheDoor';

export default chapter('quantum', STORY, () => import('../scenes'), FindTheDoor);
