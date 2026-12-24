import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, type Mesh } from 'three';
import { CARD_VERTEX, NOISE, WORLD_VERTEX } from '../glsl';
import { LIGHT, useShader } from '../shader';
import type { ThingProps, Vec3 } from '../types';
import { pulse, Turning } from './common';

export interface StarLook {
  radius: number;
  /** The darkest lanes, the middle and the brightest spots of its surface. */
  colours: [string, string, string];
  /** The colour of the light around it, close by and farther out. */
  glow: [string, string];
  /** How big the bubbles on its surface are. The Sun has small ones, a giant has few and huge ones. */
  bubbles?: number;
  /** From 0 to 1: dark spots, and loops of gas at the edge. */
  activity?: number;
  /** How far its light reaches, in radii. */
  reach?: number;
  spin?: number;
  at?: Vec3;
  /** Changes the look with the stop's dial, from 0 to 1, and returns the size. `dark` is a spare colour to mix with. */
  byDial?: (dial: number, look: { colours: [Color, Color, Color]; glow: [Color, Color]; dark: Color }) => number;
}

/** A star that boils, throws up loops of gas, and has a corona like the one we see in an eclipse. */
export function star({ radius, colours, glow, bubbles = 1, activity = 0.6, reach = 3.2, spin = 0.12, at = [0, 0, 0], byDial }: StarLook) {
  return function Star({ controls, current }: ThingProps) {
    const body = useRef<Mesh>(null);
    const card = useRef<Mesh>(null);
    const live = useMemo(
      () => ({
        colours: colours.map((c) => new Color(c)) as [Color, Color, Color],
        glow: glow.map((c) => new Color(c)) as [Color, Color],
        dark: new Color(),
      }),
      [],
    );
    const each = (uniforms: Record<string, { value: unknown }>) => {
      uniforms['time']!.value = controls.current.time;
      uniforms['flare']!.value = current ? pulse(controls.current.poked, 0.35, 0.8, 3) : 0;
      uniforms['poked']!.value = current ? controls.current.poked : 1e6;
    };
    const surface = useShader(
      {
        vertexShader: WORLD_VERTEX,
        fragmentShader: /* glsl */ `
          uniform vec3 dark, middle, bright; uniform float time, flare, bubbles, activity;
          varying vec3 vNormalW, vWorld, vLocal;
          ${NOISE}
          void main() {
            vec3 p = normalize(vLocal) * 9.0 / bubbles;
            // Two slow rivers bend the pattern, so that it streams instead of sliding.
            vec3 river = vec3(noise(p * 0.55 + time * 0.03), noise(p * 0.55 + 31.0 - time * 0.025), noise(p * 0.55 + 57.0)) - 0.5;
            vec3 q = p + river * 2.6;
            float cells = fbm(q * 1.1 + vec3(0.0, time * 0.04, 0.0));
            // Grains: bubbles of hot gas with dark lanes between them, small ones on top of larger ones.
            float grain = noise(q * 5.0 + time * 0.1) * 0.4 + noise(p * 13.0 - time * 0.14) * 0.35 + noise(p * 29.0 + time * 0.2) * 0.25;
            float threads = pow(1.0 - abs(noise(q * 1.1 + 9.0) * 2.0 - 1.0), 7.0) * smoothstep(0.45, 0.7, cells);
            float heat = 0.24 + cells * 0.5 + (grain - 0.5) * 0.8;
            // Bright threads where the field is strong, and in the middle of them the spots:
            // a dark core, a collar of fine rays around it, and an even surface outside.
            float belt = exp(-pow((abs(normalize(vLocal).y) - 0.32) * 5.0, 2.0));
            float field = noise(p * 0.8 + 70.0) + (noise(p * 2.4 + 5.0) - 0.5) * 0.12;
            heat += smoothstep(0.55, 0.74, field) * belt * activity * (0.04 + grain * 0.34) + threads * (0.2 + flare * 0.9) * activity;
            float collar = smoothstep(0.745, 0.775, field) * belt, core = smoothstep(0.805, 0.822, field) * belt;
            float rays = noise(p * 26.0 + river * 9.0);
            heat = mix(heat, 0.26 + 0.20 * rays, collar * activity);
            heat = mix(heat, 0.03 + 0.05 * rays, core * activity);
            vec3 colour = heat < 0.55 ? mix(dark, middle, smoothstep(0.1, 0.55, heat)) : mix(middle, bright, smoothstep(0.55, 1.05, heat));
            // We look less deep into it near the edge, so it is dimmer and redder there.
            float edge = max(dot(normalize(vNormalW), normalize(cameraPosition - vWorld)), 0.0);
            colour *= mix(vec3(0.62, 0.42, 0.34), vec3(1.16), pow(edge, 0.55));
            colour += middle * pow(1.0 - edge, 7.0) * 1.1;
            gl_FragColor = vec4(colour * (0.96 + flare * 0.3), 1.0);
            #include <colorspace_fragment>
          }`,
      },
      { dark: live.colours[0], middle: live.colours[1], bright: live.colours[2], time: 0, flare: 0, poked: 1e6, bubbles, activity },
      each,
    );
    const corona = useShader(
      {
        vertexShader: CARD_VERTEX,
        fragmentShader: /* glsl */ `
          uniform vec3 near, far; uniform float time, flare, poked, reach, activity;
          varying vec2 vAt;
          ${NOISE}
          void main() {
            float r = length(vAt) * reach;
            if (r < 0.985 || r > reach) discard;
            vec2 way = vAt / length(vAt);
            float out_ = r - 1.0;
            // Streams of thin gas, straight near the star and spread out behind. Wide ones carry fine threads.
            float bend = (noise(vec3(way * 2.0, time * 0.02)) - 0.5) * out_ * 0.35;
            vec2 w = vec2(way.x * cos(bend) - way.y * sin(bend), way.x * sin(bend) + way.y * cos(bend));
            float wide = noise(vec3(w * 1.9 + 4.0, time * 0.012 + out_ * 0.12));
            float helmet = smoothstep(0.36, 0.78, wide);
            float threads = noise(vec3(w * 11.0, out_ * 0.7 - time * 0.03)) * 0.55 + noise(vec3(w * 34.0, out_ * 0.5 - time * 0.05)) * 0.45;
            threads = 0.62 + 0.75 * smoothstep(0.25, 0.8, threads);
            float inner = exp(-out_ * 11.0) * 1.15 + exp(-out_ * 3.6) * 0.2 * smoothstep(reach, reach * 0.45, r);
            float middle = exp(-out_ * 2.9) * (0.05 + 0.34 * helmet) * threads;
            float outer = pow(r, -3.4) * (0.012 + 0.17 * helmet * helmet) * threads;
            float fade = smoothstep(reach, reach * 0.45, r);
            vec3 colour = near * inner + mix(near, far, smoothstep(0.02, 0.5, out_)) * (middle + outer) * fade * (1.0 + flare * 0.5);
            // Loops of gas that stand on the edge.
            vec3 at = vec3(way * 6.0, out_ * 9.0 - time * 0.05);
            float arch = pow(1.0 - abs(noise(at) * 2.0 - 1.0), 6.0) * smoothstep(0.52, 0.72, noise(vec3(way * 3.1 + 20.0, time * 0.03)));
            float loops = arch * smoothstep(0.0, 0.012, out_) * exp(-out_ * mix(22.0, 9.0, flare)) * (0.7 + flare * 2.0) * activity;
            colour += near * vec3(1.0, 0.62, 0.5) * loops * 1.8;
            // A press: a bubble of gas leaves the star on one side.
            float front = 0.04 + poked * 0.62;
            float side = smoothstep(0.25, 0.95, dot(way, normalize(vec2(0.86, 0.5))) + (wide - 0.5) * 0.3);
            float shell = exp(-pow((out_ - front) / (0.05 + poked * 0.07), 2.0)) * side * (0.3 + noise(at * 1.7) * 1.2) * threads * exp(-poked * 0.75);
            colour += mix(near, vec3(1.0, 0.93, 0.85), 0.5) * shell * 0.8;
            gl_FragColor = vec4(colour, 1.0);
            #include <colorspace_fragment>
          }`,
      },
      { near: live.glow[0], far: live.glow[1], time: 0, flare: 0, poked: 1e6, reach, activity },
      each,
      LIGHT,
    );
    useFrame(() => {
      if (!byDial) return;
      const scale = byDial(controls.current.dial, live);
      body.current?.scale.setScalar(radius * scale);
      card.current?.scale.setScalar(radius * reach * scale);
    });
    return (
      <group position={at}>
        <Turning controls={controls} current={current} spin={spin}>
          <mesh ref={body} material={surface} scale={radius}>
            <sphereGeometry args={[1, 160, 96]} />
          </mesh>
        </Turning>
        <mesh ref={card} material={corona} scale={radius * reach} frustumCulled={false} renderOrder={2}>
          <planeGeometry args={[2, 2]} />
        </mesh>
      </group>
    );
  };
}
