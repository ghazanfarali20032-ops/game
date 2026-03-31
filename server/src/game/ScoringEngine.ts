import { calculateGuessPoints, DRAWER_POINTS_PER_GUESS } from '@drawbattle/shared';

export interface GuessRecord {
  playerId: string;
  username: string;
  timeMs: number;
  points: number;
}

export class ScoringEngine {
  private guesses: Map<string, GuessRecord> = new Map();
  private drawerPoints = 0;
  private drawTime: number;

  constructor(drawTimeSeconds: number) {
    this.drawTime = drawTimeSeconds * 1000;
  }

  recordGuess(playerId: string, username: string, elapsedMs: number): GuessRecord {
    if (this.guesses.has(playerId)) {
      return this.guesses.get(playerId)!;
    }

    const points = calculateGuessPoints(elapsedMs, this.drawTime);
    this.drawerPoints += DRAWER_POINTS_PER_GUESS;

    const record: GuessRecord = { playerId, username, timeMs: elapsedMs, points };
    this.guesses.set(playerId, record);
    return record;
  }

  hasGuessed(playerId: string): boolean {
    return this.guesses.has(playerId);
  }

  getGuesses(): GuessRecord[] {
    return Array.from(this.guesses.values());
  }

  getDrawerPoints(): number {
    return this.drawerPoints;
  }

  getGuessCount(): number {
    return this.guesses.size;
  }

  reset(): void {
    this.guesses.clear();
    this.drawerPoints = 0;
  }
}
