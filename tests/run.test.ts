import { describe, expect, it } from 'vitest';
import { COUNTDOWN_SECONDS, SHIELD_SAFE_TIME, XP } from '../src/config';
import { shuffle } from '../src/core/level';
import { buyUpgrade, createPlayer, getStats, surviveHit } from '../src/core/player';
import { Run } from '../src/core/run';
import { UPGRADES } from '../src/data/upgrades';

const slotOf = (id: string) => UPGRADES.findIndex((upgrade) => upgrade.id === id);

function richPlayer(...ids: string[]) {
  const player = createPlayer();
  player.xp = 1000;
  for (const id of ids) expect(buyUpgrade(player, slotOf(id))).toBe(true);
  return player;
}

describe('countdown', () => {
  it('keeps running and can lose the run while the shop is open', () => {
    const run = new Run();
    run.shopOpen = true;
    run.tickCountdown(10);
    expect(run.countdown.left).toBe(COUNTDOWN_SECONDS - 10);
    run.tickCountdown(COUNTDOWN_SECONDS);
    expect(run.result).toMatchObject({ won: false, timeLeft: 0 });
  });

  it('is not touched by buying', () => {
    const run = new Run();
    run.player.xp = 1000;
    UPGRADES.forEach((_, slot) => buyUpgrade(run.player, slot));
    expect(run.countdown.left).toBe(COUNTDOWN_SECONDS);
  });
});

describe('shop', () => {
  it('charges experience and applies the upgrade immediately', () => {
    const player = createPlayer();
    const slot = slotOf('double-jump');
    player.xp = UPGRADES[slot].price + 3;
    expect(buyUpgrade(player, slot)).toBe(true);
    expect(player.xp).toBe(3);
    expect(getStats(player).airJumps).toBe(1);
  });

  it('refuses what the player cannot afford, already owns, or that does not exist', () => {
    const player = createPlayer();
    player.xp = UPGRADES[0].price - 1;
    expect(buyUpgrade(player, 0)).toBe(false);
    player.xp = 1000;
    expect(buyUpgrade(player, 0)).toBe(true);
    expect(buyUpgrade(player, 0)).toBe(false);
    expect(buyUpgrade(player, UPGRADES.length)).toBe(false);
    expect(player.xp).toBe(1000 - UPGRADES[0].price);
  });
});

describe('getting hit', () => {
  it('uses up a shield, gives brief safety, and lets it be bought again', () => {
    const player = richPlayer('shield');
    expect(surviveHit(player, 'laser')).toBe(true);
    expect(getStats(player).shielded).toBe(false);
    expect(player.safeLeft).toBe(SHIELD_SAFE_TIME);
    expect(surviveHit(player, 'drone')).toBe(true);
    player.safeLeft = 0;
    expect(surviveHit(player, 'drone')).toBe(false);
    expect(buyUpgrade(player, slotOf('shield'))).toBe(true);
  });

  it('never survives lava, even shielded or during shield safety', () => {
    const player = richPlayer('shield');
    expect(surviveHit(player, 'lava')).toBe(false);
    expect(getStats(player).shielded).toBe(true);
    player.safeLeft = 1;
    expect(surviveHit(player, 'lava')).toBe(false);
  });

  it('ignores rocks with a hard hat without using the shield', () => {
    const player = richPlayer('hard-hat', 'shield');
    expect(surviveHit(player, 'rock')).toBe(true);
    expect(getStats(player).shielded).toBe(true);
  });
});

describe('run', () => {
  it('shuffles without losing rooms and can produce different orders', () => {
    const items = [1, 2, 3, 4];
    expect([...shuffle(items)].sort()).toEqual(items);
    expect(shuffle(items, () => 0)).not.toEqual(shuffle(items, () => 0.99));
  });

  it('previews the next room, then the ship, and wins after the last room', () => {
    const run = new Run();
    while (!run.inFinalRoom) {
      expect(run.nextUp).toBe(run.rooms[run.roomIndex + 1].room.mainHazard);
      run.clearRoom();
    }
    expect(run.nextUp).toBe('ship');
    run.clearRoom();
    expect(run.result).toMatchObject({ won: true, timeLeft: COUNTDOWN_SECONDS });
    expect(run.player.xp).toBe(run.rooms.length * XP.roomClear);
  });

  it('starts completely fresh after a restart', () => {
    const old = new Run();
    old.player.xp = 1000;
    buyUpgrade(old.player, 0);
    old.tickCountdown(50);
    const fresh = new Run();
    expect(fresh.player).toEqual(createPlayer());
    expect(fresh.countdown.left).toBe(COUNTDOWN_SECONDS);
    expect(fresh.roomIndex).toBe(0);
  });
});
