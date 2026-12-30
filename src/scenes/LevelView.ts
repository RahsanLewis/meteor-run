import Phaser from 'phaser';
import { FLOOR_Y, HAZARDS, VIEW } from '../config';
import { HAZARD_INFO, hazardBox, laserState, type Hazard } from '../core/hazards';
import type { PlacedRoom } from '../core/level';

/** Draws the rooms and creates the surfaces the player can stand on. */
export class LevelView {
  readonly ground: Phaser.Physics.Arcade.StaticGroup;
  readonly platforms: Phaser.Physics.Arcade.StaticGroup;
  private hazardGraphics: Phaser.GameObjects.Graphics;
  private doors: Phaser.GameObjects.Rectangle[] = [];

  constructor(private scene: Phaser.Scene, private rooms: PlacedRoom[], shipX: number) {
    this.ground = scene.physics.add.staticGroup();
    this.platforms = scene.physics.add.staticGroup();
    this.hazardGraphics = scene.add.graphics().setDepth(5);

    rooms.forEach(({ room, startX, endX }, index) => {
      if (index % 2 === 1) {
        scene.add.rectangle(startX, 0, room.width, VIEW.height, 0xffffff, 0.03).setOrigin(0).setDepth(-1);
      }
      scene.add.text(startX + 60, 150, room.name, { fontFamily: 'monospace', fontSize: '28px', color: '#565f89' });
      for (const [x, width] of room.ground) {
        this.ground.add(scene.add.rectangle(startX + x, FLOOR_Y, width, 200, 0x3b4261).setOrigin(0));
      }
      for (const [x, y, width] of room.platforms) {
        const ledge = scene.add.rectangle(startX + x, y, width, 14, 0x7a88cf).setOrigin(0);
        this.platforms.add(ledge);
        const body = ledge.body as Phaser.Physics.Arcade.StaticBody;
        body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
      }
      if (index < rooms.length - 1) {
        this.doors.push(scene.add.rectangle(endX, 0, 10, FLOOR_Y, 0x9ece6a, 0.35).setOrigin(0.5, 0));
        scene.add.text(endX - 90, FLOOR_Y - 60, 'EXIT >', { fontFamily: 'monospace', fontSize: '18px', color: '#9ece6a' });
      }
    });

    scene.add.triangle(shipX, FLOOR_Y, 0, 120, 35, 0, 70, 120, 0xe0e6ff).setOrigin(0, 1);
    scene.add.text(shipX - 25, FLOOR_Y - 155, 'SPACESHIP', { fontFamily: 'monospace', fontSize: '18px', color: '#e0e6ff' });
  }

  /** Shows the exit at the end of a room as sealed behind the player. */
  closeDoor(roomIndex: number): void {
    this.doors[roomIndex]?.setFillStyle(0x565f89, 1);
  }

  drawHazards(time: number): void {
    const g = this.hazardGraphics.clear();
    const { scrollX } = this.scene.cameras.main;
    for (const { room, startX, endX } of this.rooms) {
      if (endX < scrollX || startX > scrollX + VIEW.width) continue;
      for (const hazard of room.hazards) this.drawHazard(g, hazard, startX, time);
    }
  }

  private drawHazard(g: Phaser.GameObjects.Graphics, hazard: Hazard, offsetX: number, time: number): void {
    const { color } = HAZARD_INFO[hazard.kind];
    if (hazard.kind === 'laser') {
      const x = offsetX + hazard.x;
      const state = laserState(hazard, time);
      g.fillStyle(0x565f89).fillRect(x - 12, FLOOR_Y - 8, 24, 8).fillRect(x - 12, 0, 24, 8);
      if (state === 'warning') g.fillStyle(color, 0.45).fillRect(x - 1.5, 8, 3, FLOOR_Y - 16);
      if (state === 'on') {
        g.fillStyle(color, 0.9).fillRect(x - HAZARDS.laserWidth / 2, 8, HAZARDS.laserWidth, FLOOR_Y - 16);
      }
      return;
    }
    if (hazard.kind === 'rock') {
      // A mark on the ground shows where rocks land.
      g.fillStyle(color, 0.5).fillRect(offsetX + hazard.x - HAZARDS.rockRadius, FLOOR_Y, HAZARDS.rockRadius * 2, 5);
    }
    const box = hazardBox(hazard, time);
    if (!box) return;
    g.fillStyle(color);
    if (hazard.kind === 'rock') {
      g.fillCircle(offsetX + box.x + box.width / 2, box.y + box.height / 2, box.width / 2);
    } else {
      g.fillRect(offsetX + box.x, box.y, box.width, box.height);
    }
  }
}
