import { describe, expect, it } from 'vitest';
import config from '../config/schedule.json';
import { statusOn } from '../lib/schedule';
import { discoveries, DISCOVERIES } from './discoveries';
import { element } from './elements';

describe('the molecule lab', () => {
  it.each([
    ['2026-12-19', []],
    ['2026-12-28', ['CH4']],
    ['2027-01-04', ['CH4', 'NH3']],
    ['2027-01-11', ['CH4', 'NH3', 'H2O', 'CO2', 'C8H10N4O2']],
    ['2027-12-20', ['CH4', 'NH3', 'H2O', 'CO2', 'C8H10N4O2', 'SiO2', 'NaCl']],
    ['2029-03-26', ['CH4', 'NH3', 'H2O', 'CO2', 'C8H10N4O2', 'SiO2', 'NaCl', 'UO2']],
  ] as const)('uses only completed weeks on %s', (date, expected) => {
    const unlocked = discoveries(statusOn(date, config).studied, config).filter(d => d.unlocked);
    expect(unlocked.map(d => d.model.formula)).toEqual(expected);
  });

  it('moves unlocks with the class schedule, including breaks and pace changes', () => {
    const changed = { ...config, breaks: ['2026-12-21'], pace: [{ from: config.start, perWeek: 2 }] };
    expect(discoveries([], changed).slice(0, 3).map(d => d.date)).toEqual(['2026-12-21', '2027-01-04', '2027-01-04']);
    const lab = discoveries([], config);
    expect(lab).toHaveLength(8);
    for (const { model, date } of lab) {
      const completed = statusOn(date, config).studied;
      expect(discoveries(completed, config).find(d => d.model === model)!.unlocked).toBe(true);
    }
  });

  it('requires every distinct ingredient, regardless of study order', () => {
    for (const { model, ingredients } of discoveries([], config)) {
      const numbers = ingredients.map(e => e.number).reverse();
      const unlocked = (done: number[]) => discoveries(done, config).find(d => d.model === model)!.unlocked;
      expect(unlocked(numbers)).toBe(true);
      for (const missing of numbers) expect(unlocked(numbers.filter(n => n !== missing))).toBe(false);
    }
  });

  it('matches each molecular formula and the valence of every site', () => {
    const valences: Record<number, number> = { 1: 1, 6: 4, 7: 3, 8: 2 };
    for (const { sites, bonds, formula } of DISCOVERIES.filter(d => !d.crystal)) {
      const total = sites.map(() => 0);
      for (const [a,b,order = 1] of bonds) {
        total[a]! += order;
        total[b]! += order;
      }
      expect(total).toEqual(sites.map(([n]) => valences[n]));
      const symbols = sites.map(([n]) => element(n).symbol);
      const expected = [...formula.matchAll(/([A-Z][a-z]?)(\d*)/g)].flatMap(([, s, count]) => Array(Number(count || 1)).fill(s));
      expect(symbols.sort()).toEqual(expected.sort());
    }
  });

  it('shows alternating ions in the salt crystal', () => {
    const salt = DISCOVERIES.find(d => d.formula === 'NaCl')!;
    expect(salt.bonds).toEqual([]);
    expect(salt.sites).toHaveLength(27);
    for (const [n,x,y,z] of salt.sites) {
      for (const [m,u,v,w] of salt.sites) {
        if (Math.hypot(x-u,y-v,z-w) === 1) expect([m,n].sort()).toEqual([11,17]);
      }
    }
  });
});
