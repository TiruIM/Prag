import { describe, expect, it } from 'vitest';
import { validateTemplate } from '../src/validate';
import type { CourseTemplate } from '../src/types';
import { course, templates } from './helpers';

const base = course('PCLP');

describe('validateTemplate', () => {
  it.each(templates.map((t) => [t.code, t] as const))('fixture %s e valid', (_c, t) => expect(validateTemplate(t)).toEqual([]));

  it('id duplicat între grup și item', () => {
    const t: CourseTemplate = { ...base, groups: [...base.groups, { id: 'tema_1', name: 'x', items: [] }] };
    expect(validateTemplate(t)).toContain('duplicate_id:tema_1');
  });
  it('gate cu bloc inexistent', () => {
    expect(validateTemplate({ ...base, gates: [{ ...base.gates[0]!, blocks: ['nu'] }] })).toContain('gate_block_unknown:gate_parcurs:nu');
  });
  it('gate scope group fără groupId', () => {
    expect(validateTemplate({ ...base, gates: [{ ...base.gates[0]!, scope: 'group' }] })).toContain('gate_group_missing:gate_parcurs');
  });
  it('item cu max și pool simultan / fără niciunul', () => {
    const t: CourseTemplate = { ...base, groups: [{ id: 'g', name: 'g', items: [
      { id: 'a', name: 'a', kind: 'required', maxHundredths: 10, pool: { totalHundredths: 10, units: 2 } },
      { id: 'b', name: 'b', kind: 'required' },
    ] }], gates: [] };
    expect(validateTemplate(t)).toEqual(['max_xor_pool:a', 'max_xor_pool:b']);
  });
  it('binary inclus în medie', () => expect(validateTemplate({ ...course('Sport'), includeInAverage: true })).toContain('binary_in_average'));
  it('valori non-întregi', () => {
    expect(validateTemplate({ ...base, passThresholdHundredths: 4.5 })).toContain('invalid_pass_threshold');
    expect(validateTemplate({ ...base, totalCapHundredths: 999.5 })).toContain('invalid_total_cap');
  });
});
