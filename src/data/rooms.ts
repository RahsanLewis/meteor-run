import type { Hazard, HazardKind } from '../core/hazards';

/**
 * A room, laid out left to right starting at x = 0. The ground surface is at y = 460 (FLOOR_Y)
 * and smaller y is higher. A normal jump rises about 128 pixels and crosses about 180.
 */
export interface Room {
  id: string;
  name: string;
  width: number;
  /** Shown in the next-room preview. */
  mainHazard: HazardKind;
  /** Solid ground as [x, width]. Gaps between pieces are deadly pits. */
  ground: [x: number, width: number][];
  /** Ledges as [x, y, width]. They can be jumped up through from below. */
  platforms: [x: number, y: number, width: number][];
  hazards: Hazard[];
  /** Low-value pickups on the main path, as [x, y]. */
  smallXp: [x: number, y: number][];
  /** High-value pickups in slow or risky spots, as [x, y]. */
  bigXp: [x: number, y: number][];
}

export const ROOMS: Room[] = [
  {
    id: 'lava-pits',
    name: 'Lava Pits',
    width: 2600,
    mainHazard: 'lava',
    ground: [[0, 420], [550, 250], [940, 180], [1640, 260], [2050, 550]],
    platforms: [
      [1215, 430, 90], [1420, 430, 90],
      [640, 350, 90], [470, 250, 90],
      [1300, 325, 70],
    ],
    hazards: [
      { kind: 'lava', x: 420, width: 130 },
      { kind: 'lava', x: 800, width: 140 },
      { kind: 'lava', x: 1120, width: 520 },
      { kind: 'lava', x: 1900, width: 150 },
    ],
    smallXp: [[485, 345], [870, 345], [1465, 395], [1975, 345]],
    bigXp: [[490, 215], [1325, 290]],
  },
  {
    id: 'laser-gates',
    name: 'Laser Gates',
    width: 2700,
    mainHazard: 'laser',
    ground: [[0, 1250], [1360, 1340]],
    platforms: [[470, 350, 60], [1700, 350, 90], [1570, 250, 60]],
    hazards: [
      { kind: 'laser', x: 450, period: 2.2, onFor: 1.2 },
      { kind: 'laser', x: 550, period: 2.2, onFor: 1.2 },
      { kind: 'laser', x: 850, period: 2.2, onFor: 1.2, delay: 0.8 },
      { kind: 'laser', x: 950, period: 2.2, onFor: 1.2, delay: 0.8 },
      { kind: 'laser', x: 1550, period: 2.2, onFor: 1.2, delay: 0.3 },
      { kind: 'laser', x: 1650, period: 2.2, onFor: 1.2, delay: 0.3 },
      { kind: 'laser', x: 2000, period: 2.2, onFor: 1.2 },
      { kind: 'laser', x: 2100, period: 2.2, onFor: 1.2, delay: 0.35 },
      { kind: 'laser', x: 2200, period: 2.2, onFor: 1.2, delay: 0.7 },
      { kind: 'laser', x: 2420, period: 1.8, onFor: 1.0 },
    ],
    smallXp: [[300, 430], [700, 430], [1305, 345], [1850, 430]],
    bigXp: [[500, 315], [1600, 215]],
  },
  {
    id: 'rockfall',
    name: 'Rockfall',
    width: 2700,
    mainHazard: 'rock',
    ground: [[0, 900], [1020, 880], [2030, 670]],
    platforms: [[740, 350, 90], [610, 250, 80], [1262, 350, 46]],
    hazards: [
      { kind: 'rock', x: 400, period: 1.5, speed: 380 },
      { kind: 'rock', x: 490, period: 1.5, speed: 380, delay: 0.5 },
      { kind: 'rock', x: 580, period: 1.5, speed: 380, delay: 1.0 },
      { kind: 'rock', x: 1150, period: 1.5, speed: 380 },
      { kind: 'rock', x: 1240, period: 1.5, speed: 380, delay: 0.7 },
      { kind: 'rock', x: 1330, period: 1.5, speed: 380, delay: 0.2 },
      { kind: 'rock', x: 1420, period: 1.5, speed: 380, delay: 0.9 },
      { kind: 'rock', x: 2130, period: 1.4, speed: 420 },
      { kind: 'rock', x: 2220, period: 1.4, speed: 420, delay: 0.7 },
      { kind: 'rock', x: 2310, period: 1.4, speed: 420, delay: 0.2 },
      { kind: 'rock', x: 2400, period: 1.4, speed: 420, delay: 0.9 },
    ],
    smallXp: [[300, 430], [535, 430], [960, 345], [1700, 430]],
    bigXp: [[625, 215], [1285, 315]],
  },
  {
    id: 'drone-patrol',
    name: 'Drone Patrol',
    width: 2600,
    mainHazard: 'drone',
    ground: [[0, 700], [820, 880], [1830, 770]],
    platforms: [[560, 350, 90], [420, 250, 90], [1430, 350, 180]],
    hazards: [
      { kind: 'drone', from: [380, 438], to: [620, 438], period: 3 },
      { kind: 'drone', from: [920, 438], to: [1200, 438], period: 3.4 },
      { kind: 'drone', from: [1330, 230], to: [1330, 438], period: 2.4 },
      { kind: 'drone', from: [1450, 328], to: [1590, 328], period: 2.6 },
      { kind: 'drone', from: [2000, 230], to: [2000, 438], period: 2.4 },
      { kind: 'drone', from: [2120, 230], to: [2120, 438], period: 2.4, delay: 1.2 },
      { kind: 'drone', from: [2230, 438], to: [2450, 438], period: 2.8 },
    ],
    smallXp: [[300, 430], [760, 345], [1260, 430], [1900, 430]],
    bigXp: [[445, 215], [1595, 318]],
  },
];
