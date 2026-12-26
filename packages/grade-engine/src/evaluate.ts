import { applyCap, computeTotals, gateValue, itemRaw } from './core';
import { formatHundredths, roundToWholePointHalfUp } from './hundredths';
import { assertValidTemplate, indexEntries } from './validate';
import type { CourseEvaluation, CourseTemplate, GateEvaluation, GradeEntry, Hundredths } from './types';

function evaluateBinary(template: CourseTemplate, entries: Map<string, GradeEntry>): CourseEvaluation {
  const required = template.groups.flatMap((g) => g.items).filter((i) => i.kind === 'required');
  // Admis doar dacă există criterii obligatorii și toate sunt îndeplinite.
  const passed = required.length > 0 && required.every((i) => entries.get(i.id)?.binaryPassed === true);
  return {
    courseCode: template.code,
    gradingType: 'binary',
    rawHundredths: 0,
    cappedHundredths: 0,
    finalHundredths: 0,
    passed,
    displayedGradeText: passed ? 'Admis' : 'Respins',
    gates: [],
    groups: [],
    blockedIds: [],
  };
}

export function evaluateCourse(template: CourseTemplate, entries: readonly GradeEntry[]): CourseEvaluation {
  assertValidTemplate(template);
  const byItem = indexEntries(entries);
  if (template.gradingType === 'binary') return evaluateBinary(template, byItem);

  const rawValues = new Map<string, Hundredths>();
  const values = new Map<string, Hundredths>();
  for (const group of template.groups) {
    for (const item of group.items) {
      const raw = itemRaw(item, byItem.get(item.id));
      rawValues.set(item.id, raw);
      values.set(item.id, applyCap(raw, item.capHundredths));
    }
  }

  const gates: GateEvaluation[] = template.gates.map((gate) => {
    const current = gateValue(template, gate, values);
    return {
      gateId: gate.id,
      passed: current >= gate.minHundredths,
      currentHundredths: current,
      requiredHundredths: gate.minHundredths,
    };
  });

  const blocked = new Set<string>();
  template.gates.forEach((gate, idx) => {
    if (!gates[idx]?.passed) gate.blocks.forEach((id) => blocked.add(id));
  });

  const totals = computeTotals(template, rawValues, values, blocked);
  // 4.99 nu promovează și nu se rotunjește; promovarea cere și toate gate-urile trecute.
  const passed = totals.capped >= template.passThresholdHundredths && gates.every((g) => g.passed);
  const rounded = template.finalRounding === 'half_up_if_passed' && passed;
  const finalHundredths = rounded ? roundToWholePointHalfUp(totals.capped) : totals.capped;

  return {
    courseCode: template.code,
    gradingType: 'points',
    rawHundredths: totals.raw,
    cappedHundredths: totals.capped,
    finalHundredths,
    passed,
    displayedGradeText: rounded ? String(finalHundredths / 100) : formatHundredths(finalHundredths),
    gates,
    groups: totals.groups,
    blockedIds: [...blocked],
  };
}
