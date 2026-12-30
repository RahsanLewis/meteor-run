import { MOVEMENT } from '../config';
import type { PlayerInput } from './input';

/** Jump bookkeeping for one player. */
export interface MotionState {
  coyoteLeft: number;
  bufferLeft: number;
  airJumpsUsed: number;
  /** True while rising from a jump that can still be cut short. */
  canCutJump: boolean;
}

export interface MoveStats {
  speedMultiplier: number;
  airJumps: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export function createMotion(): MotionState {
  return { coyoteLeft: 0, bufferLeft: 0, airJumpsUsed: 0, canCutJump: false };
}

/** Works out the player's new velocity. Gravity and collisions are left to the physics engine. */
export function stepMovement(
  motion: MotionState,
  input: Pick<PlayerInput, 'move' | 'jumpHeld' | 'jumpPressed'>,
  stats: MoveStats,
  velocity: Velocity,
  onGround: boolean,
  dt: number,
): Velocity {
  const targetX = input.move * MOVEMENT.runSpeed * stats.speedMultiplier;
  const maxChange = (onGround ? MOVEMENT.groundAcceleration : MOVEMENT.airAcceleration) * dt;
  const x = velocity.x + Math.max(-maxChange, Math.min(maxChange, targetX - velocity.x));
  let y = velocity.y;

  if (onGround) {
    motion.coyoteLeft = MOVEMENT.coyoteTime;
    motion.airJumpsUsed = 0;
    motion.canCutJump = false;
  } else {
    motion.coyoteLeft = Math.max(0, motion.coyoteLeft - dt);
  }
  motion.bufferLeft = input.jumpPressed
    ? MOVEMENT.jumpBufferTime
    : Math.max(0, motion.bufferLeft - dt);

  if (motion.bufferLeft > 0) {
    const groundJump = motion.coyoteLeft > 0;
    if (groundJump || motion.airJumpsUsed < stats.airJumps) {
      if (!groundJump) motion.airJumpsUsed += 1;
      y = -MOVEMENT.jumpSpeed;
      motion.bufferLeft = 0;
      motion.coyoteLeft = 0;
      motion.canCutJump = true;
    }
  }

  if (motion.canCutJump && !input.jumpHeld && y < 0) {
    y *= MOVEMENT.jumpCutMultiplier;
    motion.canCutJump = false;
  }
  return { x, y };
}
