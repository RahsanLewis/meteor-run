/**
 * Seconds until the meteor hits. It is fed real elapsed time and has no pause,
 * so nothing in the game (including the shop) can stop it.
 */
export class Countdown {
  constructor(private seconds: number) {}

  tick(elapsedSeconds: number): void {
    this.seconds = Math.max(0, this.seconds - elapsedSeconds);
  }

  get left(): number {
    return this.seconds;
  }

  get expired(): boolean {
    return this.seconds === 0;
  }
}

export function formatTime(seconds: number): string {
  return seconds.toFixed(1);
}
