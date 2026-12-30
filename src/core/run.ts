import { COUNTDOWN_SECONDS, XP } from '../config';
import { ROOMS } from '../data/rooms';
import { Countdown } from './countdown';
import type { HazardKind } from './hazards';
import { placeRooms, shuffle, type PlacedRoom } from './level';
import { createPlayer, type PlayerState } from './player';

export interface RunResult {
  won: boolean;
  message: string;
  timeLeft: number;
}

/** One attempt, from first room to win or loss. Restarting makes a new one, so nothing carries over. */
export class Run {
  readonly countdown = new Countdown(COUNTDOWN_SECONDS);
  readonly rooms: PlacedRoom[];
  readonly player: PlayerState = createPlayer();
  roomIndex = 0;
  /** While open, the room is frozen but the countdown is not. */
  shopOpen = false;
  result: RunResult | null = null;

  constructor(random: () => number = Math.random) {
    this.rooms = placeRooms(shuffle(ROOMS, random));
  }

  get currentRoom(): PlacedRoom {
    return this.rooms[this.roomIndex];
  }

  get inFinalRoom(): boolean {
    return this.roomIndex === this.rooms.length - 1;
  }

  /** What to show in the next-room preview. */
  get nextUp(): HazardKind | 'ship' {
    return this.inFinalRoom ? 'ship' : this.rooms[this.roomIndex + 1].room.mainHazard;
  }

  /** Pays the clear bonus and moves on. Clearing the final room wins the run. */
  clearRoom(): void {
    this.player.xp += XP.roomClear;
    if (this.inFinalRoom) this.finish(true, 'You reached the last spaceship!');
    else this.roomIndex += 1;
  }

  tickCountdown(elapsedSeconds: number): void {
    this.countdown.tick(elapsedSeconds);
    if (this.countdown.expired) this.finish(false, 'The meteor hit the planet.');
  }

  finish(won: boolean, message: string): void {
    this.result ??= { won, message, timeLeft: this.countdown.left };
  }
}
