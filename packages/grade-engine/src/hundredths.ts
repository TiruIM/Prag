import type { Hundredths } from './types';

/** Maximul scalei 0..10, în sutimi. */
export const SCALE_MAX: Hundredths = 1000;

export function assertHundredths(value: number, label: string): void {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`${label}: trebuie să fie un număr întreg de sutimi, primit ${value}`);
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * num / den rotunjit half-up, doar cu întregi (num >= 0, den > 0).
 * Ex: 550/12 = 45.83 -> 46; 453/10 = 45.3 -> 45; 91/2 = 45.5 -> 46.
 */
export function divRoundHalfUp(num: number, den: number): number {
  if (!Number.isSafeInteger(num) || !Number.isSafeInteger(den) || num < 0 || den <= 0) {
    throw new RangeError(`divRoundHalfUp: argumente invalide (${num}, ${den})`);
  }
  return Math.floor((2 * num + den) / (2 * den));
}

/** Rotunjire half-up la punct întreg: 549 -> 500, 550 -> 600. */
export function roundToWholePointHalfUp(value: Hundredths): Hundredths {
  assertHundredths(value, 'roundToWholePointHalfUp');
  if (value < 0) throw new RangeError('roundToWholePointHalfUp: valoare negativă');
  return Math.floor((value + 50) / 100) * 100;
}

const DECIMAL_RE = /^(\d+)(?:[.,](\d{1,2}))?$/;

/** Parsează text ("4.99", "4,99", "5") în sutimi fără floating-point. Întoarce null dacă e invalid. */
export function parseHundredths(text: string): Hundredths | null {
  const match = DECIMAL_RE.exec(text.trim());
  if (!match) return null;
  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? '').padEnd(2, '0'));
  const result = whole * 100 + fraction;
  return Number.isSafeInteger(result) ? result : null;
}

/** Formatează sutimi cu 2 zecimale: 499 -> "4.99". */
export function formatHundredths(value: Hundredths): string {
  assertHundredths(value, 'formatHundredths');
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}
