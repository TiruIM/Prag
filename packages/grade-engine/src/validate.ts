import { SCALE_MAX } from './hundredths';
import type { CourseTemplate, GradeEntry } from './types';

const isNonNegInt = (v: unknown): boolean => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

/**
 * Invarianți pe care JSON Schema nu îi poate exprima (unicitate, referințe).
 * Întoarce coduri de eroare; lista goală = template valid.
 */
export function validateTemplate(template: CourseTemplate): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const groupIds = new Set<string>();

  const registerId = (id: string): void => {
    if (ids.has(id)) issues.push(`duplicate_id:${id}`);
    ids.add(id);
  };

  if (!isNonNegInt(template.passThresholdHundredths) || template.passThresholdHundredths > SCALE_MAX) {
    issues.push('invalid_pass_threshold');
  }
  const cap = template.totalCapHundredths;
  if (cap !== undefined && cap !== null && !isNonNegInt(cap)) issues.push('invalid_total_cap');
  if (template.gradingType === 'binary' && template.includeInAverage) {
    issues.push('binary_in_average');
  }

  for (const group of template.groups) {
    registerId(group.id);
    groupIds.add(group.id);
    if (group.capHundredths != null && !isNonNegInt(group.capHundredths)) {
      issues.push(`invalid_cap:${group.id}`);
    }
    for (const item of group.items) {
      registerId(item.id);
      const hasMax = item.maxHundredths !== undefined;
      const hasPool = item.pool !== undefined;
      if (hasMax === hasPool) issues.push(`max_xor_pool:${item.id}`);
      if (hasMax && !isNonNegInt(item.maxHundredths)) issues.push(`invalid_max:${item.id}`);
      if (item.capHundredths != null && !isNonNegInt(item.capHundredths)) {
        issues.push(`invalid_cap:${item.id}`);
      }
      if (item.pool) {
        if (!isNonNegInt(item.pool.totalHundredths)) issues.push(`invalid_pool_total:${item.id}`);
        if (!Number.isSafeInteger(item.pool.units) || item.pool.units < 1) {
          issues.push(`invalid_pool_units:${item.id}`);
        }
      }
    }
  }

  for (const gate of template.gates) {
    registerId(gate.id);
    if (!isNonNegInt(gate.minHundredths)) issues.push(`invalid_gate_min:${gate.id}`);
    if (gate.scope === 'group' && (gate.groupId === undefined || !groupIds.has(gate.groupId))) {
      issues.push(`gate_group_missing:${gate.id}`);
    }
    for (const blocked of gate.blocks) {
      if (!ids.has(blocked) || blocked === gate.id) issues.push(`gate_block_unknown:${gate.id}:${blocked}`);
    }
  }

  return issues;
}

export function assertValidTemplate(template: CourseTemplate): void {
  const issues = validateTemplate(template);
  if (issues.length > 0) {
    throw new Error(`Template invalid (${template.code}): ${issues.join(', ')}`);
  }
}

export function indexEntries(entries: readonly GradeEntry[]): Map<string, GradeEntry> {
  const map = new Map<string, GradeEntry>();
  for (const entry of entries) {
    if (map.has(entry.itemId)) throw new Error(`Intrare duplicată pentru itemul ${entry.itemId}`);
    map.set(entry.itemId, entry);
  }
  return map;
}
