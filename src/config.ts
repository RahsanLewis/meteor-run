/** Every number you are likely to tune lives here. Distances are pixels, times are seconds. */

export const VIEW = { width: 960, height: 540 };

/** The y position of the ground surface. Smaller y is higher up. */
export const FLOOR_Y = 460;

export const MOVEMENT = {
  playerWidth: 28,
  playerHeight: 40,
  runSpeed: 240,
  groundAcceleration: 2600,
  airAcceleration: 1900,
  gravity: 1700,
  jumpSpeed: 660,
  maxFallSpeed: 900,
  /** Releasing jump early multiplies upward speed by this, for short hops. */
  jumpCutMultiplier: 0.45,
  /** You can still jump this long after walking off a ledge. */
  coyoteTime: 0.09,
  /** A jump pressed this long before landing still counts. */
  jumpBufferTime: 0.12,
};

/** How far from the left of the screen the player sits while running (0 to 1). */
export const CAMERA_ANCHOR = 0.4;

export const HAZARDS = {
  /** A laser flickers this long before switching on. */
  laserWarning: 0.35,
  laserWidth: 14,
  rockRadius: 18,
  droneWidth: 38,
  droneHeight: 22,
};

/** Seconds for the whole run. */
export const COUNTDOWN_SECONDS = 90;
/** The countdown turns red at this many seconds. */
export const COUNTDOWN_WARNING = 15;

export const XP = {
  small: 5,
  big: 25,
  roomClear: 10,
};

export const UPGRADE_PRICES = {
  doubleJump: 60,
  speedBoost: 50,
  slowField: 45,
  hardHat: 35,
  shield: 30,
};

export const UPGRADE_VALUES = {
  speedBoostMultiplier: 1.3,
  /** Lasers, rocks and drones run at this fraction of normal speed. */
  slowFieldTimeScale: 0.6,
};

/** Seconds of safety after a shield absorbs a hit. Never protects against lava or pits. */
export const SHIELD_SAFE_TIME = 1;
