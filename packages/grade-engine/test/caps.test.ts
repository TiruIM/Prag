import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import { course, groupValue, itemValue, scores, units } from './helpers';

const uso = course('USO');

describe('cap pe item (orice trece de maxim se ia ca maxim, apoi cap)', () => {
  it('USO hw 1.2 -> 1.0', () => expect(itemValue(evaluateCourse(uso, scores({ hw: 120 })), 'hw')).toBe(100));
  it('USO hw 1.5 (peste max) -> clamp 1.2 -> cap 1.0', () => {
    const ev = evaluateCourse(uso, scores({ hw: 150 }));
    expect(ev.groups[0]!.items.find((i) => i.itemId === 'hw')!.rawHundredths).toBe(120);
    expect(itemValue(ev, 'hw')).toBe(100);
  });
  it('USO mid_practical 4.8 -> 4.0', () =>
    expect(itemValue(evaluateCourse(uso, scores({ mid_practical: 480 })), 'mid_practical')).toBe(400));
  it('scor negativ -> 0', () => expect(itemValue(evaluateCourse(uso, scores({ hw: -10 })), 'hw')).toBe(0));
  it('scor non-întreg -> eroare (parsarea se face la frontieră)', () =>
    expect(() => evaluateCourse(uso, scores({ hw: 99.5 }))).toThrow(RangeError));
});

describe('cap pe grup', () => {
  it('ALGAED activitate 1.0 + test 0.5 -> 1.0', () => {
    const ev = evaluateCourse(course('ALGAED'), scores({ iesiri: 100, test_seminar: 50 }));
    expect(groupValue(ev, 'seminar')).toBe(100);
  });
  it('AMat 12 activități (1.2) + test -> 1.0', () => {
    const ev = evaluateCourse(course('AMat'), [units('activitate', 12), ...scores({ test_seminar: 50 })]);
    expect(groupValue(ev, 'seminar')).toBe(100);
  });
});

describe('cap total', () => {
  it('USO maxim peste tot: 11.00 -> 10.00', () => {
    const ev = evaluateCourse(uso, [
      units('lab', 12),
      ...scores({ mid_practical: 480, hw: 120, lucrare_1: 10, lucrare_2: 20, lucrare_3: 20, final_quiz: 250, final_practical: 250 }),
    ]);
    expect(ev.rawHundredths).toBe(1100);
    expect(ev.cappedHundredths).toBe(1000);
    expect(ev.displayedGradeText).toBe('10');
  });
  it('Psih. Ed. 12.60 -> 10.00', () => {
    const ev = evaluateCourse(course('PsihEd'), [
      units('prezenta_seminar', 13), units('prezenta_curs', 13), ...scores({ portofoliu: 300, examen_final: 400 }),
    ]);
    expect(ev.rawHundredths).toBe(1260);
    expect(ev.cappedHundredths).toBe(1000);
  });
  it('fără totalCap, scala tot se oprește la 10.00', () => {
    const t = { ...course('Engl'), groups: [{ id: 'g', name: 'g', items: [{ id: 'a', name: 'a', kind: 'required' as const, maxHundredths: 1500 }] }] };
    expect(evaluateCourse(t, scores({ a: 1500 })).cappedHundredths).toBe(1000);
  });
});
