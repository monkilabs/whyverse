'use client';

import { chapter } from '@story';
import { STORY } from '../story';
import { ReadTheSpectrum } from './ReadTheSpectrum';

export default chapter('universe', STORY, () => import('../scenes'), ReadTheSpectrum);
