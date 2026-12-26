import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import type { CourseTemplate } from '../src/types';
import { course, groupValue, scores } from './helpers';

const uso = course('USO');
const finals = { final_quiz: 250, final_practical: 250 };

describe('USO gate coursework >= 2.50', () => {
  it('2.49 -> examenele finale sunt blocate', () => {
    const ev = evaluateCourse(uso, scores({ mid_practical: 200, hw: 49, ...finals }));
    expect(ev.gates[0]).toEqual({ gateId: 'gate_parcurs', passed: false, currentHundredths: 249, requiredHundredths: 250 });
    expect(ev.blockedIds).toEqual(['final']);
    expect(groupValue(ev, 'final')).toBe(0);
    expect(ev.cappedHundredths).toBe(249);
    expect(ev.passed).toBe(false);
  });
  it('2.50 -> deblocat, 7.50 -> 8', () => {
    const ev = evaluateCourse(uso, scores({ mid_practical: 200, hw: 50, ...finals }));
    expect(ev.gates[0]!.passed).toBe(true);
    expect(ev.blockedIds).toEqual([]);
    expect(ev.cappedHundredths).toBe(750);
    expect(ev.displayedGradeText).toBe('8');
  });
  it('gate-ul folosește valoarea după cap (hw 1.2 contează 1.0)', () => {
    const ev = evaluateCourse(uso, scores({ mid_practical: 140, hw: 120 }));
    expect(ev.gates[0]!.currentHundredths).toBe(240);
    expect(ev.gates[0]!.passed).toBe(false);
  });
});

describe('PCLP gate parcurs >= 2.50', () => {
  const pclp = course('PCLP');
  it('exact 2.50 trece', () => expect(evaluateCourse(pclp, scores({ test_practic_2: 150, test_practic_1: 100 })).gates[0]!.passed).toBe(true));
  it('2.49 nu trece', () => expect(evaluateCourse(pclp, scores({ test_practic_2: 150, test_practic_1: 99 })).gates[0]!.passed).toBe(false));
});

describe('fără gate', () => {
  it('ALGAED: examenul contează mereu', () => {
    const ev = evaluateCourse(course('ALGAED'), scores({ examen_final: 500 }));
    expect(ev.gates).toEqual([]);
    expect(ev.cappedHundredths).toBe(500);
    expect(ev.passed).toBe(true);
  });
});

describe('promovarea cere toate gate-urile trecute', () => {
  const t: CourseTemplate = {
    schemaVersion: '0.1.0', code: 'X', title: 'X', credits: 1, gradingType: 'points', includeInAverage: true,
    passThresholdHundredths: 500, totalCapHundredths: null, finalRounding: 'half_up_if_passed',
    gates: [{ id: 'g1', label: 'g', scope: 'group', groupId: 'a', minHundredths: 550, blocks: ['b'] }],
    groups: [
      { id: 'a', name: 'A', items: [{ id: 'a1', name: 'a1', kind: 'required', maxHundredths: 600 }] },
      { id: 'b', name: 'B', items: [{ id: 'b1', name: 'b1', kind: 'required', maxHundredths: 400 }] },
    ],
  };
  it('punctaj 5.40 >= 5.00 dar gate picat -> nepromovat, fără rotunjire', () => {
    const ev = evaluateCourse(t, scores({ a1: 540, b1: 400 }));
    expect(ev.cappedHundredths).toBe(540);
    expect(ev.passed).toBe(false);
    expect(ev.displayedGradeText).toBe('5.40');
  });
  it('blocarea unui singur item lasă restul grupului', () => {
    const t2: CourseTemplate = { ...t, gates: [{ ...t.gates[0]!, blocks: ['b1'] }],
      groups: [t.groups[0]!, { ...t.groups[1]!, items: [...t.groups[1]!.items, { id: 'b2', name: 'b2', kind: 'required', maxHundredths: 100 }] }] };
    const ev = evaluateCourse(t2, scores({ a1: 100, b1: 400, b2: 100 }));
    expect(groupValue(ev, 'b')).toBe(100);
  });
});
