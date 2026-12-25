'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { UntilTheyTouch } from './UntilTheyTouch';

export default chapter('matter', STORY, () => import('../scenes'), UntilTheyTouch);
