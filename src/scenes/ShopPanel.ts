import Phaser from 'phaser';
import { VIEW } from '../config';
import type { Run } from '../core/run';
import { UPGRADES } from '../data/upgrades';

const PANEL = { x: 130, y: 82, width: 700, height: 400 };
const FONT = { fontFamily: 'monospace', fontSize: '18px', color: '#e0e6ff' };

/** The shop list. It leaves the countdown and next-room preview uncovered. */
export class ShopPanel {
  private container: Phaser.GameObjects.Container;
  private rows: { name: Phaser.GameObjects.Text; status: Phaser.GameObjects.Text }[];

  constructor(scene: Phaser.Scene) {
    const { x, y, width, height } = PANEL;
    const rowHeight = Math.min(62, (height - 90) / UPGRADES.length);
    this.container = scene.add.container(0, 0, [
      scene.add.rectangle(0, 0, VIEW.width, VIEW.height, 0x000000, 0.45).setOrigin(0),
      scene.add.rectangle(x, y, width, height, 0x16161e, 0.96).setOrigin(0).setStrokeStyle(2, 0x7a88cf),
      scene.add.text(x + 20, y + 14, 'SHOP', { ...FONT, fontSize: '24px' }),
      scene.add.text(x + width - 20, y + 20, 'Number key: buy   E: close', { ...FONT, fontSize: '15px', color: '#9aa5ce' }).setOrigin(1, 0),
    ]).setDepth(-1);
    this.rows = UPGRADES.map((upgrade, index) => {
      const rowY = y + 62 + index * rowHeight;
      const name = scene.add.text(x + 20, rowY, `${index + 1}  ${upgrade.name}`, FONT);
      const effect = scene.add.text(x + 53, rowY + 22, upgrade.description, { ...FONT, fontSize: '14px', color: '#9aa5ce' });
      const status = scene.add.text(x + width - 20, rowY, '', FONT).setOrigin(1, 0);
      this.container.add([name, effect, status]);
      return { name, status };
    });
  }

  update(run: Run): void {
    this.container.setVisible(run.shopOpen);
    if (!run.shopOpen) return;
    UPGRADES.forEach((upgrade, index) => {
      const owned = run.player.owned.has(upgrade);
      const affordable = run.player.xp >= upgrade.price;
      const color = owned ? '#9ece6a' : affordable ? '#ffd866' : '#6b7394';
      this.rows[index].name.setColor(color);
      this.rows[index].status.setColor(color).setText(owned ? 'OWNED' : `${upgrade.price} XP`);
    });
  }
}
