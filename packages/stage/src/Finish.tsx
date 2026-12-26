import { type RefObject, useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending, HalfFloatType, Mesh, NoBlending, OrthographicCamera, PlaneGeometry, RGBAFormat, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget,
  type Texture, type WebGLRenderer,
} from 'three';
import { LONGEST_STEP } from './shader';
import type { Controls } from './types';

const STEPS = 6;
const QUAD = 'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

/** Takes the light that is too bright for the screen, at half the size of the picture before it. */
const SHRINK = /* glsl */ `
  uniform sampler2D from; uniform vec2 pixel; uniform float first; varying vec2 vAt;
  vec3 at(float x, float y) { return min(texture2D(from, vAt + pixel * vec2(x, y)).rgb, vec3(24.0)); }
  void main() {
    vec3 c = at(0.0, 0.0) * 0.125 + (at(-2.0, 2.0) + at(2.0, 2.0) + at(-2.0, -2.0) + at(2.0, -2.0)) * 0.03125
      + (at(0.0, 2.0) + at(-2.0, 0.0) + at(2.0, 0.0) + at(0.0, -2.0)) * 0.0625 + (at(-1.0, 1.0) + at(1.0, 1.0) + at(-1.0, -1.0) + at(1.0, -1.0)) * 0.125;
    if (first > 0.5) { float bright = max(c.r, max(c.g, c.b)); c *= smoothstep(0.85, 2.0, bright); }
    gl_FragColor = vec4(c, 1.0);
  }`;
const GROW = /* glsl */ `
  uniform sampler2D from; uniform vec2 pixel; varying vec2 vAt;
  vec3 at(float x, float y) { return texture2D(from, vAt + pixel * vec2(x, y)).rgb; }
  void main() {
    gl_FragColor = vec4((at(-1.0, 1.0) + at(1.0, 1.0) + at(-1.0, -1.0) + at(1.0, -1.0) + 2.0 * (at(0.0, 1.0) + at(-1.0, 0.0) + at(1.0, 0.0) + at(0.0, -1.0)) + 4.0 * at(0.0, 0.0)) / 16.0, 0.82);
  }`;
const JOIN = /* glsl */ `
  uniform sampler2D from, glow; uniform float amount, alone; uniform vec3 calm; varying vec2 vAt;
  void main() {
    vec3 c = texture2D(from, vAt).rgb + texture2D(glow, vAt).rgb * amount;
    // Like film: what is brighter than the screen can show gets softer and whiter, and is not cut off.
    float top = max(c.r, max(c.g, c.b));
    float held = top < 0.7 ? top : 0.7 + 0.3 * (1.0 - exp(-(top - 0.7) / 0.42));
    c = mix(c * (held / max(top, 0.0001)), vec3(held), smoothstep(1.2, 7.0, top) * 0.75);
    // Words stand on both sides. What shines that far is held down to a dim glow behind them, and the dark sky stays as it is.
    if (calm.x > 0.0) {
      float out_ = length((vAt - vec2(0.5, calm.z)) * vec2(calm.y, 0.5)) / calm.x;
      c *= mix(1.0, 0.05 / (0.05 + max(max(c.r, max(c.g, c.b)) - 0.02, 0.0)), smoothstep(1.0, 1.3, out_) * (1.0 - alone));
    }
    // A grain finer than one step of brightness, or soft edges would show as bands.
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 420.0;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

const shaderOf = (fragmentShader: string, uniforms: Record<string, unknown>, adds = false) =>
  new ShaderMaterial({
    vertexShader: QUAD, fragmentShader, depthTest: false, depthWrite: false, transparent: adds, blending: adds ? AdditiveBlending : NoBlending,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([name, value]) => [name, { value }])),
  });

const targetOf = (samples = 0, depth = false) => new WebGLRenderTarget(4, 4, { type: HalfFloatType, format: RGBAFormat, samples, depthBuffer: depth });

/**
 * The last step of every frame. The scene is drawn with more light than a screen can show,
 * and the surplus spills over into a glow, as in an eye or a lens.
 * `beside`: words stand beside the thing. It says how large the thing is and where its middle is, as shares of the height.
 * In a wide view there are no words, and the picture has all of the window.
 */
export function Finish({ controls, amount = 0.55, beside }: { controls: RefObject<Controls>; amount?: number; beside?: { radius: number; middle: number } | undefined }) {
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const scene = useThree((state) => state.scene);
  const kit = useMemo(() => {
    const picture = targetOf(4, true);
    const glows = Array.from({ length: STEPS }, () => targetOf());
    const shrink = shaderOf(SHRINK, { from: null, pixel: new Vector2(), first: 0 });
    const grow = shaderOf(GROW, { from: null, pixel: new Vector2() }, true);
    const join = shaderOf(JOIN, { from: picture.texture, glow: glows[0]!.texture, amount, alone: 0, calm: new Vector3() });
    const quad = new Mesh(new PlaneGeometry(2, 2));
    quad.frustumCulled = false;
    return { picture, glows, shrink, grow, join, quad, eye: new OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, [amount]);

  useEffect(() => {
    let [width, height] = [Math.max(1, Math.round(size.width * dpr)), Math.max(1, Math.round(size.height * dpr))];
    kit.picture.setSize(width, height);
    for (const glow of kit.glows) {
      [width, height] = [Math.max(1, width >> 1), Math.max(1, height >> 1)];
      glow.setSize(width, height);
    }
    // Scenes that get ready ahead of time have to know what they are drawn into.
    scene.userData['target'] = kit.picture;
  }, [kit, size.width, size.height, dpr, scene]);

  useLayoutEffect(() => {
    (kit.join.uniforms['calm']!.value as Vector3).set(beside?.radius ?? 0, size.width / size.height, beside?.middle ?? 0);
  }, [kit, beside?.radius, beside?.middle, size.width, size.height]);

  useEffect(() => () => {
    for (const each of [kit.picture, ...kit.glows, kit.shrink, kit.grow, kit.join, kit.quad.geometry]) each.dispose();
  }, [kit]);

  useFrame(({ gl, scene: all, camera }, delta) => {
    const { picture, glows, shrink, grow, join, quad, eye } = kit;
    const paint = (material: ShaderMaterial, onto: WebGLRenderTarget | null, renderer: WebGLRenderer = gl) => {
      quad.material = material;
      renderer.setRenderTarget(onto);
      renderer.render(quad, eye);
    };
    const feed = (material: ShaderMaterial, from: WebGLRenderTarget) => {
      material.uniforms['from']!.value = from.texture satisfies Texture;
      (material.uniforms['pixel']!.value as Vector2).set(1 / from.width, 1 / from.height);
    };
    gl.setRenderTarget(picture);
    gl.render(all, camera);
    glows.forEach((glow, i) => {
      feed(shrink, i === 0 ? picture : glows[i - 1]!);
      shrink.uniforms['first']!.value = i === 0 ? 1 : 0;
      paint(shrink, glow);
    });
    gl.autoClear = false;
    for (let i = STEPS - 1; i > 0; i--) {
      feed(grow, glows[i]!);
      paint(grow, glows[i - 1]!);
    }
    gl.autoClear = true;
    // As soon as the words are back, what is still on its way behind them is held down again.
    const { widens, moving } = controls.current;
    const alone = join.uniforms['alone']!;
    alone.value += ((widens ? 1 : 0) - alone.value) * (moving ? 1 - Math.exp(-Math.min(delta, LONGEST_STEP) * 9) : 1);
    paint(join, null);
  }, 1);
  return null;
}
