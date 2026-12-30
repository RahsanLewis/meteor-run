import Phaser from 'phaser';
import { MOVEMENT, VIEW } from './config';
import { EndScene } from './scenes/EndScene';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';

export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.width,
  height: VIEW.height,
  backgroundColor: '#1a1b2e',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: MOVEMENT.gravity } } },
  scene: [GameScene, HudScene, EndScene],
});
