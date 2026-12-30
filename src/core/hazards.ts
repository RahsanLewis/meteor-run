import { FLOOR_Y, HAZARDS } from '../config';

/** Lava fills a pit. It never moves. */
export interface Lava { kind: 'lava'; x: number; width: number }
/** A floor-to-ceiling beam that is on for `onFor` out of every `period` seconds. */
export interface Laser { kind: 'laser'; x: number; period: number; onFor: number; delay?: number }
/** Drops a rock from the sky every `period` seconds, falling at `speed`. */
export interface Rock { kind: 'rock'; x: number; period: number; speed: number; delay?: number }
/** Glides from `from` to `to` and back again every `period` seconds. */
export interface Drone {
  kind: 'drone';
  from: [x: number, y: number];
  to: [x: number, y: number];
  period: number;
  delay?: number;
}

export type Hazard = Lava | Laser | Rock | Drone;
export type HazardKind = Hazard['kind'];

export interface Box { x: number; y: number; width: number; height: number }

export interface HazardInfo {
  name: string;
  color: number;
  /** Whether a shield can absorb a hit. */
  blockable: boolean;
  deathMessage: string;
}

export const HAZARD_INFO: Record<HazardKind, HazardInfo> = {
  lava: { name: 'Lava', color: 0xff6b35, blockable: false, deathMessage: 'You fell into lava.' },
  laser: { name: 'Lasers', color: 0xff3b6b, blockable: true, deathMessage: 'A laser got you.' },
  rock: { name: 'Falling rocks', color: 0xc08a5a, blockable: true, deathMessage: 'A falling rock hit you.' },
  drone: { name: 'Drones', color: 0xc792ea, blockable: true, deathMessage: 'You ran into a drone.' },
};

function cycleTime(hazard: { period: number; delay?: number }, time: number): number {
  const t = (time - (hazard.delay ?? 0)) % hazard.period;
  return t < 0 ? t + hazard.period : t;
}

export function laserState(laser: Laser, time: number): 'on' | 'warning' | 'off' {
  const t = cycleTime(laser, time);
  if (t < laser.onFor) return 'on';
  return t >= laser.period - HAZARDS.laserWarning ? 'warning' : 'off';
}

/**
 * The deadly area of a hazard at a moment in time (room coordinates), or null while it is harmless.
 * Positions depend only on `time`, so pausing or slowing time pauses or slows every hazard.
 */
export function hazardBox(hazard: Hazard, time: number): Box | null {
  switch (hazard.kind) {
    case 'lava':
      return { x: hazard.x, y: FLOOR_Y + 35, width: hazard.width, height: 200 };
    case 'laser':
      if (laserState(hazard, time) !== 'on') return null;
      return { x: hazard.x - HAZARDS.laserWidth / 2, y: 0, width: HAZARDS.laserWidth, height: FLOOR_Y };
    case 'rock': {
      const r = HAZARDS.rockRadius;
      const y = -r + cycleTime(hazard, time) * hazard.speed;
      if (y + r > FLOOR_Y) return null;
      return { x: hazard.x - r, y: y - r, width: r * 2, height: r * 2 };
    }
    case 'drone': {
      const progress = (1 - Math.cos((cycleTime(hazard, time) / hazard.period) * Math.PI * 2)) / 2;
      const x = hazard.from[0] + (hazard.to[0] - hazard.from[0]) * progress;
      const y = hazard.from[1] + (hazard.to[1] - hazard.from[1]) * progress;
      return {
        x: x - HAZARDS.droneWidth / 2, y: y - HAZARDS.droneHeight / 2,
        width: HAZARDS.droneWidth, height: HAZARDS.droneHeight,
      };
    }
  }
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
