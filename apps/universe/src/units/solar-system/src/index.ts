'use client';

import { chapter } from '@story';
import { SlingshotGame } from '../../slingshot/src';
import { STORY } from '../story';

export default chapter('universe', STORY, () => import('../scenes'), SlingshotGame);
