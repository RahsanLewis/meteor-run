import Phaser from 'phaser';
import { COUNTDOWN_WARNING, VIEW } from '../config';
import { formatTime } from '../core/countdown';
import type { Run } from '../core/run';

const FONT = { fontFamily: 'monospace', fontSize: '20px', color: '#e0e6ff' };

/** Draws the always-visible run information on top of the game. */
export class HudScene extends Phaser.Scene {
  private run!: Run;
  private countdown!: Phaser.GameObjects.Text;
  private xp!: Phaser.GameObjects.Text;
  private room!: Phaser.GameObjects.Text;

  constructor() {
    super('hud');
  }

  create(data: { run: Run }): void {
    this.run = data.run;
    this.xp = this.add.text(20, 16, '', FONT);
    this.room = this.add.text(20, 42, '', { ...FONT, fontSize: '15px', color: '#9aa5ce' });
    this.countdown = this.add.text(VIEW.width / 2, 12, '', { ...FONT, fontSize: '40px' }).setOrigin(0.5, 0);
    this.add.text(20, VIEW.height - 28, 'Move: arrows / A D   Jump: Space / Up / W   Shop: E', {
      ...FONT, fontSize: '14px', color: '#c0caf5',
    });
  }

  update(): void {
    const { run } = this;
    this.countdown.setText(formatTime(run.countdown.left));
    this.countdown.setColor(run.countdown.left <= COUNTDOWN_WARNING ? '#ff5c7a' : '#e0e6ff');
    this.xp.setText(`XP ${run.player.xp}`);
    this.room.setText(`Room ${run.roomIndex + 1}/${run.rooms.length}`);
  }
}
