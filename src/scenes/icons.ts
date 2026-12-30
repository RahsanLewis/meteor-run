import type Phaser from 'phaser';
import { HAZARD_INFO, type HazardKind } from '../core/hazards';

/** Draws a 32 x 32 icon centred on x, y. */
export function drawIcon(g: Phaser.GameObjects.Graphics, icon: HazardKind | 'ship', x: number, y: number): void {
  g.fillStyle(icon === 'ship' ? 0xe0e6ff : HAZARD_INFO[icon].color);
  switch (icon) {
    case 'lava':
      g.fillRect(x - 16, y, 32, 14);
      g.fillTriangle(x - 16, y, x - 8, y - 12, x, y).fillTriangle(x, y, x + 8, y - 12, x + 16, y);
      break;
    case 'laser':
      g.fillRect(x - 10, y - 16, 5, 32).fillRect(x + 5, y - 16, 5, 32);
      break;
    case 'rock':
      g.fillCircle(x, y + 5, 11).fillRect(x - 8, y - 16, 3, 10).fillRect(x + 5, y - 16, 3, 10);
      break;
    case 'drone':
      g.fillRect(x - 14, y - 3, 28, 12).fillRect(x - 16, y - 10, 12, 3).fillRect(x + 4, y - 10, 12, 3);
      break;
    case 'ship':
      g.fillTriangle(x, y - 16, x - 11, y + 14, x + 11, y + 14);
      break;
  }
}
