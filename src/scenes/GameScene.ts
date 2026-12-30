import Phaser from 'phaser';
import { CAMERA_ANCHOR, FLOOR_Y, MOVEMENT, VIEW } from '../config';
import { KeyboardControls, PLAYER_ONE_KEYS } from '../core/input';
import { createMotion, stepMovement } from '../core/movement';

export class GameScene extends Phaser.Scene {
  private controls!: KeyboardControls;
  private player!: Phaser.GameObjects.Rectangle;
  private body!: Phaser.Physics.Arcade.Body;
  private motion = createMotion();

  constructor() {
    super('game');
  }

  create(): void {
    this.motion = createMotion();
    this.controls = new KeyboardControls(PLAYER_ONE_KEYS);
    const keyboard = this.input.keyboard!;
    keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    keyboard.on('keydown', (event: KeyboardEvent) => this.controls.keyDown(event.code));
    keyboard.on('keyup', (event: KeyboardEvent) => this.controls.keyUp(event.code));

    const ground = this.physics.add.staticGroup();
    for (const [x, width] of [[0, 700], [840, 900], [1880, 1200]]) {
      ground.add(this.add.rectangle(x, FLOOR_Y, width, 200, 0x3b4261).setOrigin(0));
    }
    this.player = this.add.rectangle(120, FLOOR_Y - 60, MOVEMENT.playerWidth, MOVEMENT.playerHeight, 0x7dcfff);
    this.physics.add.existing(this.player);
    this.body = this.player.body as Phaser.Physics.Arcade.Body;
    this.body.setMaxVelocityY(MOVEMENT.maxFallSpeed);
    this.physics.add.collider(this.player, ground);
  }

  update(_time: number, delta: number): void {
    const velocity = stepMovement(
      this.motion, this.controls.read(), { speedMultiplier: 1, airJumps: 0 },
      this.body.velocity, this.body.blocked.down, delta / 1000,
    );
    this.body.setVelocity(velocity.x, velocity.y);

    const camera = this.cameras.main;
    camera.scrollX = Math.max(camera.scrollX, this.player.x - VIEW.width * CAMERA_ANCHOR);
    const minX = camera.scrollX + MOVEMENT.playerWidth / 2;
    if (this.player.x < minX) this.player.x = minX;
    if (this.player.y > VIEW.height + 60) this.scene.restart();
  }
}
