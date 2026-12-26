import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import type { GradeEntry } from '../src/types';
import { course, scores, units } from './helpers';

describe('scenarii complete pe fixture', () => {
  it('USO: 0.46 + 3.00 + 0.80 + 0.30 + 2.00 + 1.50 = 8.06 -> 8', () => {
    const ev = evaluateCourse(course('USO'), [units('lab', 11), ...scores({ mid_practical: 300, hw: 80, lucrare_1: 10, lucrare_2: 20, final_quiz: 200, final_practical: 150 })]);
    expect(ev).toMatchObject({ cappedHundredths: 806, passed: true, displayedGradeText: '8' });
  });
  it('PCLP: parcurs 3.50 + examen 2.00 = 5.50 -> 6', () => {
    const ev = evaluateCourse(course('PCLP'), scores({ tema_1: 50, tema_2: 50, test_practic_1: 100, test_practic_2: 150, examen_final: 200 }));
    expect(ev).toMatchObject({ cappedHundredths: 550, passed: true, finalHundredths: 600 });
  });
  it('ALGAED: 1.00 + 3.00 + 2.50 = 6.50 -> 7', () => {
    const ev = evaluateCourse(course('ALGAED'), scores({ test_seminar: 50, iesiri: 70, partial: 300, examen_final: 250 }));
    expect(ev).toMatchObject({ cappedHundredths: 650, displayedGradeText: '7' });
  });
  it('AMat: 0.50 + 0.40 + 2.00 + 2.00 = 4.90 -> picat', () => {
    const ev = evaluateCourse(course('AMat'), [units('activitate', 4), ...scores({ test_seminar: 50, partial: 200, examen_final: 200 })]);
    expect(ev).toMatchObject({ cappedHundredths: 490, passed: false, displayedGradeText: '4.90' });
  });
  it('TC: 4 + 2 + 1 + 0.43 + 1.5 = 8.93 -> 9', () => {
    const ev = evaluateCourse(course('TC'), [units('activitate', 3), ...scores({ prezentare: 400, test: 200, discurs: 100, examen_final: 150 })]);
    expect(ev).toMatchObject({ cappedHundredths: 893, displayedGradeText: '9' });
  });
  it('fără intrări -> 0.00, nepromovat', () => {
    expect(evaluateCourse(course('Engl'), [])).toMatchObject({ cappedHundredths: 0, passed: false, displayedGradeText: '0.00' });
  });
  it('intrări pentru itemi necunoscuți sunt ignorate', () => {
    expect(evaluateCourse(course('Engl'), scores({ necunoscut: 500 })).cappedHundredths).toBe(0);
  });
  it('intrare duplicată -> eroare', () => {
    expect(() => evaluateCourse(course('Engl'), scores({ partial: 100 }).concat(scores({ partial: 200 })))).toThrow(/duplicat/);
  });
  it('template invalid -> eroare', () => {
    const t = course('Engl');
    expect(() => evaluateCourse({ ...t, gates: [{ id: 'g', label: 'g', scope: 'coursework', minHundredths: 1, blocks: ['nu_exista'] }] }, [])).toThrow(/invalid/);
  });
});

describe('binary (Sport)', () => {
  const sport = course('Sport');
  const b = (prezente?: boolean, probe?: boolean): GradeEntry[] => [
    ...(prezente === undefined ? [] : [{ itemId: 'prezente', status: 'graded' as const, binaryPassed: prezente }]),
    ...(probe === undefined ? [] : [{ itemId: 'probe', status: 'graded' as const, binaryPassed: probe }]),
  ];
  it('toate criteriile -> Admis', () => expect(evaluateCourse(sport, b(true, true))).toMatchObject({ passed: true, displayedGradeText: 'Admis', gradingType: 'binary' }));
  it('un criteriu picat -> Respins', () => expect(evaluateCourse(sport, b(true, false)).displayedGradeText).toBe('Respins'));
  it('criteriu lipsă -> Respins', () => expect(evaluateCourse(sport, b(true)).passed).toBe(false));
});
