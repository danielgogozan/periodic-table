import { expect, it } from 'vitest';
import { ELECTRON_SHELLS } from './electron-shells';
import { ELEMENTS } from './elements';

it('uses the neutral atom electron count for every element', () => {
  const counts = ELECTRON_SHELLS.map((shells) => shells.reduce((sum, count) => sum + count, 0));
  expect(counts).toEqual(ELEMENTS.map(({ number }) => number));
});

it('keeps shell populations for the first weeks and heavier configurations', () => {
  expect(ELECTRON_SHELLS[0]).toEqual([1]); // hydrogen
  expect(ELECTRON_SHELLS[1]).toEqual([2]); // helium
  expect(ELECTRON_SHELLS[9]).toEqual([2, 8]); // neon
  expect(ELECTRON_SHELLS[23]).toEqual([2, 8, 13, 1]); // chromium
  expect(ELECTRON_SHELLS[45]).toEqual([2, 8, 18, 18]); // palladium
  expect(ELECTRON_SHELLS[117]).toEqual([2, 8, 18, 32, 32, 18, 8]); // oganesson
});
