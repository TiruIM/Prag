import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import { course, itemValue, units } from './helpers';

const uso = course('USO');
const lab = (n: number) => itemValue(evaluateCourse(uso, [units('lab', n)]), 'lab');

describe('pool USO: 0.5p / 12 laboratoare', () => {
  it.each([[12, 50], [6, 25], [11, 46], [1, 4], [0, 0]])('%i/12 -> %i sutimi', (n, expected) =>
    expect(lab(n)).toBe(expected));
  it('peste numărul de unități se ia maximul', () => expect(lab(13)).toBe(50));
  it('fără unitsCompleted -> 0', () =>
    expect(itemValue(evaluateCourse(uso, [{ itemId: 'lab', status: 'pending' }]), 'lab')).toBe(0));
  it('unitsCompleted non-întreg -> eroare', () => expect(() => lab(1.5)).toThrow(RangeError));
});

describe('pool PL: 0.5p / 7 activități', () => {
  const pl = course('PL');
  const act = (n: number) => itemValue(evaluateCourse(pl, [units('activitate_lab', n)]), 'activitate_lab');
  it.each([[1, 7], [3, 21], [7, 50]])('%i/7 -> %i', (n, e) => expect(act(n)).toBe(e));
});

describe('pool Psih. Ed. cu cap pe item', () => {
  const psih = course('PsihEd');
  const pres = (n: number) => itemValue(evaluateCourse(psih, [units('prezenta_seminar', n)]), 'prezenta_seminar');
  it('13 × 0.3 = 3.9 -> cap 3.0', () => expect(pres(13)).toBe(300));
  it('10 × 0.3 = 3.0 exact', () => expect(pres(10)).toBe(300));
  it('7 × 0.3 = 2.1', () => expect(pres(7)).toBe(210));
  it('bonus curs 13 × 0.2 = 2.6', () =>
    expect(itemValue(evaluateCourse(psih, [units('prezenta_curs', 13)]), 'prezenta_curs')).toBe(260));
});
