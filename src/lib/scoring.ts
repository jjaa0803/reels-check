import { AxisScore } from './types';

export function scoresToTypeCode(scores: AxisScore): string {
  const m = scores.morality < 0 ? 'H' : 'A';
  const t = scores.thirst < 0 ? 'H' : 'C';
  const i = scores.intelligence < 0 ? 'D' : 'W';
  const s = scores.social < 0 ? 'S' : 'R';
  return `${m}${t}${i}${s}`;
}

export function scoreToPercentage(score: number): number {
  return Math.round(((score + 100) / 200) * 100);
}
