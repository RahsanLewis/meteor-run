import Phaser from 'phaser';
import { VIEW } from '../config';
import { formatTime } from '../core/countdown';
import type { RunResult } from '../core/run';

/** The win and game-over screens. */
export class EndScene extends Phaser.Scene {
  constructor() {
    super('end');
  }

  create(result: RunResult): void {
    const line = (y: number, text: string, size: number, color: string) =>
      this.add.text(VIEW.width / 2, y, text, { fontFamily: 'monospace', fontSize: `${size}px`, color }).setOrigin(0.5);

    line(180, result.won ? 'YOU ESCAPED' : 'GAME OVER', 60, result.won ? '#9ece6a' : '#ff5c7a');
    line(255, result.message, 22, '#e0e6ff');
    if (result.won) line(300, `Time left: ${formatTime(result.timeLeft)} seconds`, 26, '#ffd866');
    line(380, 'Press R or Enter to start a new run', 20, '#9aa5ce');

    const restart = () => this.scene.start('game');
    this.input.keyboard!.once('keydown-R', restart);
    this.input.keyboard!.once('keydown-ENTER', restart);
  }
}
