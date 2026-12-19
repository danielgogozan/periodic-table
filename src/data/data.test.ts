import { expect, it } from 'vitest';
import { THING_ART } from '../art/thing-art';
import { THINGS } from '../art/things';
import team from '../config/team.json';
import { jigsawCuts } from '../lib/jigsaw';
import { ELEMENTS } from './elements';
import { GROUPS, membersOf } from './groups';
import { QUESTIONS } from './questions';
import { captionOf, sampleOf } from './samples';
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
  for (const { from, label } of things) {
    expect(from).not.toMatch(/\.$/); // the card adds the full stop
    expect(label.length).toBeLessThanOrEqual(18);
  }
});

it('has a drawing for every element', () => {
  expect(Object.keys(THING_ART).sort()).toEqual(Object.keys(THINGS).sort());
  for (const art of Object.values(THING_ART)) expect(art).not.toMatch(/undefined|NaN/);
});

it('has a question for every element, short enough for the blackboard', () => {
  expect(Object.keys(QUESTIONS)).toEqual(ELEMENTS.map((e) => e.symbol));
  const questions = Object.values(QUESTIONS);
  expect(new Set(questions.map((q) => q.ask)).size).toBe(118);
  for (const { ask, answer } of questions) {
    expect(ask).toMatch(/\?$/);
    expect(ask.length).toBeLessThanOrEqual(64);
    expect(answer).toMatch(/\.$/);
    expect(answer.length).toBeLessThanOrEqual(110);
  }
});

it('knows what a sample of every element looks like', () => {
  for (const { number } of ELEMENTS) {
    const { base, glow, rough } = sampleOf(number);
    for (const part of [...base, ...glow, rough]) expect(part).toBeGreaterThanOrEqual(0);
    for (const part of [...base, ...glow, rough]) expect(part).toBeLessThanOrEqual(1);
  }
  expect(sampleOf(79)).toMatchObject({ metal: true });
  expect(captionOf(27)).toBeNull();
  expect(captionOf(10)).toContain('cannot see this gas');
  expect(captionOf(118)).toContain('empty');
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
