import { describe, expect, it } from 'vitest';
import { divRoundHalfUp, formatHundredths, parseHundredths, roundToWholePointHalfUp } from '../src/hundredths';

describe('parseHundredths', () => {
  it.each([
    ['4.99', 499], ['4,99', 499], ['5', 500], ['5.5', 550], ['0.05', 5], [' 10.00 ', 1000],
  ])('%s -> %i', (text, expected) => expect(parseHundredths(text)).toBe(expected));

  it.each(['4.999', 'abc', '-1', '', '1.2.3', '1e2'])('respinge %s', (text) => {
    expect(parseHundredths(text)).toBeNull();
  });

  it('fără drift floating-point: 10 × 0.1 = 1.00 exact', () => {
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += parseHundredths('0.1')!;
    expect(sum).toBe(100);
  });
});

describe('formatHundredths', () => {
  it.each([[499, '4.99'], [5, '0.05'], [1000, '10.00'], [0, '0.00'], [-25, '-0.25']])('%i -> %s', (h, s) =>
    expect(formatHundredths(h)).toBe(s));
  it('respinge non-întregi', () => expect(() => formatHundredths(4.5)).toThrow(RangeError));
});

describe('divRoundHalfUp', () => {
  it('45.83 -> 46', () => expect(divRoundHalfUp(550, 12)).toBe(46));
  it('45.30 -> 45', () => expect(divRoundHalfUp(453, 10)).toBe(45));
  it('45.50 -> 46', () => expect(divRoundHalfUp(91, 2)).toBe(46));
  it('exact', () => expect(divRoundHalfUp(600, 12)).toBe(50));
  it('argumente invalide', () => {
    expect(() => divRoundHalfUp(1, 0)).toThrow(RangeError);
    expect(() => divRoundHalfUp(-1, 2)).toThrow(RangeError);
  });
});

describe('roundToWholePointHalfUp', () => {
  it.each([[549, 500], [550, 600], [500, 500], [995, 1000], [0, 0]])('%i -> %i', (a, b) =>
    expect(roundToWholePointHalfUp(a)).toBe(b));
});
