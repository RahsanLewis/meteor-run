import Phaser from 'phaser';
import { CAMERA_ANCHOR, FLOOR_Y, MOVEMENT, VIEW, XP } from '../config';
import { boxesOverlap, HAZARD_INFO, hazardBox, type Box } from '../core/hazards';
import { KeyboardControls, PLAYER_ONE_KEYS, type PlayerInput } from '../core/input';
import { stepMovement } from '../core/movement';
import { buyUpgrade, getStats, surviveHit } from '../core/player';
import { Run } from '../core/run';
import { LevelView } from './LevelView';

interface Pickup {
  shape: Phaser.GameObjects.Arc;
  value: number;
}

/** Runs one attempt: connects input, game rules and physics, and draws the world. */
export class GameScene extends Phaser.Scene {
  private run!: Run;
  private controls!: KeyboardControls;
  private player!: Phaser.GameObjects.Rectangle;
  private body!: Phaser.Physics.Arcade.Body;
  private level!: LevelView;
  private pickups: Pickup[] = [];
  private shipX = 0;
  /** Seconds of hazard movement so far. Every hazard's position comes from this. */
  private hazardTime = 0;
  private lastFrameAt = 0;

  constructor() {
    super('game');
  }

  create(): void {
    this.run = new Run();
    this.hazardTime = 0;
    this.physics.world.resume();
    this.shipX = this.run.rooms[this.run.rooms.length - 1].endX - 110;
    this.level = new LevelView(this, this.run.rooms, this.shipX);
    this.createPickups();
    this.createPlayer();
    this.createControls();
    this.scene.launch('hud', { run: this.run });
    this.lastFrameAt = performance.now();
  }

  update(_time: number, delta: number): void {
    // Real time, not Phaser's smoothed delta, so the countdown never drifts or pauses.
    const now = performance.now();
    this.run.tickCountdown((now - this.lastFrameAt) / 1000);
    this.lastFrameAt = now;

    const input = this.controls.read();
    if (input.shopPressed) this.toggleShop();
    if (this.run.shopOpen) {
      for (const slot of input.buySlots) buyUpgrade(this.run.player, slot);
    } else if (!this.run.result) {
      this.playFrame(input, delta / 1000);
    }
    this.drawPlayer();
    if (this.run.result) {
      this.scene.stop('hud');
      this.scene.start('end', this.run.result);
    }
  }

  /** Opening the shop freezes the whole room: physics stops and playFrame is skipped. */
  private toggleShop(): void {
    this.run.shopOpen = !this.run.shopOpen;
    if (this.run.shopOpen) this.physics.world.pause();
    else this.physics.world.resume();
  }

  private playFrame(input: PlayerInput, dt: number): void {
    this.movePlayer(input, dt);
    this.hazardTime += dt * getStats(this.run.player).hazardTimeScale;
    this.run.player.safeLeft = Math.max(0, this.run.player.safeLeft - dt);
    this.collectPickups();
    this.checkExit();
    this.keepInBounds();
    this.level.drawHazards(this.hazardTime);
    this.checkDeath();
  }

  private movePlayer(input: PlayerInput, dt: number): void {
    const velocity = stepMovement(
      this.run.player.motion, input, getStats(this.run.player),
      this.body.velocity, this.body.blocked.down, dt,
    );
    this.body.setVelocity(velocity.x, velocity.y);
  }

  private collectPickups(): void {
    this.pickups = this.pickups.filter(({ shape, value }) => {
      const box = { x: shape.x - shape.radius, y: shape.y - shape.radius, width: shape.radius * 2, height: shape.radius * 2 };
      if (!boxesOverlap(this.playerBox(), box)) return true;
      this.run.player.xp += value;
      shape.destroy();
      return false;
    });
  }

  private checkExit(): void {
    const goal = this.run.inFinalRoom ? this.shipX : this.run.currentRoom.endX;
    if (this.player.x < goal) return;
    this.level.closeDoor(this.run.roomIndex);
    this.run.clearRoom();
  }

  /** The camera never moves back, and the player can't pass its left edge or re-enter an old room. */
  private keepInBounds(): void {
    const camera = this.cameras.main;
    camera.scrollX = Math.max(camera.scrollX, this.player.x - VIEW.width * CAMERA_ANCHOR);
    const minX = Math.max(camera.scrollX, this.run.currentRoom.startX) + MOVEMENT.playerWidth / 2;
    if (this.player.x < minX) this.player.x = minX;
  }

  private checkDeath(): void {
    if (this.player.y > VIEW.height + 60) this.run.finish(false, 'You fell into a pit.');
    const { room, startX } = this.run.currentRoom;
    const player = this.playerBox();
    for (const hazard of room.hazards) {
      const danger = hazardBox(hazard, this.hazardTime);
      if (!danger || !boxesOverlap(player, { ...danger, x: danger.x + startX })) continue;
      if (!surviveHit(this.run.player, hazard.kind)) this.run.finish(false, HAZARD_INFO[hazard.kind].deathMessage);
    }
  }

  /** A gold outline shows an active shield. Fading shows the short safety after it breaks. */
  private drawPlayer(): void {
    this.player.setStrokeStyle(getStats(this.run.player).shielded ? 4 : 0, 0xffd866);
    this.player.setAlpha(this.run.player.safeLeft > 0 ? 0.45 : 1);
  }

  private playerBox(): Box {
    return { x: this.body.x, y: this.body.y, width: this.body.width, height: this.body.height };
  }

  private createPlayer(): void {
    const { playerWidth, playerHeight, maxFallSpeed } = MOVEMENT;
    this.player = this.add.rectangle(120, FLOOR_Y - playerHeight / 2, playerWidth, playerHeight, 0x7dcfff).setDepth(10);
    this.physics.add.existing(this.player);
    this.body = this.player.body as Phaser.Physics.Arcade.Body;
    this.body.setMaxVelocityY(maxFallSpeed);
    this.physics.add.collider(this.player, [this.level.ground, this.level.platforms]);
  }

  private createPickups(): void {
    this.pickups = this.run.rooms.flatMap(({ room, startX }) => [
      ...room.smallXp.map(([x, y]) => ({ shape: this.add.circle(startX + x, y, 8, 0x9ece6a), value: XP.small })),
      ...room.bigXp.map(([x, y]) => ({
        shape: this.add.circle(startX + x, y, 14, 0xffd866).setStrokeStyle(3, 0xffffff), value: XP.big,
      })),
    ]);
  }

  private createControls(): void {
    this.controls = new KeyboardControls(PLAYER_ONE_KEYS);
    const keyboard = this.input.keyboard!;
    keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    keyboard.on('keydown', (event: KeyboardEvent) => this.controls.keyDown(event.code));
    keyboard.on('keyup', (event: KeyboardEvent) => this.controls.keyUp(event.code));
    const release = () => this.controls.releaseAll();
    this.game.events.on(Phaser.Core.Events.BLUR, release);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off(Phaser.Core.Events.BLUR, release));
  }
}
