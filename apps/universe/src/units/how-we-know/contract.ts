// The public types of universe.how-we-know. Kept when the code is rebuilt:
// change it together with SPEC.md. `src` exports the chapter by default;
// `src/spectrum` exports `LINES`, `LEVELS` and `judge`.
import type { Judge } from '@story/lab/contract';

export type Element = 'hydrogen' | 'helium' | 'sodium' | 'calcium';

/** The wavelengths each element swallows, in nanometres. */
export type Lines = Readonly<Record<Element, readonly number[]>>;

export interface SpectrumLevel {
  element: Element;
  /** 0.1 when every wave has become a tenth longer. */
  stretch: number;
}

/** Levels `common`, `sun`, `galaxy`, `both`; the settings are `element` and `stretch`. */
export type SpectrumJudge = Judge;
