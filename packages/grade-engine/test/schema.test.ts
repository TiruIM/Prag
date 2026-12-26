import Ajv2020 from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';
import schema from '../../../schemas/course-template.schema.json';
import { course, templates } from './helpers';

const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

describe('course-template.schema.json', () => {
  it.each(templates.map((t) => [t.code, t] as const))('fixture %s validează', (_c, t) => {
    expect(validate(t), JSON.stringify(validate.errors)).toBe(true);
  });
  it('respinge vechiul câmp passThreshold', () => {
    const t = clone(course('Engl')) as unknown as Record<string, unknown>;
    t.passThreshold = t.passThresholdHundredths;
    delete t.passThresholdHundredths;
    expect(validate(t)).toBe(false);
  });
  it('respinge item cu max și pool', () => {
    const t = clone(course('Engl'));
    t.groups[0]!.items[0]!.pool = { totalHundredths: 10, units: 2 };
    expect(validate(t)).toBe(false);
  });
  it('respinge binary cu includeInAverage true', () => expect(validate({ ...clone(course('Sport')), includeInAverage: true })).toBe(false));
  it('respinge gate scope group fără groupId', () => {
    const t = clone(course('PCLP'));
    t.gates[0]!.scope = 'group';
    expect(validate(t)).toBe(false);
  });
  it('cere gates și groups', () => {
    const t = clone(course('Engl')) as unknown as Record<string, unknown>;
    delete t.gates;
    expect(validate(t)).toBe(false);
  });
});
