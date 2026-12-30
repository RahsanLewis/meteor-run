import Phaser from 'phaser';
import { CAMERA_ANCHOR, FLOOR_Y, MOVEMENT, VIEW } from '../config';
import { boxesOverlap, hazardBox } from '../core/hazards';
import { KeyboardControls, PLAYER_ONE_KEYS } from '../core/input';
import { placeRooms, shuffle, type PlacedRoom } from '../core/level';
import { createMotion, stepMovement } from '../core/movement';
import { ROOMS } from '../data/rooms';
import { LevelView } from './LevelView';

export class GameScene extends Phaser.Scene {
  private controls!: KeyboardControls;
  private player!: Phaser.GameObjects.Rectangle;
  private body!: Phaser.Physics.Arcade.Body;
  private motion = createMotion();
  private rooms: PlacedRoom[] = [];
  private roomIndex = 0;
  private hazardTime = 0;
  private shipX = 0;
  private level!: LevelView;

  constructor() {
    super('game');
  }

  create(): void {
    this.motion = createMotion();
    this.roomIndex = 0;
    this.hazardTime = 0;
    this.rooms = placeRooms(shuffle(ROOMS));
    this.shipX = this.rooms[this.rooms.length - 1].endX - 110;
    this.level = new LevelView(this, this.rooms, this.shipX);
    this.controls = new KeyboardControls(PLAYER_ONE_KEYS);
    const keyboard = this.input.keyboard!;
    keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    keyboard.on('keydown', (event: KeyboardEvent) => this.controls.keyDown(event.code));
    keyboard.on('keyup', (event: KeyboardEvent) => this.controls.keyUp(event.code));

    this.player = this.add.rectangle(120, FLOOR_Y - 20, MOVEMENT.playerWidth, MOVEMENT.playerHeight, 0x7dcfff);
    this.player.setDepth(10);
    this.physics.add.existing(this.player);
    this.body = this.player.body as Phaser.Physics.Arcade.Body;
    this.body.setMaxVelocityY(MOVEMENT.maxFallSpeed);
    this.physics.add.collider(this.player, [this.level.ground, this.level.platforms]);
  }

  update(_time: number, delta: number): void {
    const dt = delta / 1000;
    const velocity = stepMovement(
      this.motion, this.controls.read(), { speedMultiplier: 1, airJumps: 0 },
      this.body.velocity, this.body.blocked.down, dt,
    );
    this.body.setVelocity(velocity.x, velocity.y);
    this.hazardTime += dt;

    const camera = this.cameras.main;
    camera.scrollX = Math.max(camera.scrollX, this.player.x - VIEW.width * CAMERA_ANCHOR);
    if (this.player.x >= this.rooms[this.roomIndex].endX && this.roomIndex < this.rooms.length - 1) {
      this.level.closeDoor(this.roomIndex);
      this.roomIndex += 1;
    }
    const minX = Math.max(camera.scrollX, this.rooms[this.roomIndex].startX) + MOVEMENT.playerWidth / 2;
    if (this.player.x < minX) this.player.x = minX;

    this.level.drawHazards(this.hazardTime);
    if (this.touchesHazard() || this.player.y > VIEW.height + 60 || this.player.x > this.shipX) {
      this.scene.restart();
    }
  }

  private touchesHazard(): boolean {
    const { room, startX } = this.rooms[this.roomIndex];
    const box = {
      x: this.body.x - startX, y: this.body.y, width: this.body.width, height: this.body.height,
    };
    return room.hazards.some((hazard) => {
      const danger = hazardBox(hazard, this.hazardTime);
      return danger !== null && boxesOverlap(box, danger);
    });
  }
}
