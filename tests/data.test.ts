import { describe, expect, it } from 'vitest';
import { FLOOR_Y, MOVEMENT, XP } from '../src/config';
import { ROOMS } from '../src/data/rooms';
import { UPGRADES } from '../src/data/upgrades';

const jumpHeight = MOVEMENT.jumpSpeed ** 2 / (2 * MOVEMENT.gravity);
const jumpDistance = MOVEMENT.runSpeed * ((2 * MOVEMENT.jumpSpeed) / MOVEMENT.gravity);

describe.each(ROOMS)('room: $name', (room) => {
  it('has solid ground at both ends and stays inside its width', () => {
    const last = room.ground[room.ground.length - 1];
    expect(room.ground[0][0]).toBe(0);
    expect(last[0] + last[1]).toBe(room.width);
    expect(last[1]).toBeGreaterThanOrEqual(200);
    for (const [x] of [...room.smallXp, ...room.bigXp]) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(room.width);
    }
  });

  it('can be crossed with a normal jump at every pit', () => {
    // Surfaces low enough to reach from the ground, in order from left to right.
    const surfaces = [
      ...room.ground,
      ...room.platforms.filter(([, y]) => FLOOR_Y - y <= jumpHeight * 0.5).map(([x, , width]) => [x, width]),
    ].sort((a, b) => a[0] - b[0]);
    let reachedX = 0;
    for (const [x, width] of surfaces) {
      expect(x - reachedX).toBeLessThan(jumpDistance * 0.9);
      reachedX = Math.max(reachedX, x + width);
    }
    expect(reachedX).toBe(room.width);
  });

  it('contains its main hazard', () => {
    expect(room.hazards.some((hazard) => hazard.kind === room.mainHazard)).toBe(true);
  });
});

it('gives each room its own id', () => {
  expect(new Set(ROOMS.map((room) => room.id)).size).toBe(ROOMS.length);
});

it('prices upgrades so a typical run affords some but not all', () => {
  const total = UPGRADES.reduce((sum, upgrade) => sum + upgrade.price, 0);
  // Typical: every small pickup and half the big ones, before the final room.
  const perRoom = ROOMS.map((room) => XP.roomClear + room.smallXp.length * XP.small + (room.bigXp.length * XP.big) / 2);
  const typical = (perRoom.reduce((sum, xp) => sum + xp, 0) * (ROOMS.length - 1)) / ROOMS.length;
  expect(typical).toBeLessThan(total);
  expect(typical).toBeGreaterThan(Math.max(...UPGRADES.map((upgrade) => upgrade.price)) * 2);
});
