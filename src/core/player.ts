import { createMotion, type MotionState } from './movement';

/** Everything about one player that lasts for a run. A second player would be a second one of these. */
export interface PlayerState {
  xp: number;
  motion: MotionState;
}

export function createPlayer(): PlayerState {
  return { xp: 0, motion: createMotion() };
}
