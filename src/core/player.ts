import { SHIELD_SAFE_TIME } from '../config';
import { UPGRADES, type Upgrade } from '../data/upgrades';
import { HAZARD_INFO, type HazardKind } from './hazards';
import { createMotion, type MotionState } from './movement';

/** Everything about one player that lasts for a run. A second player would be a second one of these. */
export interface PlayerState {
  xp: number;
  motion: MotionState;
  owned: Set<Upgrade>;
  /** Seconds of safety left after a shield absorbed a hit. */
  safeLeft: number;
}

export interface PlayerStats {
  airJumps: number;
  speedMultiplier: number;
  hazardTimeScale: number;
  immuneTo: Set<HazardKind>;
  shielded: boolean;
}

export function createPlayer(): PlayerState {
  return { xp: 0, motion: createMotion(), owned: new Set(), safeLeft: 0 };
}

/** Combines every owned upgrade. Worked out fresh each time, so purchases apply immediately. */
export function getStats(player: PlayerState): PlayerStats {
  const stats: PlayerStats = {
    airJumps: 0, speedMultiplier: 1, hazardTimeScale: 1, immuneTo: new Set(), shielded: false,
  };
  for (const { effects } of player.owned) {
    stats.airJumps += effects.airJumps ?? 0;
    stats.speedMultiplier *= effects.speedMultiplier ?? 1;
    stats.hazardTimeScale *= effects.hazardTimeScale ?? 1;
    for (const kind of effects.immuneTo ?? []) stats.immuneTo.add(kind);
    if (effects.absorbsHit) stats.shielded = true;
  }
  return stats;
}

/** Buys an upgrade with experience. Returns false if it is already owned or costs too much. */
export function buyUpgrade(player: PlayerState, slot: number): boolean {
  const upgrade = UPGRADES[slot];
  if (!upgrade || player.owned.has(upgrade) || player.xp < upgrade.price) return false;
  player.xp -= upgrade.price;
  player.owned.add(upgrade);
  return true;
}

/** Resolves touching a hazard, using up a shield if one helps. Returns whether the player survives. */
export function surviveHit(player: PlayerState, kind: HazardKind): boolean {
  if (getStats(player).immuneTo.has(kind)) return true;
  if (!HAZARD_INFO[kind].blockable) return false;
  if (player.safeLeft > 0) return true;
  for (const upgrade of player.owned) {
    if (!upgrade.effects.absorbsHit) continue;
    player.owned.delete(upgrade);
    player.safeLeft = SHIELD_SAFE_TIME;
    return true;
  }
  return false;
}
