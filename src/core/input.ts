/** What a player is asking for this frame. Game logic only sees this, never the keyboard. */
export interface PlayerInput {
  /** -1 for left, 1 for right, 0 for neither. */
  move: number;
  jumpHeld: boolean;
  jumpPressed: boolean;
  shopPressed: boolean;
  /** Zero-based shop slot chosen this frame, or null. */
  buySlot: number | null;
}

/** Physical key codes, so one player's controls are just data. */
export interface KeyBindings {
  left: string[];
  right: string[];
  jump: string[];
  shop: string[];
  /** The first key buys the first upgrade in the shop, and so on. */
  buy: string[];
}

export const PLAYER_ONE_KEYS: KeyBindings = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  shop: ['KeyE'],
  buy: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'],
};

/** Turns key events into PlayerInput. Has no link to Phaser, so it can be reused or replaced. */
export class KeyboardControls {
  private held = new Set<string>();
  private pressed = new Set<string>();

  constructor(private keys: KeyBindings) {}

  keyDown(code: string): void {
    if (!this.held.has(code)) this.pressed.add(code);
    this.held.add(code);
  }

  keyUp(code: string): void {
    this.held.delete(code);
  }

  /** Call when the window loses focus, or keys would appear stuck down. */
  releaseAll(): void {
    this.held.clear();
    this.pressed.clear();
  }

  /** Reads this frame's input. Each key press is reported once. */
  read(): PlayerInput {
    const isHeld = (codes: string[]) => codes.some((code) => this.held.has(code));
    const wasPressed = (codes: string[]) => codes.some((code) => this.pressed.has(code));
    const slot = this.keys.buy.findIndex((code) => this.pressed.has(code));
    const input: PlayerInput = {
      move: Number(isHeld(this.keys.right)) - Number(isHeld(this.keys.left)),
      jumpHeld: isHeld(this.keys.jump),
      jumpPressed: wasPressed(this.keys.jump),
      shopPressed: wasPressed(this.keys.shop),
      buySlot: slot === -1 ? null : slot,
    };
    this.pressed.clear();
    return input;
  }
}
