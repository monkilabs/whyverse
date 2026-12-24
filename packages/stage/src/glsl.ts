/** Soft random fields. `fbm` adds four of them, each finer than the one before. */
export const NOISE = /* glsl */ `
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float sum = 0.0, part = 0.5;
    for (int i = 0; i < 4; i++) { sum += part * noise(p); p = p * 2.03 + 11.7; part *= 0.5; }
    return sum;
  }
`;

/** The same fields, but read from one small picture (see `useGrain`). Many times cheaper, for programs that look often. */
export const GRAIN = /* glsl */ `
  uniform sampler2D grain;
  /* Two different fields, from 0 to 1, that repeat after 1. */
  vec4 grainAt(vec2 p) { return texture2D(grain, p); }
  float cloudAt(vec2 p) { return texture2D(grain, p).r * 0.55 + texture2D(grain, p * 2.7 + 0.31).r * 0.28 + texture2D(grain, p * 6.9 + 0.67).r * 0.17; }
`;

/** How a round, solid thing catches the studio's light. `n` and `eye` are directions as the camera sees them. */
export const SOLID = /* glsl */ `
  vec3 lit(vec3 colour, vec3 n, vec3 eye, float shine) {
    vec3 key = normalize(vec3(-0.6, 0.62, 0.52));
    float day = max(dot(n, key), 0.0);
    // Light that wraps around the edge, and what the dark room sends back from below and behind.
    float wrap = pow(clamp(dot(n, key) * 0.5 + 0.5, 0.0, 1.0), 2.4);
    vec3 room = mix(vec3(0.012, 0.045, 0.055), vec3(0.16, 0.19, 0.18), clamp(n.y * 0.5 + 0.5, 0.0, 1.0));
    float rim = pow(1.0 - max(dot(n, eye), 0.0), 3.0);
    vec3 half_ = normalize(key + eye);
    float spec = pow(max(dot(n, half_), 0.0), 90.0) * 1.6 + pow(max(dot(n, half_), 0.0), 14.0) * 0.12;
    float back = pow(max(dot(n, normalize(vec3(0.75, 0.05, -0.55))), 0.0), 2.0);
    return colour * (vec3(1.0, 0.95, 0.85) * (day * 0.95 + wrap * 0.28) + room) + (vec3(1.0, 0.96, 0.88) * spec + rim * vec3(0.10, 0.20, 0.20)) * shine + vec3(0.35, 0.62, 0.6) * back * (0.12 + rim * 0.7) * (0.25 + shine * 0.5);
  }
`;

/** For everything that has a day and a night side. */
export const WORLD_VERTEX = /* glsl */ `
  varying vec3 vNormalW, vWorld, vLocal;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/** A flat square that faces the camera. `vAt` runs from -1 to 1. */
export const CARD_VERTEX = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = position.xy;
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float size = length(modelMatrix[0].xyz);
    vec3 centre = modelMatrix[3].xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(centre + (right * position.x + up * position.y) * size, 1.0);
  }
`;

/** Points that shrink with distance. `size` is in world units, `tint` a colour. */
export const POINT_FRAGMENT = /* glsl */ `
  varying vec4 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vTint.rgb, vTint.a * glow * glow);
    #include <colorspace_fragment>
  }
`;

/**
 * A photon for `threads`: a short train of waves around the place where it is now. `u` is how far along it we are,
 * `long_` its half length, `fine` how tight the waves are, `swing` the direction in which it swings. `body` tells how much of it is here.
 */
export const PACKET = /* glsl */ `
  float chance(float n) { return fract(sin(n * 91.7) * 4375.5); }
  float body_(float u, float long_) { return exp(-u * u / (long_ * long_ * 0.16)); }
  vec3 packet(float u, float long_, float fine, float high, float swing) {
    float y = sin(u * fine - time * 8.0) * high * body_(u, long_);
    return vec3(u, cos(swing) * y, sin(swing) * y);
  }
  /* Light from red (0) to violet (1), as bright as our screens can show it. */
  vec3 hue(float x) {
    vec3 c = mix(vec3(1.0, 0.13, 0.05), vec3(1.0, 0.55, 0.05), smoothstep(0.0, 0.25, x));
    c = mix(c, vec3(0.35, 0.92, 0.25), smoothstep(0.25, 0.5, x));
    c = mix(c, vec3(0.08, 0.55, 1.0), smoothstep(0.5, 0.75, x));
    return mix(c, vec3(0.55, 0.16, 1.0), smoothstep(0.75, 1.0, x));
  }
`;

/**
 * A `skin` for small solid balls that makes a world of each: gas with bands, rock with craters, ice, seas or lava.
 * Which one, its own number decides. `colour` is what it is mostly made of. Needs `noise` and `fbm`.
 */
export const WORLDS = /* glsl */ `
  vec3 world(vec3 n, float seed, vec3 colour) {
    float a = time * 0.12 + seed * 40.0, lean = (fract(seed * 7.0) - 0.5) * 1.2;
    n.xy = mat2(cos(lean), -sin(lean), sin(lean), cos(lean)) * n.xy;
    n.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * n.xz;
    vec3 p = n + seed * 19.0; float kind = fract(seed * 13.7);
    if (kind < 0.42) {
      float bend = noise(n * vec3(3.0, 7.0, 3.0) + seed * 30.0) - 0.5;
      float band = 0.5 + 0.5 * sin(n.y * (9.0 + seed * 9.0) + bend * 3.4 + seed * 20.0), fine = fbm(vec3(n.x * 3.0, n.y * 17.0 + bend * 2.0, n.z * 3.0) + seed * 9.0);
      return mix(colour * 0.45, mix(colour, vec3(0.95, 0.90, 0.80), 0.45), band * 0.55 + fine * 0.55);
    }
    float land = fbm(p * 2.3), rough = fbm(p * 8.0);
    if (kind < 0.66) return mix(colour * 0.35, mix(colour, vec3(0.8, 0.74, 0.66), 0.35), smoothstep(0.25, 0.75, land * 0.6 + rough * 0.45));
    float cloud = smoothstep(0.50, 0.72, fbm(p * vec3(2.6, 4.6, 2.6) + 7.0));
    if (kind < 0.82) return mix(mix(vec3(0.01, 0.09, 0.14), mix(colour, vec3(0.30, 0.26, 0.15), 0.6), smoothstep(0.47, 0.53, land + rough * 0.1)), vec3(0.88), cloud * 0.9);
    float crack = pow(1.0 - abs(noise(p * 3.6 + rough) * 2.0 - 1.0), 9.0);
    if (kind < 0.93) return mix(vec3(0.70, 0.80, 0.80), vec3(0.18, 0.36, 0.40), crack) * (0.7 + 0.5 * rough);
    return mix(vec3(0.05, 0.03, 0.03), vec3(2.6, 0.62, 0.08), crack * smoothstep(0.3, 0.6, land)) * (0.6 + rough);
  }
`;

/** A `paint` for small points of light: each is a galaxy, a whirl or an even smudge, tilted its own way. */
export const GALAXIES = /* glsl */ `
  vec4 paint(vec2 p, float seed, vec3 colour) {
    float a = seed * 50.0, flat_ = mix(0.25, 1.0, fract(seed * 17.3));
    p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; p.y /= flat_;
    float r = length(p); if (r > 1.0) return vec4(0.0);
    float whirl = step(0.35, fract(seed * 7.7)), phase = atan(p.y, p.x) * 2.0 + log(r + 0.06) * 5.5;
    float arms = mix(1.0, 0.35 + 1.3 * pow(0.5 + 0.5 * sin(phase), 2.0) * (0.6 + 0.8 * noise(vec3(p * 9.0, seed * 40.0))), whirl * smoothstep(0.08, 0.3, r));
    vec3 c = mix(vec3(1.0, 0.76, 0.46), colour, smoothstep(0.05, 0.35, r)) * exp(-r * 3.4) * arms * 1.5 + vec3(1.0, 0.86, 0.64) * exp(-r * r * 90.0) * 1.8;
    return vec4(c, smoothstep(1.0, 0.7, r));
  }
`;
