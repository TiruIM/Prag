// Nucleu intern, partajat de evaluate și remaining. Nu e exportat public.
import { assertHundredths, clamp, divRoundHalfUp, SCALE_MAX } from './hundredths';
import type {
  CourseTemplate,
  GateRule,
  GradeEntry,
  GradeGroup,
  GradeItem,
  GroupEvaluation,
  Hundredths,
} from './types';

/** Valoarea efectivă (după clamp la maxim și cap) a fiecărui item, fără blocări. */
export type ItemValues = ReadonlyMap<string, Hundredths>;

export function itemMax(item: GradeItem): Hundredths {
  return item.pool ? item.pool.totalHundredths : (item.maxHundredths ?? 0);
}

export function applyCap(value: Hundredths, cap: Hundredths | null | undefined): Hundredths {
  return cap === null || cap === undefined ? value : Math.min(value, cap);
}

/** Valoarea itemului înainte de cap. Orice trece de maxim se ia ca maxim; sub 0 se ia 0. */
export function itemRaw(item: GradeItem, entry: GradeEntry | undefined): Hundredths {
  if (!entry) return 0;
  if (item.pool) {
    const done = entry.unitsCompleted;
    if (done === undefined) return 0;
    assertHundredths(done, `unitsCompleted(${item.id})`);
    const units = clamp(done, 0, item.pool.units);
    // Fracție exactă: total * units / unități, rotunjită o singură dată (half-up).
    return divRoundHalfUp(item.pool.totalHundredths * units, item.pool.units);
  }
  const score = entry.scoreHundredths;
  if (score === undefined) return 0;
  assertHundredths(score, `scoreHundredths(${item.id})`);
  return clamp(score, 0, itemMax(item));
}

export function effectiveCap(template: CourseTemplate): Hundredths {
  const cap = template.totalCapHundredths;
  return cap === null || cap === undefined ? SCALE_MAX : Math.min(cap, SCALE_MAX);
}

function sumGroup(
  group: GradeGroup,
  values: ItemValues,
  isBlocked: (id: string) => boolean,
): { raw: Hundredths; capped: Hundredths } {
  if (isBlocked(group.id)) return { raw: 0, capped: 0 };
  let raw = 0;
  for (const item of group.items) {
    if (!isBlocked(item.id)) raw += values.get(item.id) ?? 0;
  }
  return { raw, capped: applyCap(raw, group.capHundredths) };
}

/**
 * Valoarea curentă a unui gate. Se calculează pe valorile după cap-uri,
 * fără a aplica blocările altor gate-uri (evită dependențe circulare).
 * - coursework: suma grupurilor/itemilor care NU apar în `blocks` ai gate-ului.
 * - group: totalul plafonat al grupului `groupId`.
 */
export function gateValue(template: CourseTemplate, gate: GateRule, values: ItemValues): Hundredths {
  if (gate.scope === 'group') {
    const group = template.groups.find((g) => g.id === gate.groupId);
    return group ? sumGroup(group, values, () => false).capped : 0;
  }
  const excluded = new Set(gate.blocks);
  let total = 0;
  for (const group of template.groups) {
    total += sumGroup(group, values, (id) => excluded.has(id)).capped;
  }
  return total;
}

export interface Totals {
  groups: GroupEvaluation[];
  raw: Hundredths;
  capped: Hundredths;
}

export function computeTotals(
  template: CourseTemplate,
  rawValues: ItemValues,
  values: ItemValues,
  blocked: ReadonlySet<string>,
): Totals {
  const groups: GroupEvaluation[] = template.groups.map((group) => {
    const groupBlocked = blocked.has(group.id);
    const isBlocked = (id: string): boolean => groupBlocked || blocked.has(id);
    const { raw, capped } = sumGroup(group, values, isBlocked);
    return {
      groupId: group.id,
      rawHundredths: raw,
      cappedHundredths: capped,
      items: group.items.map((item) => {
        const itemBlocked = isBlocked(item.id);
        return {
          itemId: item.id,
          rawHundredths: rawValues.get(item.id) ?? 0,
          effectiveHundredths: itemBlocked ? 0 : (values.get(item.id) ?? 0),
          blocked: itemBlocked,
        };
      }),
    };
  });
  const raw = groups.reduce((acc, g) => acc + g.cappedHundredths, 0);
  return { groups, raw, capped: Math.min(raw, effectiveCap(template)) };
}
