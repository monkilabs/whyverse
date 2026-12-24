'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { DarkMatterPuzzle } from './DarkMatterPuzzle';

export default chapter('universe', STORY, () => import('../scenes'), DarkMatterPuzzle);
