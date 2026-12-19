import { expect, it } from 'vitest';
import { THINGS } from '../art/things';
import team from '../config/team.json';
import { jigsawCuts } from '../lib/jigsaw';
import { ELEMENTS } from './elements';
import { GROUPS, membersOf } from './groups';
import { problemWith } from './team';

it('puts every element in exactly one group', () => {
  expect(GROUPS.flatMap(membersOf).map((e) => e.number).sort((a, b) => a - b)).toEqual(ELEMENTS.map((e) => e.number));
});

it('lists the groups in the order they get their first element', () => {
  const first = GROUPS.map((g) => membersOf(g)[0]!.number);
  expect(first).toEqual([...first].sort((a, b) => a - b));
});

it('has something everybody knows for every element, and no two the same', () => {
  expect(Object.keys(THINGS).sort()).toEqual(ELEMENTS.map((e) => e.symbol).sort());
  const things = Object.values(THINGS);
  expect(new Set(things.map((t) => t.from)).size).toBe(118);
  expect(new Set(things.map((t) => t.label)).size).toBe(118);
  for (const { from, label, art } of things) {
    expect(from).not.toMatch(/\.$/); // the card adds the full stop
    expect(label.length).toBeLessThanOrEqual(18);
    expect(art).not.toMatch(/undefined|NaN/);
  }
});

it('cuts the same puzzle every time, one line per shared side', () => {
  const cuts = jigsawCuts(1940, 1160, 18, 11);
  expect(cuts).toBe(jigsawCuts(1940, 1160, 18, 11));
  expect(cuts.match(/M/g)).toHaveLength(17 + 10);
  expect(cuts).not.toContain('NaN');
});

it('explains what is wrong with a person in the team file', () => {
  expect(problemWith({ name: 'Sam', look: 'wizard', hair: 'pink' })).toBeNull();
  expect(problemWith({ name: ' ', look: 'wizard' })).toContain('name');
  expect(problemWith({ name: 'Sam', look: 'dragon' })).toContain('dragon');
  expect(problemWith({ name: 'Sam', look: 'alien', shirt: 'constructor' })).toContain('shirt');
  expect(problemWith('Sam')).toBeTruthy();
  expect((team as unknown[]).map(problemWith).filter(Boolean)).toEqual([]);
});
