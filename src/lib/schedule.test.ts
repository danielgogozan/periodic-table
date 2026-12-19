import { describe, expect, it } from 'vitest';
import config from '../config/schedule.json';
import { localIso, planWeeks, statusOn, type ScheduleConfig } from './schedule';

const base: ScheduleConfig = {
  start: '2026-12-21',
  pace: [{ from: '2026-12-21', perWeek: 1 }],
  breaks: [],
};

describe('one element per week', () => {
  it.each([
    ['2026-12-21', 1],
    ['2026-12-27', 1],
    ['2026-12-28', 2],
    ['2027-02-22', 10],
    ['2029-03-19', 118],
    ['2029-03-25', 118],
  ])('%s is element %i', (date, number) => {
    const status = statusOn(date, base);
    expect(status.phase).toBe('studying');
    expect(status.current).toEqual([number]);
    expect(status.studied).toHaveLength(number - 1);
  });

  it('counts down to the next Monday', () => {
    expect(statusOn('2026-12-21', base).daysLeft).toBe(7);
    expect(statusOn('2026-12-27', base).daysLeft).toBe(1);
  });

  it('changes element on every Monday, clock changes included', () => {
    // Europe changes its clocks on 28 March 2027 and 31 October 2027.
    expect(statusOn('2027-03-28', base).current).toEqual([14]);
    expect(statusOn('2027-03-29', base).current).toEqual([15]);
    expect(statusOn('2027-10-31', base).current).toEqual([45]);
    expect(statusOn('2027-11-01', base).current).toEqual([46]);
  });

  it('waits before the start and finishes after the end', () => {
    const before = statusOn('2026-12-18', base);
    expect(before).toMatchObject({ phase: 'before', studied: [], current: [], next: [1], daysLeft: 3 });
    const after = statusOn('2029-03-26', base);
    expect(after).toMatchObject({ phase: 'done', current: [], next: [], finish: '2029-03-25' });
    expect(after.studied).toHaveLength(118);
  });
});

describe('changing the plan', () => {
  it('moves to two per week without touching the past', () => {
    const faster = { ...base, pace: [...base.pace, { from: '2027-03-01', perWeek: 2 }] };
    expect(statusOn('2027-02-22', faster).current).toEqual([10]);
    expect(statusOn('2027-03-01', faster).current).toEqual([11, 12]);
    expect(statusOn('2028-03-06', faster).current).toEqual([117, 118]);
    expect(statusOn('2028-03-13', faster).phase).toBe('done');
  });

  it('shifts everything after a break by one week', () => {
    const paused = { ...base, breaks: ['2026-12-30'] };
    expect(statusOn('2026-12-28', paused)).toMatchObject({ phase: 'break', studied: [1], current: [], next: [2] });
    expect(statusOn('2027-01-04', paused).current).toEqual([2]);
    expect(statusOn('2029-03-26', paused).current).toEqual([118]);
  });

  it('covers every element once when the last week is not full', () => {
    const weeks = planWeeks({ ...base, pace: [{ from: '2026-12-21', perWeek: 4 }] });
    expect(weeks.flatMap((w) => w.elements)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
    expect(weeks.at(-1)!.elements).toEqual([117, 118]);
  });

  it('explains mistakes in the config', () => {
    expect(() => statusOn('2027-02-30', base)).toThrow('not a valid date');
    expect(() => planWeeks({ ...base, pace: [{ from: '2026-12-21', perWeek: 0 }] })).toThrow('perWeek');
  });
});

it('uses the local calendar date', () => {
  expect(localIso(new Date(2027, 0, 4, 0, 5))).toBe('2027-01-04');
  expect(localIso(new Date(2027, 0, 3, 23, 55))).toBe('2027-01-03');
});

it('uses each element once in the configured shelf order', () => {
  const numbers = planWeeks(config).flatMap((w) => w.elements);
  expect([...numbers].sort((a, b) => a - b)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1));
  expect(numbers.slice(0, 7)).toEqual([1, 6, 7, 8, 15, 16, 34]);
  expect(numbers.slice(7, 14)).toEqual([2, 10, 18, 36, 54, 86, 118]);
  expect(numbers.slice(14, 26)).toEqual([3, 11, 19, 37, 55, 87, 4, 12, 20, 38, 56, 88]);
  expect(statusOn('2026-12-19', config)).toMatchObject({ current: [1], next: [6] });
  expect(statusOn('2026-12-21', config)).toMatchObject({ studied: [1], current: [6], next: [7] });
});
