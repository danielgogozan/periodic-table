import { expect, it } from 'vitest';
import { fakeSheet } from './fake-sheet.ts';

const NOON = Date.UTC(2026, 11, 19, 12, 0, 5);
const ANA = { name: 'Ana', look: 'wizard', skin: 'tan', hair: 'pink', shirt: 'blue' };

function open(rows: string[][] = []) {
  const { get, post } = fakeSheet(rows, () => NOON);
  return {
    rows,
    team: () => (JSON.parse(get()) as { team: unknown[] }).team,
    // Two hours ahead of UTC, like Romania in winter.
    join: (sent: object) => JSON.parse(post(JSON.stringify({ code: '1400', offset: -120, ...sent }))) as object,
  };
}

it('saves a person who types the time on their own clock', () => {
  const { join, team } = open();
  expect(team()).toEqual([]);
  expect(join(ANA)).toEqual({ saved: true });
  expect(join({ name: 'Dan', look: 'robot', code: '12:00', offset: 0 })).toEqual({ saved: true });
  expect(join({ name: 'Slow', look: 'cat', code: '1358' })).toEqual({ saved: true });
  expect(team()).toEqual([ANA, { name: 'Dan', look: 'robot' }, { name: 'Slow', look: 'cat' }]);
});

it('refuses a wrong code', () => {
  const { join, rows } = open();
  for (const code of ['1357', '1401', '1200', '', undefined, 1400]) expect(join({ ...ANA, code })).toEqual({ problem: 'That is not the password.' });
  expect(rows).toEqual([]);
});

it('refuses a taken name and broken entries', () => {
  const { join, rows } = open([[JSON.stringify(ANA)]]);
  expect(join({ ...ANA, name: ' ANA ' })).toEqual({ problem: 'ANA already has a desk.' });
  for (const bad of [{ name: '' }, { name: 'x'.repeat(17) }, { name: 'Bo' }, { name: 'Bo', look: '<b>' }, { name: 'Bo', look: 'cat', shirt: 5 }]) {
    expect(join(bad)).toHaveProperty('problem');
  }
  expect(rows).toHaveLength(1);
});

it('stores no formulas or extra fields, and skips rows that are not people', () => {
  const { join, rows, team } = open([[''], ['a note'], ['null'], ['7']]);
  join({ name: '=1+1', look: 'cat', extra: 'x' });
  expect(rows.at(-1)).toEqual(['{"name":"=1+1","look":"cat"}']);
  expect(team()).toEqual([{ name: '=1+1', look: 'cat' }]);
});
