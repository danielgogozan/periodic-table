import { expect, it } from 'vitest';
import { ELEMENTS } from './elements';
import { massNumber } from './nuclei';

const bySymbol = (s: string) => ELEMENTS.find((e) => e.symbol === s)!;

it('has 118 unique elements in order', () => {
  expect(ELEMENTS.map((e) => e.number)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
  expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
  expect(ELEMENTS.every((e) => e.name && e.mass && e.discovered)).toBe(true);
});

it('gives every element its own slot', () => {
  expect(new Set(ELEMENTS.map((e) => `${e.col},${e.row}`)).size).toBe(118);
});

it.each([
  ['H', 1, 1], ['He', 18, 1], ['Be', 2, 2], ['B', 13, 2], ['Al', 13, 3], ['Ar', 18, 3],
  ['Zn', 12, 4], ['Xe', 18, 5], ['Ba', 2, 6], ['Hf', 4, 6], ['Rn', 18, 6], ['Rf', 4, 7],
  ['Og', 18, 7], ['La', 4, 8], ['Lu', 18, 8], ['Ac', 4, 9], ['Lr', 18, 9],
])('%s sits in column %i, row %i', (symbol, col, row) => {
  expect(bySymbol(symbol)).toMatchObject({ col, row });
});

it('has the right number in each family', () => {
  const count: Record<string, number> = {};
  for (const e of ELEMENTS) count[e.family] = (count[e.family] ?? 0) + 1;
  expect(count).toEqual({
    alkali: 6, alkaline: 6, transition: 38, metal: 11, metalloid: 7,
    nonmetal: 7, halogen: 6, noble: 7, lanthanide: 15, actinide: 15,
  });
});

it('draws the same isotope that the puzzle shows in brackets', () => {
  for (const e of ELEMENTS.filter(({ mass }) => mass.startsWith('['))) expect(e.mass).toBe(`[${massNumber(e)}]`);
});
