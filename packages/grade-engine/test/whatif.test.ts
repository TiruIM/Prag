import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import { applyWhatIf, evaluateWhatIf } from '../src/whatif';
import type { GradeEntry } from '../src/types';
import { course } from './helpers';

const deepFreeze = <T>(xs: T[]): readonly T[] => Object.freeze(xs.map((x) => Object.freeze({ ...x })));

describe('What-If', () => {
  const engl = course('Engl');
  const real = deepFreeze<GradeEntry>([
    { itemId: 'partial', status: 'graded', scoreHundredths: 300 },
    { itemId: 'examen_final', status: 'pending' },
  ]);

  it('nu modifică intrările reale (înghețate)', () => {
    const before = JSON.stringify(real);
    applyWhatIf(real, [{ itemId: 'examen_final', scoreHundredths: 300 }]);
    expect(JSON.stringify(real)).toBe(before);
  });
  it('suprapune scorul ipotetic și păstrează restul câmpurilor', () => {
    const r = applyWhatIf(real, [{ itemId: 'examen_final', scoreHundredths: 300 }]);
    expect(r[1]).toEqual({ itemId: 'examen_final', status: 'pending', scoreHundredths: 300 });
    expect(r[0]).not.toBe(real[0]);
  });
  it('adaugă intrări pentru itemi fără notă', () => {
    const r = applyWhatIf([], [{ itemId: 'partial', scoreHundredths: 100 }]);
    expect(r).toEqual([{ itemId: 'partial', status: 'pending', scoreHundredths: 100 }]);
  });
  it('rezultatul = evaluare pe copie; evaluarea reală rămâne neschimbată', () => {
    const realEval = evaluateCourse(engl, real);
    const whatIf = evaluateWhatIf(engl, real, [{ itemId: 'examen_final', scoreHundredths: 300 }]);
    expect(whatIf).toMatchObject({ cappedHundredths: 600, displayedGradeText: '6' });
    expect(evaluateCourse(engl, real)).toEqual(realEval);
    expect(realEval.cappedHundredths).toBe(300);
  });
});
