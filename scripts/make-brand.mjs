// Draws everything that carries the sign: the icons, the world on the entry page
// and the picture that others see when somebody shares a link.
//
//   node scripts/make-brand.mjs
//
// The sign itself is in packages/story/src/brand.json, where the pages take it from too.
// CHROMIUM may name the browser to use.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = join(import.meta.dirname, '..');
const site = join(root, 'site');
const { box, night, day, moon } = JSON.parse(readFileSync(join(root, 'packages/story/src/brand.json'), 'utf8')).sign;
const INK = '#001219';
const [NIGHT, SAND, MINT] = ['#0b3a45', '#e9d8a6', '#94d2bd'];

const sign = (nightSide = NIGHT) =>
  `<circle cx="${night.cx}" cy="${night.cy}" r="${night.r}" fill="${nightSide}"/><path d="${day}" fill="${SAND}"/><circle cx="${moon.cx}" cy="${moon.cy}" r="${moon.r}" fill="${MINT}"/>`;
const svg = (inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}">${inside}</svg>\n`;
/** On its own ground, a little smaller, for places that the page doesn't control. */
const icon = (corner) => svg(`<rect width="${box}" height="${box}" rx="${corner}" fill="${INK}"/><g transform="translate(4.6 4.2) scale(.856)">${sign()}</g>`);

writeFileSync(join(site, 'brand', 'sign.svg'), svg(sign()));
writeFileSync(join(site, 'icon.svg'), icon(14));
await sharp(Buffer.from(icon(14)), { density: 300 }).resize(48, 48).png().toFile(join(site, 'icon-48.png'));
// Apple rounds the corners itself.
await sharp(Buffer.from(icon(0)), { density: 600 }).resize(180, 180).png().toFile(join(site, 'apple-touch-icon.png'));

const inline = (path, type) => `data:${type};base64,${readFileSync(join(root, path)).toString('base64')}`;
const map = (name) => inline(`apps/universe/public/space/maps/${name}.webp`, 'image/webp');
const font = (file, style, weight) =>
  `@font-face { font-family: Spectral; font-style: ${style}; font-weight: ${weight}; src: url(${inline(`node_modules/@fontsource/spectral/files/${file}`, 'font/woff2')}); }`;

/** The sign as a place: the Earth from above its night side, the Sun behind its shoulder, and the Moon as the dot. */
const WORLD = /* glsl */ `
  precision highp float;
  uniform vec2 size; uniform sampler2D earth, extra, night, moonMap;
  const float PI = 3.14159265;
  vec2 mapped(vec3 n) { return vec2(atan(n.x, n.z) / (2.0 * PI) + 0.5, asin(clamp(n.y, -1.0, 1.0)) / PI + 0.5); }
  mat3 turned(float lon, float lat) {
    float a = radians(-lon), b = radians(lat);
    return mat3(cos(a), 0.0, sin(a), 0.0, 1.0, 0.0, -sin(a), 0.0, cos(a)) * mat3(1.0, 0.0, 0.0, 0.0, cos(b), -sin(b), 0.0, sin(b), cos(b));
  }
  // The day side of the sign, with a soft edge: 1 in the Sun, 0 in the night.
  float lit(vec2 p) { return smoothstep(-2.6, 3.7, distance(p, vec2(27.4, 28.4)) - 15.0); }
  void main() {
    float unit = 57.0 / size.y;
    vec2 p = vec2(32.0 + (gl_FragCoord.x - size.x * 0.5) * unit, 32.7 - (gl_FragCoord.y - size.y * 0.5) * unit);
    vec4 colour = vec4(0.0);
    vec2 q = (p - vec2(${night.cx.toFixed(1)}, ${night.cy.toFixed(1)})) / ${night.r.toFixed(1)}; q.y = -q.y;
    float r = length(q), edge = unit / ${night.r.toFixed(1)};
    float sun = lit(p);
    float ahead = clamp(dot(normalize(q + 1e-5), normalize(vec2(4.6, 3.9))) * 0.5 + 0.5, 0.0, 1.0);
    if (r < 1.0 + edge) {
      vec3 n = vec3(q, sqrt(max(0.0, 1.0 - r * r)));
      vec2 at = mapped(turned(14.0, 38.0) * n);
      vec3 ground = texture2D(earth, at).rgb, more = texture2D(extra, at).rgb;
      float cloud = smoothstep(0.10, 0.82, more.b), wet = smoothstep(0.62, 0.30, more.g);
      vec3 day = mix(ground * 1.1, vec3(0.86, 0.90, 0.94), cloud * 0.9);
      vec3 c = day * pow(sun, 1.3) * 1.25;
      c += vec3(1.0, 0.86, 0.66) * wet * (1.0 - cloud) * pow(sun, 5.0) * 0.35;
      // The last light of the day is red.
      c *= mix(vec3(1.25, 0.72, 0.42), vec3(1.0), smoothstep(0.05, 0.6, sun));
      float dark = smoothstep(0.42, 0.0, sun);
      c += dark * (ground * vec3(0.03, 0.07, 0.10) + vec3(0.0, 0.024, 0.034) + vec3(0.08, 0.11, 0.12) * cloud * 0.5);
      c += dark * vec3(1.0, 0.70, 0.34) * pow(texture2D(night, at).r, 1.35) * (1.0 - cloud * 0.6) * 2.4;
      // Air, thicker towards the edge.
      float rim = pow(1.0 - n.z, 3.0);
      c += vec3(0.36, 0.74, 0.86) * rim * (0.10 + 1.15 * smoothstep(0.30, 0.95, ahead));
      colour = vec4(c, 1.0) * smoothstep(1.0 + edge, 1.0 - edge, r);
    }
    // The air above the horizon, seen against the dark.
    float above = max(0.0, r - 1.0);
    float glow = (exp(-above * 60.0) * 0.8 + exp(-above * 11.0) * 0.20) * smoothstep(0.34, 0.98, ahead);
    if (r > 1.0) colour += vec4(vec3(0.45, 0.80, 0.90) * glow, glow) * (1.0 - colour.a);
    vec2 m = (p - vec2(${moon.cx.toFixed(1)}, ${moon.cy.toFixed(1)})) / ${moon.r.toFixed(1)}; m.y = -m.y;
    float far = length(m), thin = unit / ${moon.r.toFixed(1)};
    if (far < 1.0 + thin) {
      vec3 n = vec3(m, sqrt(max(0.0, 1.0 - far * far)));
      float light = smoothstep(-0.25, 0.9, dot(n, normalize(vec3(0.62, 0.52, 0.60))));
      vec3 c = texture2D(moonMap, mapped(turned(0.0, 4.0) * n)).rgb * (0.05 + 1.7 * light) * vec3(0.93, 1.0, 0.97);
      colour = mix(colour, vec4(c, 1.0), smoothstep(1.0 + thin, 1.0 - thin, far));
    }
    // What is too bright keeps a little of its drawing.
    colour.rgb = mix(colour.rgb, 1.0 - 0.28 * exp(-(colour.rgb - 0.72) / 0.28), step(0.72, colour.rgb));
    gl_FragColor = vec4(min(colour.rgb, colour.a), colour.a);
  }`;

const browser = await chromium.launch({
  ...(process.env.CHROMIUM && { executablePath: process.env.CHROMIUM }),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function world(width, height) {
  const page = await browser.newPage();
  const url = await page.evaluate(
    async ({ width, height, shader, maps }) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
      const program = gl.createProgram();
      for (const [kind, source] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, shader]]) {
        const part = gl.createShader(kind);
        gl.shaderSource(part, source);
        gl.compileShader(part);
        if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(part));
        gl.attachShader(program, part);
      }
      gl.linkProgram(program);
      gl.useProgram(program);
      gl.viewport(0, 0, width, height);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      for (const [index, [name, source]] of Object.entries(maps).entries()) {
        const image = new Image();
        image.src = source;
        await image.decode();
        gl.activeTexture(gl.TEXTURE0 + index);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
        gl.uniform1i(gl.getUniformLocation(program, name), index);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return canvas.toDataURL('image/png');
    },
    { width, height, shader: WORLD, maps: { earth: map('earth'), extra: map('relief'), night: map('night'), moonMap: map('moon') } },
  );
  await page.close();
  return Buffer.from(url.split(',')[1], 'base64');
}

const big = await world(2200, 2800);
await sharp(big).resize(1100, 1400).webp({ quality: 82, alphaQuality: 90 }).toFile(join(site, 'brand', 'world.webp'));

const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<!doctype html><style>
  ${font('spectral-latin-200-normal.woff2', 'normal', 200)} ${font('spectral-latin-300-normal.woff2', 'normal', 300)} ${font('spectral-latin-300-italic.woff2', 'italic', 300)}
  body { margin: 0; width: 1200px; height: 630px; overflow: hidden; position: relative; background: ${INK}; color: ${SAND}; font-family: Spectral; }
  img { position: absolute; right: 64px; top: 28px; height: 574px; }
  p { position: absolute; left: 84px; margin: 0; letter-spacing: -0.03em; line-height: 1; }
  .name { top: 208px; margin-left: -10px; font-size: 138px; font-weight: 300; }
  .line { top: 372px; font-size: 46px; font-weight: 300; letter-spacing: -0.01em; color: #f5efdc; }
</style><img src="data:image/png;base64,${(await sharp(big).resize(880, 1120).png().toBuffer()).toString('base64')}"><p class="name"><i>Why</i>verse</p><p class="line">Science you can touch</p>`);
await page.evaluate(() => Promise.all([document.fonts.ready, ...Array.from(document.images, (image) => image.decode())]));
await sharp(await page.screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(join(site, 'share.jpg'));
await browser.close();
console.log('The brand is drawn: site/icon.svg, icon-48.png, apple-touch-icon.png, share.jpg and brand/');
