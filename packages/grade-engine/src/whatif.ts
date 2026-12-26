import { evaluateCourse } from './evaluate';
import type { CourseEvaluation, CourseTemplate, GradeEntry, WhatIfOverride } from './types';

/** Întoarce o copie nouă a intrărilor cu suprascrierile aplicate. Input-ul nu se modifică niciodată. */
export function applyWhatIf(
  entries: readonly GradeEntry[],
  overrides: readonly WhatIfOverride[],
): GradeEntry[] {
  const byId = new Map(overrides.map((o) => [o.itemId, o]));
  const result: GradeEntry[] = entries.map((e) => {
    const o = byId.get(e.itemId);
    return o ? { ...e, ...o } : { ...e };
  });
  const existing = new Set(entries.map((e) => e.itemId));
  for (const o of overrides) {
    if (!existing.has(o.itemId)) result.push({ status: 'pending', ...o });
  }
  return result;
}

export function evaluateWhatIf(
  template: CourseTemplate,
  entries: readonly GradeEntry[],
  overrides: readonly WhatIfOverride[],
): CourseEvaluation {
  return evaluateCourse(template, applyWhatIf(entries, overrides));
}
