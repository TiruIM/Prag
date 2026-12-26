import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import { course, groupValue, scores, units } from './helpers';

const pl = course('PL');
// 0.5 + 0.5 + 1 + 1 + 1 + 0.9 = 4.90
const parcurs490 = [units('prezenta_lab', 12), units('activitate_lab', 7), ...scores({ tema_1: 100, tema_2: 100, test_1: 100, test_2: 90 })];

describe('PL: bonusul se adaugă la parcurs, apoi parcursul se plafonează la 5.0', () => {
  it('4.90 + 0.25 -> 5.00', () => {
    const ev = evaluateCourse(pl, [...parcurs490, ...scores({ chestionar: 25 })]);
    expect(groupValue(ev, 'parcurs')).toBe(500);
  });
  it('3.00 + 0.25 -> 3.25', () => {
    const ev = evaluateCourse(pl, scores({ tema_1: 100, tema_2: 100, test_1: 100, chestionar: 25 }));
    expect(groupValue(ev, 'parcurs')).toBe(325);
  });
  it('bonusul nu trece în examen: parcurs 5.00 + examen 5.00 = 10.00', () => {
    const ev = evaluateCourse(pl, [...parcurs490, ...scores({ chestionar: 25, examen_final: 500 })]);
    expect(groupValue(ev, 'final')).toBe(500);
    expect(ev.cappedHundredths).toBe(1000);
  });
  it('bonusul contează la gate: 2.30 + 0.25 = 2.55 >= 2.50', () => {
    const base = scores({ tema_1: 100, tema_2: 100, test_1: 30, examen_final: 300 });
    const fara = evaluateCourse(pl, base);
    expect(fara.gates[0]!.passed).toBe(false);
    expect(fara.cappedHundredths).toBe(230); // examenul e blocat
    const cu = evaluateCourse(pl, [...base, ...scores({ chestionar: 25 })]);
    expect(cu.gates[0]!.passed).toBe(true);
    expect(cu.gates[0]!.currentHundredths).toBe(255);
    expect(cu.cappedHundredths).toBe(555);
  });
});

describe('Psih. Ed.: bonus separat, supus doar cap-ului total', () => {
  const psih = course('PsihEd');
  it('6.00 + 2.00 examen + 2.60 bonus = 10.60 -> 10.00', () => {
    const ev = evaluateCourse(psih, [units('prezenta_seminar', 10), units('prezenta_curs', 13), ...scores({ portofoliu: 300, examen_final: 200 })]);
    expect(ev.rawHundredths).toBe(1060);
    expect(ev.cappedHundredths).toBe(1000);
  });
  it('bonusul nu interferează cu grupul seminar', () => {
    const ev = evaluateCourse(psih, [units('prezenta_curs', 13), ...scores({ portofoliu: 100 })]);
    expect(groupValue(ev, 'seminar')).toBe(100);
    expect(groupValue(ev, 'bonus_curs')).toBe(260);
    expect(ev.cappedHundredths).toBe(360);
  });
});
