import { describe, expect, it } from 'vitest';
import { classThought } from './class-life';
import { clockHands } from './room';

describe('the lecture hall', () => {
  it('uses Cluj time across both daylight saving changes', () => {
    expect(clockHands(new Date('2026-12-19T11:50:00Z'))).toEqual({ label: 'Cluj · 13:50', hour: 55, minute: 300 });
    expect(clockHands(new Date('2026-06-19T21:15:00Z'))).toEqual({ label: 'Cluj · 00:15', hour: 7.5, minute: 90 });
  });

  it('rotates through the Romanian thoughts before repeating', () => {
    const next = classThought();
    const lines = Array.from({ length: 26 }, next);
    expect(new Set(lines).size).toBe(26);
    expect(lines).toContain('Pep Guardiola sau Reghecampf?');
    expect(next()).not.toBe(lines.at(-1));
  });
});
