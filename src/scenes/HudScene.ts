import Phaser from 'phaser';
import { COUNTDOWN_WARNING, VIEW } from '../config';
import { formatTime } from '../core/countdown';
import { HAZARD_INFO } from '../core/hazards';
import type { Run } from '../core/run';
import { drawIcon } from './icons';
import { ShopPanel } from './ShopPanel';

const FONT = { fontFamily: 'monospace', fontSize: '20px', color: '#e0e6ff' };

/** Draws the always-visible run information on top of the game. */
export class HudScene extends Phaser.Scene {
  private run!: Run;
  private countdown!: Phaser.GameObjects.Text;
  private xp!: Phaser.GameObjects.Text;
  private room!: Phaser.GameObjects.Text;
  private next!: Phaser.GameObjects.Text;
  private nextIcon!: Phaser.GameObjects.Graphics;
  private shop!: ShopPanel;

  constructor() {
    super('hud');
  }

  create(data: { run: Run }): void {
    this.run = data.run;
    this.shop = new ShopPanel(this);
    this.xp = this.add.text(20, 16, '', FONT);
    this.room = this.add.text(20, 42, '', { ...FONT, fontSize: '15px', color: '#9aa5ce' });
    this.nextIcon = this.add.graphics();
    this.next = this.add.text(VIEW.width - 64, 24, '', { ...FONT, fontSize: '16px' }).setOrigin(1, 0);
    this.countdown = this.add.text(VIEW.width / 2, 12, '', { ...FONT, fontSize: '40px' }).setOrigin(0.5, 0);
    this.add.text(20, VIEW.height - 28, 'Move: arrows / A D   Jump: Space / Up / W   Shop: E', {
      ...FONT, fontSize: '14px', color: '#e0e6ff', stroke: '#16161e', strokeThickness: 4,
    });
  }

  update(): void {
    const { run } = this;
    this.countdown.setText(formatTime(run.countdown.left));
    this.countdown.setColor(run.countdown.left <= COUNTDOWN_WARNING ? '#ff5c7a' : '#e0e6ff');
    this.xp.setText(`XP ${run.player.xp}`);
    this.next.setText(`Next: ${run.nextUp === 'ship' ? 'Spaceship' : HAZARD_INFO[run.nextUp].name}`);
    drawIcon(this.nextIcon.clear(), run.nextUp, VIEW.width - 36, 33);
    this.shop.update(run);
    this.room.setText(`Room ${run.roomIndex + 1}/${run.rooms.length}`);
  }
}
