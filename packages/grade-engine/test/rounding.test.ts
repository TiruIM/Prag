import { describe, expect, it } from 'vitest';
import { evaluateCourse } from '../src/evaluate';
import type { CourseTemplate } from '../src/types';
import { course, scores } from './helpers';

const engl = course('Engl');
const ev = (partial: number, exam: number, t: CourseTemplate = engl) =>
  evaluateCourse(t, scores({ partial, examen_final: exam }));

describe('half_up_if_passed', () => {
  it('4.99 nu promovează și NU se rotunjește', () => {
    const r = ev(250, 249);
    expect(r).toMatchObject({ passed: false, cappedHundredths: 499, finalHundredths: 499, displayedGradeText: '4.99' });
  });
  it('5.00 -> 5', () => expect(ev(250, 250)).toMatchObject({ passed: true, finalHundredths: 500, displayedGradeText: '5' }));
  it('5.49 -> 5', () => expect(ev(250, 299)).toMatchObject({ finalHundredths: 500, displayedGradeText: '5' }));
  it('5.50 -> 6', () => expect(ev(250, 300)).toMatchObject({ passed: true, finalHundredths: 600, displayedGradeText: '6' }));
  it('4.50 nu promovează -> rămâne 4.50', () => expect(ev(250, 200)).toMatchObject({ passed: false, finalHundredths: 450, displayedGradeText: '4.50' }));
  it('9.95 -> 10', () => expect(ev(500, 495)).toMatchObject({ displayedGradeText: '10' }));
});

describe('none', () => {
  const t: CourseTemplate = { ...engl, finalRounding: 'none' };
  it('5.50 rămâne 5.50', () => expect(ev(250, 300, t)).toMatchObject({ passed: true, finalHundredths: 550, displayedGradeText: '5.50' }));
  it('10 -> 10.00', () => expect(ev(500, 500, t).displayedGradeText).toBe('10.00'));
});

describe('prag configurabil', () => {
  it('prag 6.00: 5.50 nu promovează', () =>
    expect(ev(250, 300, { ...engl, passThresholdHundredths: 600 }).passed).toBe(false));
});
