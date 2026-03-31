import { GAME_CONFIG } from './game';

export interface ScoreTier {
  maxPercentElapsed: number;
  points: number;
}

export const SCORE_TIERS: ScoreTier[] = [
  { maxPercentElapsed: 0.25, points: 500 },
  { maxPercentElapsed: 0.50, points: 350 },
  { maxPercentElapsed: 0.75, points: 200 },
  { maxPercentElapsed: 1.00, points: 100 },
];

export const DRAWER_POINTS_PER_GUESS = 100;

export function calculateGuessPoints(elapsedMs: number, totalMs: number): number {
  const percent = elapsedMs / totalMs;
  for (const tier of SCORE_TIERS) {
    if (percent <= tier.maxPercentElapsed) return tier.points;
  }
  return 0;
}
