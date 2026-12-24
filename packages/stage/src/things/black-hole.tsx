import { useShader } from '../shader';
import { CARD_VERTEX, NOISE } from '../glsl';
import type { ThingProps } from '../types';

export interface BlackHoleLook {
  /** The radius of its horizon in the world. */
  radius: number;
  /** The hot disk's colours, from the inside outwards. */
  disk?: [string, string];
  /** From 0 to 1. Without a disk only the bent starlight shows it. */
  diskAmount?: number;
  /** The colour of the sky that it bends. */
  haze?: string;
}

const REACH = 13;

/**
 * Follows each ray of light around the hole, step by step, as Einstein's equations bend it
 * (a hole that doesn't spin). The dial tips the disk, from below to above; a press throws a star in.
 */
export function blackHole({ radius, disk = ['#ffe2b4', '#e2560f'], diskAmount = 1, haze = '#06222b' }: BlackHoleLook) {
  return function BlackHole({ controls, current }: ThingProps) {
    const material = useShader(
      {
        vertexShader: CARD_VERTEX.replace('varying vec2 vAt;', 'varying vec2 vAt; varying vec3 vPoint, vCentre;').replace(
          'gl_Position =',
          'vCentre = centre; vPoint = centre + (right * position.x + up * position.y) * size; gl_Position =',
        ),
        fragmentShader: /* glsl */ `
          uniform float time, dial, poked, radius, diskAmount, turn; uniform vec3 hot, cool, haze;
          varying vec2 vAt; varying vec3 vPoint, vCentre;
          ${NOISE}
          vec3 stars(vec3 way) {
            vec3 sum = vec3(0.0);
            for (int i = 0; i < 2; i++) {
              vec3 p = way * (26.0 + float(i) * 23.0);
              vec3 cell = floor(p);
              float luck = hash(cell + 3.0);
              vec3 where = fract(p) - 0.5 - (vec3(hash(cell), hash(cell + 7.0), hash(cell + 13.0)) - 0.5) * 0.6;
              sum += step(0.86, luck) * smoothstep(0.16, 0.0, length(where)) * mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.85, 0.7), hash(cell + 19.0)) * (0.3 + luck * 0.9);
            }
            return sum + haze * (0.25 + 0.9 * smoothstep(0.3, 0.8, noise(way * 3.0)));
          }
          void main() {
            float far = length(vAt);
            if (far > 1.0) discard;
            // In units of the horizon, with the disk lying flat.
            vec3 eye = (cameraPosition - vCentre) / radius;
            vec3 way = normalize(vPoint - cameraPosition);
            // Tipped towards us, we see it from above.
            float tip = (0.5 - dial) * 1.5;
            mat3 lay = mat3(1.0, 0.0, 0.0, 0.0, cos(tip), sin(tip), 0.0, -sin(tip), cos(tip));
            vec3 p = lay * eye; way = lay * way;
            // Jump to where the bending starts to matter.
            float b = dot(p, way);
            float c = dot(p, p) - ${(REACH * REACH).toFixed(1)};
            float root = b * b - c;
            if (root < 0.0) discard;
            p += way * max(-b - sqrt(root), 0.0);
            vec3 spin = cross(p, way);
            float h2 = dot(spin, spin);
            vec3 light = vec3(0.0); float left = 1.0; bool fell = false;
            for (int i = 0; i < 130; i++) {
              float r2 = dot(p, p);
              float r = sqrt(r2);
              if (r < 1.0) { fell = true; break; }
              if (r > ${(REACH + 0.5).toFixed(1)}) break;
              float step_ = clamp(r * 0.085, 0.035, 0.6);
              way += -1.5 * h2 * p / (r2 * r2 * r) * step_;
              vec3 next = p + way * step_;
              if (p.y * next.y < 0.0 && left > 0.02) {
                vec3 hit = mix(p, next, abs(p.y) / (abs(p.y) + abs(next.y)));
                float at = length(hit);
                if (at > 2.6 && at < 9.0) {
                  float around = atan(hit.z, hit.x) + turn;
                  // Closer in, everything goes around faster.
                  float speed = 1.0 / sqrt(at);
                  float turned = around - time * 1.6 * speed / at * 2.6;
                  // A direction and not an angle: an angle jumps where the circle closes, and the clouds would show a seam there.
                  vec2 to = vec2(cos(turned), sin(turned));
                  float cloud = fbm(vec3(to * at * 0.9, at * 4.08)) * 0.62 + noise(vec3(at * 7.0, to * 0.8 + 2.0)) * 0.34 + noise(vec3(at * 24.0, to * 1.5 + 5.0)) * 0.24;
                  float body = smoothstep(2.6, 3.2, at) * smoothstep(9.0, 4.2, at) * (0.10 + 1.7 * cloud * cloud * cloud);
                  // What comes towards us looks brighter, what goes away dimmer.
                  vec3 run = normalize(vec3(-hit.z, 0.0, hit.x));
                  float push = pow(1.0 + dot(run, -normalize(way)) * -speed * 0.95, 3.0);
                  vec3 tone = mix(hot, cool, smoothstep(2.6, 6.6, at + (cloud - 0.5) * 1.6));
                  // A star that came too close, drawn out into a thread.
                  float path = 8.6 - poked * 1.7;
                  float thread = exp(-pow((at - path - mod(around + poked * 2.6, 6.2832) * 0.22) * 2.6, 2.0)) * exp(-mod(around + poked * 2.6, 6.2832) * 0.42);
                  if (poked < 5.0) light += left * vec3(0.55, 0.8, 1.0) * thread * 3.2 * smoothstep(2.4, 3.0, at);
                  float cover = clamp(body * diskAmount, 0.0, 0.92);
                  light += left * tone * body * push * 1.15 * diskAmount;
                  left *= 1.0 - cover;
                }
              }
              p = next;
            }
            if (!fell) light += stars(normalize(way) * lay) * left;
            // Beyond the bending, the page's own sky goes on.
            float edge = smoothstep(1.0, 0.8, far);
            float cover = fell ? 1.0 : max(1.0 - left, smoothstep(0.95, 0.35, far));
            gl_FragColor = vec4(light, edge * max(cover, clamp(max(light.r, light.b), 0.0, 1.0)));
            #include <colorspace_fragment>
          }`,
      },
      { time: 0, dial: 0.5, poked: 1e6, turn: 0, radius, diskAmount, hot: disk[0], cool: disk[1], haze },
      (uniforms) => {
        const now = controls.current;
        uniforms['time']!.value = now.time;
        uniforms['dial']!.value = now.dial;
        uniforms['poked']!.value = current ? now.poked : 1e6;
        if (current) (uniforms['turn']!.value as number) += now.turned;
      },
      { transparent: true, depthWrite: false },
    );
    return (
      <mesh material={material} scale={radius * REACH * 0.95} frustumCulled={false}>
        <planeGeometry args={[2, 2]} />
      </mesh>
    );
  };
}
