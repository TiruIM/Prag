import { describe, expect, it } from 'vitest';
import { remainingToTarget } from '../src/remaining';
import type { GradeEntry } from '../src/types';
import { course, scores, units } from './helpers';

describe('remainingToTarget', () => {
  const engl = course('Engl');
  it('parțial 3.00, examen nesusținut -> mai trebuie 2.00 pentru 5', () => {
    expect(remainingToTarget(engl, scores({ partial: 300 }), 500)).toEqual({
      feasible: true, neededHundredths: 200, maxReachableHundredths: 800, blockingReasons: [],
    });
  });
  it('țintă peste maximul atins -> nefezabil', () => {
    const r = remainingToTarget(engl, scores({ partial: 300 }), 900);
    expect(r.feasible).toBe(false);
    expect(r.blockingReasons).toEqual(['max_reachable:800']);
  });
  it('ținta deja atinsă -> needed 0', () => {
    expect(remainingToTarget(engl, scores({ partial: 500, examen_final: 100 }), 500).neededHundredths).toBe(0);
  });

  const usoCoursework = (mid: number): GradeEntry[] => [
    units('lab', 0), ...scores({ mid_practical: mid, hw: 0, lucrare_1: 0, lucrare_2: 0, lucrare_3: 0 }),
  ];
  it('USO: parcurs încheiat sub 2.50 -> gate imposibil, nu mai poate promova', () => {
    const r = remainingToTarget(course('USO'), usoCoursework(200), 500);
    expect(r.feasible).toBe(false);
    expect(r.blockingReasons).toContain('gate_unreachable:gate_parcurs');
    expect(r.maxReachableHundredths).toBe(200);
  });
  it('USO: parcurs încă deschis -> gate atins teoretic, fezabil', () => {
    const r = remainingToTarget(course('USO'), scores({ mid_practical: 100 }), 500);
    expect(r.feasible).toBe(true);
    expect(r.maxReachableHundredths).toBe(800); // mid notat 1.00 + restul la maxim (hw după cap)
  });
  it('cap-urile limitează potențialul (hw contează max 1.0)', () => {
    const r = remainingToTarget(course('USO'), [units('lab', 12), ...scores({ mid_practical: 400, lucrare_1: 10, lucrare_2: 20, lucrare_3: 20, final_quiz: 250, final_practical: 250 })], 1000);
    expect(r).toMatchObject({ feasible: true, neededHundredths: 0 });
  });
  it('PL: bonusul ne-notat nu intră în potențial', () => {
    const parcurs = [units('prezenta_lab', 12), units('activitate_lab', 7), ...scores({ tema_1: 100, tema_2: 100, test_1: 100, test_2: 0 })];
    const r = remainingToTarget(course('PL'), parcurs, 950);
    expect(r.maxReachableHundredths).toBe(900);
    expect(r.feasible).toBe(false);
  });
  it('binary: criteriu notat picat -> nefezabil', () => {
    const r = remainingToTarget(course('Sport'), [{ itemId: 'probe', status: 'graded', binaryPassed: false }], 500);
    expect(r).toMatchObject({ feasible: false, blockingReasons: ['binary_failed:probe'] });
  });
  it('țintă non-întreagă -> eroare', () => expect(() => remainingToTarget(engl, [], 5.5)).toThrow(RangeError));
});
