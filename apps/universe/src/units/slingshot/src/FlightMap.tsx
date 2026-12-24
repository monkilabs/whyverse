'use client';

import { useId, useRef, type PointerEvent, type ReactNode } from 'react';
import { files } from '@stage';
import type { Aim, Flight, FlightPoint, Point, SlingshotBody, SlingshotBodyId, SlingshotLevel } from '../contract';

/** How much of its picture a body fills. Saturn's rings and the Sun's glow need the rest. */
const PICTURE_RADIUS: Record<string, number> = { saturn: 1 / 4.72 };
const EARTH_RADIUS = 15;
/** Shortest and longest arrow, in map units. */
const ARROW = { min: 80, max: 280 };

const line = (points: readonly Point[]) => points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

function Ball({ id, at, radius }: { id: string; at: Point; radius: number }) {
  const size = radius / (PICTURE_RADIUS[id] ?? 0.43);
  return <image href={`${files.root}/space/portraits/${id}.webp`} x={at.x - size / 2} y={at.y - size / 2} width={size} height={size} />;
}

/** Where a moving body goes during the level, so that the visitor can aim ahead of it. */
function wayOf(body: SlingshotBody, seconds: number): Point[] {
  const start = body.at(0);
  const later = body.at(1);
  if (start.x === later.x && start.y === later.y) return [];
  return Array.from({ length: Math.ceil(seconds * 2) + 1 }, (_, i) => body.at(i / 2));
}

export interface FlightMapProps {
  level: SlingshotLevel;
  label: string;
  bodyName: (id: SlingshotBodyId) => string;
  earthName: string;
  aim: Aim;
  /** Undefined once the probe has left: it can't be aimed any more. */
  onAim?: (aim: Aim) => void;
  preview: readonly FlightPoint[];
  /** The visitor's last try at this level, drawn faintly to aim by. */
  before?: Flight;
  /** The flight under way, and how many seconds of it to show. */
  flight?: Flight;
  time: number;
}

export function FlightMap({ level, label, bodyName, earthName, aim, onAim, preview, before, flight, time }: FlightMapProps) {
  const svg = useRef<SVGSVGElement>(null);
  const tip = useId();
  const { width, height } = level.size;
  const { launch, power } = level;

  const reach = ARROW.min + ((aim.power - power.min) / (power.max - power.min)) * (ARROW.max - ARROW.min);
  const radians = (aim.angle * Math.PI) / 180;
  const arrow: Point = { x: launch.x + Math.cos(radians) * reach, y: launch.y - Math.sin(radians) * reach };

  const aimAt = (event: PointerEvent<SVGElement>) => {
    const matrix = svg.current?.getScreenCTM?.();
    if (!matrix || !onAim) return;
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const dx = at.x - launch.x;
    const dy = launch.y - at.y;
    const share = (Math.hypot(dx, dy) - ARROW.min) / (ARROW.max - ARROW.min);
    const wanted = Math.round(power.min + share * (power.max - power.min));
    onAim({
      angle: (Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 360) % 360,
      power: Math.min(power.max, Math.max(power.min, wanted)),
    });
  };

  const flown = flight?.path.filter((point) => point.time <= time) ?? [];
  const probe = flown[flown.length - 1] ?? launch;
  const over = flight !== undefined && flown.length === flight.path.length;
  const target = level.bodies.find((body) => body.id === level.target.body);

  let handle: ReactNode = null;
  if (onAim) {
    handle = (
      <g
        className="slingshot-handle"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture?.(event.pointerId);
          aimAt(event);
        }}
        onPointerMove={(event) => {
          if (event.buttons > 0) aimAt(event);
        }}
      >
        <line x1={launch.x} y1={launch.y} x2={arrow.x} y2={arrow.y} markerEnd={`url(#${tip})`} />
        <circle className="slingshot-grip" cx={arrow.x} cy={arrow.y} r={64} />
        <circle className="slingshot-knob" cx={arrow.x} cy={arrow.y} r={17} />
      </g>
    );
  }

  return (
    <svg ref={svg} className="slingshot-map" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <defs>
        <marker id={tip} viewBox="0 0 10 10" refX="22" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 10 5 0 10z" />
        </marker>
      </defs>

      {level.bodies.map((body) => (
        <polyline key={body.id} className="slingshot-way" points={line(wayOf(body, level.maxTime))} />
      ))}
      {before && !flight && <polyline className="slingshot-before" points={line(before.path)} />}

      <Ball id="earth" at={launch} radius={EARTH_RADIUS} />
      {!flight && <text x={launch.x} y={launch.y + 50}>{earthName}</text>}

      {target && (
        <circle
          className={over && flight.end === 'arrived' ? 'slingshot-target slingshot-target-reached' : 'slingshot-target'}
          cx={target.at(time).x}
          cy={target.at(time).y}
          r={level.target.reach}
        />
      )}
      {level.bodies.map((body) => {
        const at = body.at(time);
        const gap = body.id === level.target.body ? level.target.reach : body.radius;
        // A name under the lower edge would be cut off.
        const below = at.y + gap + 44 < height;
        return (
          <g key={body.id}>
            <Ball id={body.id} at={at} radius={body.radius} />
            <text x={at.x} y={below ? at.y + gap + 34 : at.y - gap - 14}>{bodyName(body.id)}</text>
          </g>
        );
      })}

      {handle}
      {!flight && <polyline className="slingshot-preview" points={line(preview)} />}

      {flight && (
        <>
          <polyline className="slingshot-trail" points={line(flown)} />
          <circle className={over && flight.end === 'crashed' ? 'slingshot-crash' : 'slingshot-probe'} cx={probe.x} cy={probe.y} r={over && flight.end === 'crashed' ? 20 : 8} />
        </>
      )}
    </svg>
  );
}
