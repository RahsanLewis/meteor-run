import { UPGRADE_PRICES, UPGRADE_VALUES } from '../config';
import type { HazardKind } from '../core/hazards';

/** What an upgrade changes. Effects from every owned upgrade are combined. */
export interface UpgradeEffects {
  /** Extra jumps in mid-air. */
  airJumps?: number;
  /** Multiplies running speed. */
  speedMultiplier?: number;
  /** Multiplies the speed of moving hazards. Below 1 is slower. */
  hazardTimeScale?: number;
  /** Hazards that no longer hurt. */
  immuneTo?: HazardKind[];
  /** Absorbs one blockable hit. The upgrade is then used up and can be bought again. */
  absorbsHit?: boolean;
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  price: number;
  effects: UpgradeEffects;
}

/** Shop order. The first is bought with key 1, the second with key 2, and so on up to 9. */
export const UPGRADES: Upgrade[] = [
  {
    id: 'double-jump',
    name: 'Double Jump',
    description: 'Jump again in mid-air. Great over lava.',
    price: UPGRADE_PRICES.doubleJump,
    effects: { airJumps: 1 },
  },
  {
    id: 'speed-boost',
    name: 'Speed Boost',
    description: 'Run 30% faster. Great for laser gates.',
    price: UPGRADE_PRICES.speedBoost,
    effects: { speedMultiplier: UPGRADE_VALUES.speedBoostMultiplier },
  },
  {
    id: 'slow-field',
    name: 'Slow Field',
    description: 'Lasers, rocks and drones move 40% slower.',
    price: UPGRADE_PRICES.slowField,
    effects: { hazardTimeScale: UPGRADE_VALUES.slowFieldTimeScale },
  },
  {
    id: 'hard-hat',
    name: 'Hard Hat',
    description: 'Falling rocks can\'t hurt you.',
    price: UPGRADE_PRICES.hardHat,
    effects: { immuneTo: ['rock'] },
  },
  {
    id: 'shield',
    name: 'Shield',
    description: 'Blocks one hit. Not lava or pits. Rebuyable.',
    price: UPGRADE_PRICES.shield,
    effects: { absorbsHit: true },
  },
];
