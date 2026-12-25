import type { BendJudge, Kind, RadiiOf, SideOf, Tracks, Way } from '../contract';

export const TRACKS: Tracks = {
  speed: { kind: 'electron', way: 'up', speed: 7, plate: false },
  twin: { kind: 'positron', way: 'up', speed: 5, plate: false },
  plate: { kind: 'positron', way: 'up', speed: 8, plate: true },
  last: { kind: 'electron', way: 'down', speed: 6, plate: true },
};

/** What is left of the speed behind the plate. */
const AFTER = 0.55;

/** An electron goes round clockwise in this field, a positron anticlockwise. So the side depends on the way as well. */
export const sideOf: SideOf = (kind, way) => ((kind === 'electron') === (way === 'up') ? 1 : -1);

export const radiiOf: RadiiOf = ({ way, speed, plate }) => {
  const after = plate ? speed * AFTER : speed;
  return way === 'up' ? { upper: after, lower: speed } : { upper: speed, lower: after };
};

export const judge: BendJudge = (level, settings) => {
  const track = TRACKS[level];
  if (!track) throw new Error(`Whose track is it has no level called ${level}`);
  const [kind, way, speed] = [settings['kind'] as Kind, settings['way'] as Way, Number(settings['speed'])];
  if (sideOf(kind, way) !== sideOf(track.kind, track.way)) return 'side';
  if (way !== track.way) return 'plate';
  if (speed < track.speed - 0.5) return 'slow';
  return speed > track.speed + 0.5 ? 'fast' : 'won';
};
