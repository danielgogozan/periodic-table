import { expect, it } from 'vitest';
import { isCodeNow } from './code';

it('accepts the current time and the minute before, and nothing else', () => {
  const at = new Date(2026, 11, 19, 0, 16, 5);
  for (const good of ['0016', '00:16', ' 0016 ', '0015']) expect(isCodeNow(good, at), good).toBe(true);
  for (const bad of ['', '016', '16', '0017', '0014', '1216', '00160', 'time']) expect(isCodeNow(bad, at), bad).toBe(false);
});

it('works around midnight and uses 24 hours', () => {
  expect(isCodeNow('2359', new Date(2026, 11, 19, 0, 0, 2))).toBe(true);
  expect(isCodeNow('1905', new Date(2026, 11, 19, 19, 5))).toBe(true);
  expect(isCodeNow('0705', new Date(2026, 11, 19, 19, 5))).toBe(false);
});
