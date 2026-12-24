import { useMemo } from 'react';
import { BackSide } from 'three';
import { useGrain } from '../grain';
import { GRAIN } from '../glsl';
import { useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { together, Turning } from './common';
import { specks } from './specks';
import { spiralStar } from './spiral';

export interface GalaxyLook {
  arms: number;
  /** How tightly the arms are wound. */
  twist: number;
  /** From the middle to the edge. */
  radius?: number;
  /** How many single stars are drawn on top of the glow of all the others. */
  stars?: number;
  /** How much dark dust lies along the arms. */
  dust?: number;
  spin?: number;
  tilt?: Vec3;
  at?: Vec3;
  /** Extra lines for the program: change `light`, `dark` or `glow` at `p`. Reads `time`, `dial` and `poked`. */
  change?: string;
  /** How much of the haze is there, from 0 to 1: a number for the program, such as `dial`. */
  shown?: string;
  /** The same for the single stars: the body of a `move` program. */
  move?: string;
}

/** The glow of billions of stars and the dust between them, looked through sheet by sheet. */
function haze({ arms, twist, radius = 1, dust = 1, change = '', shown = '1.0' }: GalaxyLook) {
  return function Haze({ controls, current }: ThingProps) {
    const grain = useGrain();
    const material = useShader(
      {
        vertexShader: /* glsl */ `
          varying vec3 vPlace, vEye;
          void main() {
            vPlace = position;
            vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float time, dial, poked;
          varying vec3 vPlace, vEye;
          ${GRAIN}
          void main() {
            vec3 way = normalize(vPlace - vEye);
            float mid = dot(-vEye, way), h2 = dot(vEye, vEye) - mid * mid;
            if (h2 > 1.0) discard;
            float reach = sqrt(1.0 - h2), flat_ = max(abs(way.y), 0.16);
            // The bulge is round: half of it lies before the disk, half behind.
            float cross_ = -vEye.y / way.y;
            vec3 before = vec3(0.0), behind = vec3(0.0);
            for (int i = 0; i < 12; i++) {
              float t = mid + (float(i) + 0.5 - 6.0) / 6.0 * min(reach, 0.62);
              vec3 p = (vEye + way * t) * vec3(1.0, 1.7, 1.0);
              vec3 light = vec3(1.0, 0.76, 0.46) * (exp(-dot(p, p) * 150.0) * 2.6 + exp(-length(p) * 14.0) * 0.6) * min(reach, 0.62) / 6.0 * 4.0;
              if (t < cross_) before += light; else behind += light;
            }
            vec3 sum = vec3(0.0), left = vec3(1.0);
            // The disk is thin, so a few sheets of it are enough, each with all of its detail.
            for (int i = 0; i < 5; i++) {
              float sheet_ = (float(i) - 2.0) * 0.0028 * -sign(way.y);
              float t = (sheet_ - vEye.y) / way.y;
              if (t < 0.0) continue;
              vec3 p = vEye + way * t;
              float r = length(p.xz);
              if (r > 1.0) continue;
              float wound = log(max(r, 0.02) / 0.16) * ${twist.toFixed(3)};
              float around = atan(p.z, p.x);
              // Unwound, the arms are straight, and so the same clouds get drawn out along them.
              vec2 q = mat2(cos(wound), -sin(wound), sin(wound), cos(wound)) * p.xz;
              vec4 soft = grainAt(q * 0.55), fine = grainAt(q * 1.7 + soft.xy * 0.10), dots = grainAt(p.xz * 3.1 + soft.zw * 0.16), dust_ = grainAt(q * 4.3 + fine.xy * 0.16);
              vec4 tiny = grainAt(p.xz * 9.7 + dots.xy * 0.2);
              float phase = ${arms.toFixed(1)} * (around - wound) + (soft.g - 0.5) * 1.9 + (fine.g - 0.5) * 0.9 + (dust_.g - 0.5) * 0.35;
              float arm = pow(0.5 + 0.5 * cos(phase), 2.4);
              float disk = exp(-r * 2.9) * smoothstep(1.0, 0.5, r) * smoothstep(0.02, 0.2, r);
              float mottle = 0.2 + 1.5 * fine.r * dots.g + 0.9 * tiny.r * dust_.a;
              vec3 light = mix(vec3(1.0, 0.82, 0.62), vec3(0.56, 0.74, 1.0), smoothstep(0.10, 0.46, r)) * disk * (0.16 + arm * (0.2 + 2.3 * soft.r) * mottle) * 1.05;
              // Knots of young blue stars, and clouds of hydrogen that glow around them.
              light += vec3(0.55, 0.78, 1.0) * pow(dots.r * tiny.g * 1.8, 5.0) * arm * disk * 7.0;
              light += vec3(1.0, 0.30, 0.34) * pow(max(dots.a * tiny.b * 1.9 - 0.72, 0.0), 1.4) * arm * disk * 22.0;
              // Dust lies on the inner edge of each arm, in torn threads.
              float lane = pow(0.5 + 0.5 * cos(phase + 1.0), 3.5);
              float thread = smoothstep(0.36, 0.74, dust_.r * 0.6 + tiny.a * 0.25 + fine.a * 0.25);
              float dark = (lane * 1.6 + 0.16) * (0.1 + 1.3 * thread) * smoothstep(0.03, 0.12, r) * smoothstep(0.98, 0.5, r) * exp(-abs(float(i) - 2.0) * 0.8) * ${(dust * 0.98).toFixed(2)};
              float glow = 1.0;
              ${change}
              sum += left * light * glow / flat_ * 0.155;
              left *= exp(-dark * vec3(0.72, 1.0, 1.42) / flat_);
            }
            sum = before + sum + left * behind;
            float hidden = 1.0 - (left.r + left.g + left.b) / 3.0;
            float bright = max(sum.r, max(sum.g, sum.b));
            if (!(bright < 1000.0)) discard;
            gl_FragColor = vec4(sum, clamp(max(bright * 1.6, hidden * 0.85), 0.0, 1.0));
            // Mixed over the sky, so the colour is given in full.
            gl_FragColor.rgb /= max(gl_FragColor.a, 0.02);
            gl_FragColor.a *= ${shown};
            #include <colorspace_fragment>
          }`,
      },
      { grain, time: 0, dial: 0.5, poked: 1e6 },
      (uniforms) => {
        uniforms['time']!.value = controls.current.time;
        uniforms['dial']!.value = controls.current.dial;
        uniforms['poked']!.value = current ? controls.current.poked : 1e6;
      },
      { side: BackSide, transparent: true, depthWrite: false },
    );
    return (
      <mesh material={material} scale={radius} frustumCulled={false}>
        <sphereGeometry args={[1, 48, 24]} />
      </mesh>
    );
  };
}

/** A spiral galaxy as a large telescope shows it. */
export function galaxy(look: GalaxyLook) {
  const { arms, twist, radius = 1, stars = 44_000, spin = 0.3, tilt = [0, 0, 0], at = [0, 0, 0], move } = look;
  const Both = together(
    haze(look),
    specks({
      count: stars,
      make: (random, i) => {
        const star = spiralStar(random, i, arms, twist);
        return { ...star, at: star.at.map((x) => x * radius) as Vec3, size: star.size * 0.5 * radius, strength: (star.strength ?? 1) * 0.62 * Math.max(0.12, 1.08 - Math.hypot(...star.at)) };
      },
      ...(move && { move }),
    }),
  );
  return function Galaxy(props: ThingProps) {
    const still = useMemo<ThingProps>(() => ({ ...props, current: props.current }), [props]);
    return (
      <group position={at} rotation={tilt}>
        <Turning controls={props.controls} current={props.current} spin={spin}>
          <Both {...still} />
        </Turning>
      </group>
    );
  };
}
