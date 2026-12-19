import { SHELF_ORDER } from '../data/groups';

export interface ScheduleConfig {
  /** Day the first element starts, as YYYY-MM-DD. Moved back to its Monday if needed. */
  start: string;
  /** Follow the shelf order, with a separate run for each family on a shelf. */
  byShelf?: boolean;
  /** Elements per week, from a given date on. */
  pace: { from: string; perWeek: number }[];
  /** Any date inside a week to skip. */
  breaks: string[];
}

export interface Week {
  /** Monday of the week, as a day number. */
  monday: number;
  /** Atomic numbers studied this week. Empty during a break. */
  elements: number[];
}

export interface Status {
  phase: 'before' | 'studying' | 'break' | 'done';
  studied: number[];
  current: number[];
  next: number[];
  /** Days until the next change: the start, or the coming Monday. */
  daysLeft: number;
  /** Monday of the week we are in, as YYYY-MM-DD. */
  week: string;
  /** Last day of the last week, as YYYY-MM-DD. */
  finish: string;
}

// Dates are handled as whole day numbers, so clock changes cannot shift a week.
const DAY = 86_400_000;

export function toDay(iso: string): number {
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(`${iso}T00:00:00Z`) : NaN;
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== iso) {
    throw new Error(`"${iso}" is not a valid date. Use YYYY-MM-DD.`);
  }
  return ms / DAY;
}

export function toIso(day: number): string {
  return new Date(day * DAY).toISOString().slice(0, 10);
}

/** The viewer's own calendar date. */
export function localIso(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Day 0 (1 January 1970) was a Thursday. */
const mondayOf = (day: number) => day - ((((day + 3) % 7) + 7) % 7);

export function planWeeks(config: ScheduleConfig, total = 118): Week[] {
  const breaks = new Set(config.breaks.map((d) => mondayOf(toDay(d))));
  const pace = config.pace
    .map((p) => ({ from: mondayOf(toDay(p.from)), perWeek: p.perWeek }))
    .sort((a, b) => a.from - b.from);
  for (const { perWeek } of pace) {
    if (!Number.isInteger(perWeek) || perWeek < 1) {
      throw new Error(`perWeek must be a whole number of at least 1, not ${perWeek}`);
    }
  }

  const order = config.byShelf ? SHELF_ORDER.slice(0, total) : Array.from({ length: total }, (_, i) => i + 1);
  const weeks: Week[] = [];
  let next = 0;
  for (let monday = mondayOf(toDay(config.start)); next < order.length; monday += 7) {
    if (breaks.has(monday)) {
      weeks.push({ monday, elements: [] });
      continue;
    }
    const perWeek = pace.filter((p) => p.from <= monday).at(-1)?.perWeek ?? 1;
    const elements = order.slice(next, next + perWeek);
    weeks.push({ monday, elements });
    next += elements.length;
  }
  return weeks;
}

export function statusOn(iso: string, config: ScheduleConfig, total = 118): Status {
  const today = toDay(iso);
  const monday = mondayOf(today);
  const weeks = planWeeks(config, total);
  const first = weeks[0]!;
  const last = weeks.at(-1)!;
  const past = weeks.filter((w) => w.monday < monday);
  const thisWeek = weeks.find((w) => w.monday === monday);
  const upcoming = weeks.find((w) => w.monday > monday && w.elements.length > 0);

  let phase: Status['phase'] = 'studying';
  if (monday < first.monday) phase = 'before';
  else if (!thisWeek) phase = 'done';
  else if (thisWeek.elements.length === 0) phase = 'break';

  let daysLeft = monday + 7 - today;
  if (phase === 'before') daysLeft = first.monday - today;
  if (phase === 'done') daysLeft = 0;

  return {
    phase,
    studied: past.flatMap((w) => w.elements),
    current: thisWeek?.elements ?? [],
    next: upcoming?.elements ?? [],
    daysLeft,
    week: toIso(monday),
    finish: toIso(last.monday + 6),
  };
}
