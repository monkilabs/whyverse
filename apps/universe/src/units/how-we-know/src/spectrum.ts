import type { Lines, SpectrumJudge, SpectrumLevel } from '../contract';

/** The strongest lines in visible light, from laboratory measurements (NIST Atomic Spectra Database). */
export const LINES: Lines = {
  hydrogen: [410.2, 434.0, 486.1, 656.3],
  helium: [402.6, 447.1, 471.3, 492.2, 501.6, 587.6, 667.8],
  sodium: [498.3, 568.8, 589.0, 589.6, 615.4],
  calcium: [393.4, 396.8, 422.7, 445.5, 527.0, 558.9, 616.2, 643.9],
};

export const LEVELS: Readonly<Record<string, SpectrumLevel>> = {
  common: { element: 'hydrogen', stretch: 0 },
  sun: { element: 'helium', stretch: 0 },
  galaxy: { element: 'hydrogen', stretch: 0.07 },
  both: { element: 'calcium', stretch: 0.12 },
};

export const judge: SpectrumJudge = (id, settings) => {
  const level = LEVELS[id];
  if (!level) throw new Error(`Read the spectrum has no level called ${id}`);
  if (settings['element'] !== level.element) return 'element';
  const off = Number(settings['stretch']) - level.stretch;
  if (Math.abs(off) <= 0.0051) return 'won';
  return off < 0 ? 'more' : 'less';
};
