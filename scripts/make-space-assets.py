#!/usr/bin/env python3
"""
Makes the pictures the space scenes need from the maps of Solar System Scope
(CC BY 4.0, https://www.solarsystemscope.com/textures/): smaller maps, a strip
of Saturn's rings, a small globe of each world for Slingshot, and the positions
of the brightest stars. The Earth has three maps: by day, by night, and one with
its heights (red), how rough it is (green) and its clouds (blue). They come from
the examples of Three.js (examples/textures/planets), at 4096 pixels.

    pip install opencv-python-headless numpy
    python3 scripts/make-space-assets.py <folder with the maps>

It writes to apps/universe/public/space/. Run it only when a map changes.
"""
import os
import sys

import cv2
import numpy as np

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../apps/universe/public/space')

# World -> file name of its map, width of the small copy
MAPS = {
    'sun': ('sunmap', 1600), 'mercury': ('mercurymap', 1600), 'venus': ('venusmap', 800),
    'earth': ('earth_day_4096', 2400), 'moon': ('moonmap2k', 1600), 'mars': ('marsmap2k', 1600),
    'jupiter': ('jupitermap', 1600), 'saturn': ('saturnmap', 1600), 'uranus': ('uranusmap', 800),
    'neptune': ('neptunemap', 800),
}

# For the small globes: how far the axis leans to the right, in degrees, and
# which part of the map faces us, as a share of a full turn.
TILT = {'sun': 7, 'mercury': 0, 'venus': 2.6, 'earth': 23.4, 'moon': 6.7, 'mars': 25.2,
        'jupiter': 3.1, 'saturn': 26.7, 'uranus': 97.8, 'neptune': 28.3}
TURN = {'earth': 0.06, 'mars': 0.35, 'jupiter': 0.12, 'mercury': 0.2, 'moon': 0.5, 'neptune': 0.6}
AIR = {'earth': (255, 170, 90), 'venus': (170, 220, 255), 'neptune': (255, 150, 80), 'uranus': (240, 230, 190)}

LIGHT = np.array((-0.62, 0.42, 0.66)) / np.linalg.norm((-0.62, 0.42, 0.66))
RINGS = (1.163, 2.27)  # inner and outer edge, in Saturn's radii: RINGS in bodies.ts
SEEN_FROM_ABOVE = 0.32  # radians


def save(name, picture, quality):
    path = os.path.join(OUT, name)
    if not cv2.imwrite(path, picture, [cv2.IMWRITE_WEBP_QUALITY, quality]):
        raise SystemExit(f'Could not write {path}')
    print(f'{name}: {os.path.getsize(path) / 1024:.1f} kB')


def load(folder, name, flags=cv2.IMREAD_COLOR):
    picture = cv2.imread(os.path.join(folder, name), flags)
    if picture is None:
        raise SystemExit(f'No map {name} in {folder}')
    return picture


def make_maps(source):
    maps = {}
    for world, (name, width) in MAPS.items():
        small = cv2.resize(load(source, f'{name}.jpg'), (width, width // 2), interpolation=cv2.INTER_AREA)
        save(f'maps/{world}.webp', small, 76)
        maps[world] = small
    for name, file in (('night', 'earth_night_4096'), ('relief', 'earth_bump_roughness_clouds_4096')):
        maps[name] = cv2.resize(load(source, f'{file}.jpg'), (2048, 1024), interpolation=cv2.INTER_AREA)
        save(f'maps/{name}.webp', maps[name], 76)
    return maps


def make_ring_strip(source):
    """The map shows the rings from above. One strip from the inner to the outer edge is enough."""
    picture = load(source, 'saturnringcolortrans.png', cv2.IMREAD_UNCHANGED)[:, :512].astype(np.float32)
    turn = np.linspace(0, 2 * np.pi, 720, endpoint=False)
    strip = []
    for reach in np.linspace(126, 246, 512):
        x = (254.5 + reach * np.cos(turn)).astype(np.float32)[None]
        y = (256.5 + reach * np.sin(turn)).astype(np.float32)[None]
        strip.append(np.median(cv2.remap(picture, x, y, cv2.INTER_LINEAR)[0], axis=0))
    light = np.array(strip)[:, :3].mean(axis=1)
    # The map is drawn on dark blue. The rings are ice: take how bright they are, in one warm tint.
    bright = np.clip((light - 22) / (light.max() - 22), 0, 1)
    rings = np.zeros((8, 512, 4), np.uint8)
    rings[:, :, :3] = np.clip(np.array((168, 190, 212)) * (0.55 + 0.45 * bright[:, None]), 0, 255)
    cover = np.clip(bright ** 0.8 * 1.05, 0, 1) * 235
    cover[:6] *= np.linspace(0, 1, 6)
    cover[-6:] *= np.linspace(1, 0, 6)
    rings[:, :, 3] = cover
    save('maps/rings.webp', rings, 90)
    return rings


def plane(world, size, radius):
    """For every pixel: where it is on the world, straight, and in the world's own leaning frame."""
    row, column = np.mgrid[0:size, 0:size].astype(np.float32)
    x, y = (column - (size - 1) / 2) / radius, ((size - 1) / 2 - row) / radius
    lean = np.deg2rad(TILT[world])
    return x, y, x * np.cos(lean) - y * np.sin(lean), x * np.sin(lean) + y * np.cos(lean)


def globe(world, surface, size, radius):
    # Larger first: remap knows only 32 steps between two pixels, which shows when a map is enlarged.
    surface = cv2.resize(surface, (4800, 2400), interpolation=cv2.INTER_CUBIC)
    x, y, across, up = plane(world, size, radius)
    away = x * x + y * y
    z = np.sqrt(np.clip(1 - away, 0, 1))
    above = SEEN_FROM_ABOVE if world in ('saturn', 'uranus') else 0.12
    north = up * np.cos(above) + z * np.sin(above)
    front = z * np.cos(above) - up * np.sin(above)
    longitude = np.arctan2(across, front) / (2 * np.pi) + 0.5 + TURN.get(world, 0)
    latitude = 0.5 - np.arcsin(np.clip(north, -1, 1)) / np.pi
    picture = cv2.remap(surface, ((longitude % 1) * 4799).astype(np.float32),
                        (latitude * 2399).astype(np.float32), cv2.INTER_LINEAR).astype(np.float32)
    day = x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]
    shade = 0.75 + 0.45 * z if world == 'sun' else 0.035 + 1.12 * np.clip(day * 1.06 + 0.04, 0, 1) ** 0.85
    picture *= shade[..., None]
    if world in AIR:
        edge = np.clip(1 - z, 0, 1) ** 3 * np.clip(day + 0.25, 0, 1)
        picture += edge[..., None] * np.array(AIR[world]) * 0.7
    return np.clip(picture, 0, 255), np.clip((1 - np.sqrt(away)) * radius + 0.5, 0, 1)


def half_rings(strip, size, radius, front):
    x, y, across, up = plane('saturn', size, radius)
    reach = np.sqrt(across ** 2 + (up / np.sin(SEEN_FROM_ABOVE)) ** 2)
    place = (reach - RINGS[0]) / (RINGS[1] - RINGS[0])
    here = (place >= 0) & (place <= 1) & ((up < 0) if front else (up >= 0))
    pixels = cv2.remap(strip[:1].astype(np.float32), (np.clip(place, 0, 1) * 511).astype(np.float32),
                       np.zeros_like(place), cv2.INTER_LINEAR)
    # Where the planet stands between this bit of ring and the Sun, it is dark.
    z = -up / np.tan(SEEN_FROM_ABOVE)
    along = x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]
    beside = np.sqrt(np.clip(x * x + y * y + z * z - along ** 2, 0, None))
    lit = np.where(along < 0, np.clip((beside - 0.97) / 0.06, 0, 1), 1)
    return pixels[:, :, :3] * (0.06 + 0.94 * lit)[..., None], pixels[:, :, 3] / 255 * here


def over(below, top):
    (low, low_cover), (high, high_cover) = below, top
    cover = high_cover + low_cover * (1 - high_cover)
    mixed = high * high_cover[..., None] + low * (low_cover * (1 - high_cover))[..., None]
    return mixed / np.maximum(cover, 1e-6)[..., None], cover


def make_portraits(maps, strip):
    for world in MAPS:
        size, radius = (960, 960 / 2 / 2.36) if world == 'saturn' else (720, 720 / 2 * 0.86)
        surface = maps[world]
        if world == 'earth':
            clouds = cv2.resize(maps['relief'][..., 0], surface.shape[1::-1]).astype(np.float32)[..., None] / 255 * 0.85
            surface = np.clip(surface * (1 - clouds) + 255 * clouds, 0, 255).astype(np.uint8)
        layer = globe(world, surface, size, radius)
        if world == 'sun':
            x, y, _, _ = plane(world, size, radius)
            glow = np.clip(1 - (np.hypot(x, y) - 1) / 0.155, 0, 1) ** 2 * 0.55
            layer = over((np.full((size, size, 3), (70, 160, 255), np.float32), glow), layer)
        if world == 'saturn':
            layer = over(half_rings(strip, size, radius, front=False), layer)
            layer = over(layer, half_rings(strip, size, radius, front=True))
        picture, cover = layer
        small = cv2.resize(np.dstack([picture, cover * 255]), (360, 360) if world == 'saturn' else (256, 256), interpolation=cv2.INTER_AREA)
        save(f'portraits/{world}.webp', small.clip(0, 255).astype(np.uint8), 80)


def make_stars(source):
    """Each star as three numbers of 16 bits: longitude, latitude, and brightness with colour."""
    sky = load(source, 'galaxy_starfield.jpg').astype(np.float32)
    height, width = sky.shape[:2]
    light = sky.max(axis=2)
    peaks = (light == cv2.dilate(light, np.ones((5, 5)))) & (light > 60)
    row, column = np.nonzero(peaks)
    soft = cv2.blur(sky, (3, 3))[row, column]
    strength = cv2.blur(light, (3, 3))[row, column]
    bright = np.clip(np.sqrt(strength / np.percentile(strength, 99.5)), 0.12, 1.4) / 1.4
    warm = np.clip((soft[:, 2] - soft[:, 0]) / np.maximum(soft.max(axis=1), 1) / 2 + 0.5, 0, 1)
    stars = np.zeros((len(row), 3), '<u2')
    stars[:, 0] = (column + 0.5) / width * 65535
    stars[:, 1] = (1 - (row + 0.5) / height) * 65535
    stars[:, 2] = (bright * 255).astype(int) * 256 + (warm * 255).astype(int)
    path = os.path.join(OUT, 'stars.bin')
    stars.tofile(path)
    print(f'stars.bin: {len(row)} stars, {os.path.getsize(path) / 1024:.1f} kB')


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    source = sys.argv[1]
    for folder in ('maps', 'portraits'):
        os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    maps = make_maps(source)
    strip = make_ring_strip(source)
    make_portraits(maps, strip)
    make_stars(source)


if __name__ == '__main__':
    main()
