import fixture from '../../../fixtures/unipol-semester-1.json';
import type { CourseTemplate, GradeEntry } from '../src/types';

export const templates = fixture as unknown as CourseTemplate[];

export function course(code: string): CourseTemplate {
  const t = templates.find((c) => c.code === code);
  if (!t) throw new Error(`Lipsește din fixture: ${code}`);
  return t;
}

/** Intrări notate dintr-un obiect { itemId: sutimi }. */
export function scores(map: Record<string, number>): GradeEntry[] {
  return Object.entries(map).map(([itemId, scoreHundredths]) => ({ itemId, status: 'graded', scoreHundredths }));
}

export function units(itemId: string, unitsCompleted: number, status: GradeEntry['status'] = 'graded'): GradeEntry {
  return { itemId, status, unitsCompleted };
}

export function itemValue(ev: { groups: { items: { itemId: string; effectiveHundredths: number }[] }[] }, id: string): number {
  for (const g of ev.groups) for (const i of g.items) if (i.itemId === id) return i.effectiveHundredths;
  throw new Error(`Item inexistent: ${id}`);
}

export function groupValue(ev: { groups: { groupId: string; cappedHundredths: number }[] }, id: string): number {
  const g = ev.groups.find((x) => x.groupId === id);
  if (!g) throw new Error(`Grup inexistent: ${id}`);
  return g.cappedHundredths;
}
