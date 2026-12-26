import { applyCap, computeTotals, gateValue, itemMax, itemRaw } from './core';
import { evaluateCourse } from './evaluate';
import { assertHundredths } from './hundredths';
import { indexEntries } from './validate';
import type { CourseTemplate, GradeEntry, Hundredths, RemainingToTarget } from './types';

/**
 * Cât mai trebuie pentru a atinge `targetHundredths`.
 * Potențial maxim: itemii `graded` rămân la valoarea lor; restul pot ajunge la maxim (după cap).
 * Bonusurile ne-notate NU intră în potențial (sunt incerte).
 */
export function remainingToTarget(
  template: CourseTemplate,
  entries: readonly GradeEntry[],
  targetHundredths: Hundredths,
): RemainingToTarget {
  assertHundredths(targetHundredths, 'targetHundredths');
  const current = evaluateCourse(template, entries); // validează template-ul și intrările
  const byItem = indexEntries(entries);

  if (template.gradingType === 'binary') {
    const failed = template.groups
      .flatMap((g) => g.items)
      .filter((i) => {
        const e = byItem.get(i.id);
        return i.kind === 'required' && e?.status === 'graded' && e.binaryPassed === false;
      })
      .map((i) => `binary_failed:${i.id}`);
    return { feasible: failed.length === 0, neededHundredths: 0, maxReachableHundredths: 0, blockingReasons: failed };
  }

  const rawPotential = new Map<string, Hundredths>();
  const potential = new Map<string, Hundredths>();
  for (const group of template.groups) {
    for (const item of group.items) {
      const entry = byItem.get(item.id);
      const open = entry?.status !== 'graded' && item.kind !== 'bonus';
      const raw = open ? itemMax(item) : itemRaw(item, entry);
      rawPotential.set(item.id, raw);
      potential.set(item.id, applyCap(raw, item.capHundredths));
    }
  }

  const reasons: string[] = [];
  const blocked = new Set<string>();
  for (const gate of template.gates) {
    if (gateValue(template, gate, potential) < gate.minHundredths) {
      reasons.push(`gate_unreachable:${gate.id}`);
      gate.blocks.forEach((id) => blocked.add(id));
    }
  }

  const maxReachable = computeTotals(template, rawPotential, potential, blocked).capped;
  if (maxReachable < targetHundredths) reasons.push(`max_reachable:${maxReachable}`);

  // Un gate imposibil face promovarea imposibilă, indiferent de punctaj.
  const gateBlocksPass = blocked.size > 0 && targetHundredths >= template.passThresholdHundredths;
  return {
    feasible: maxReachable >= targetHundredths && !gateBlocksPass,
    neededHundredths: Math.max(0, targetHundredths - current.cappedHundredths),
    maxReachableHundredths: maxReachable,
    blockingReasons: reasons,
  };
}
