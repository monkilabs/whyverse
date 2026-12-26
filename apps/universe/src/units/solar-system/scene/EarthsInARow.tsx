import { useThree } from '@react-three/fiber';
import { isUpright, specks } from '@stage/things';
import type { ThingProps } from '@stage';
import { EARTHS_TO_THE_MOON } from '../src/planets';

const COUNT = Math.floor(EARTHS_TO_THE_MOON);

/** Copies of Earth, to measure with. They come one after the other once the wide view is there, each touching the one before. */
const Row = specks({
  count: COUNT,
  solid: true,
  shine: 0.12,
  // The first one touches Earth itself, whose radius is 1.
  make: (_, i) => ({ at: [2 + 2 * i, i / COUNT, 0], colour: '#1b4a80', size: 2 }),
  move: /* glsl */ `
    vec3 move(vec3 p) {
      float t = clamp((wide - 0.55) / 0.45, 0.0, 1.0);
      grow = smoothstep(0.0, 1.0, clamp((t * 1.12 - p.y) * 9.0, 0.0, 1.0));
      if (grow == 0.0) vTint.a = 0.0;
      return vec3(p.x, 0.0, 0.0);
    }`,
  // Seas, land and clouds. No two show the same side.
  skin: /* glsl */ `
    vec3 skin(vec3 n, float seed, vec3 colour) {
      vec3 p = n + seed * 40.0;
      vec3 ground = mix(colour, mix(vec3(0.05, 0.10, 0.03), vec3(0.24, 0.16, 0.08), noise(p * 4.0)), smoothstep(0.50, 0.56, fbm(p * 1.6)));
      return mix(ground, vec3(0.85, 0.89, 0.92), 0.9 * smoothstep(0.50, 0.74, fbm(p * vec3(2.6, 4.2, 2.6) + 9.0)));
    }`,
});

export function EarthsInARow(props: ThingProps) {
  const upright = useThree(({ size }) => isUpright(size));
  return (
    <group rotation-z={upright ? Math.PI / 2 : 0}>
      <Row {...props} />
    </group>
  );
}
