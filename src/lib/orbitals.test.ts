import { expect, it } from 'vitest';
import { densityAt, orbitals, RADII } from './orbitals';

/** Mean distance from the nucleus in Bohr radii. */
const meanRadius = (chance: Float64Array) => chance.reduce((sum, p, i) => sum + p * RADII[i]!, 0);

it('matches the 1s probability and mean radius of hydrogen', () => {
  const [h] = orbitals(1);
  expect(h!.chance.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
  expect(meanRadius(h!.chance)).toBeCloseTo(1.5, 8);
});

it('gives the 1s density per unit volume in a central section', () => {
  const states = orbitals(1);
  for (const r of [0, 0.1, 0.5, 1, 2, 4]) {
    expect(densityAt(states, r)).toBeCloseTo(Math.exp(-2 * r) / Math.PI, 4);
  }
});

// Energies in Hartree of all 29 levels of uranium from the Dirac–Kohn–Sham benchmark of 2024,
// https://arxiv.org/abs/2307.05856, appendix B.6. First j = l - ½, then j = l + ½.
const URANIUM: Record<string, number[]> = {
  '1s': [-4223.419020], '2s': [-789.489782], '2p': [-761.374476, -622.848095],
  '3s': [-199.429806], '3p': [-186.663713, -154.701027], '3d': [-134.541180, -128.016657],
  '4s': [-50.788948], '4p': [-45.037171, -36.688610], '4d': [-27.529306, -25.985429], '4f': [-13.889514, -13.485470],
  '5s': [-11.295587], '5p': [-9.057964, -7.069296], '5d': [-3.797416, -3.501217], '5f': [-0.146788, -0.116047],
  '6s': [-1.748040], '6p': [-1.101119, -0.775784], '6d': [-0.103041, -0.084802], '7s': [-0.160947],
};

it('reproduces the relativistic benchmark for every level of uranium', () => {
  const states = orbitals(92);
  expect(states.map(s => s.label).sort()).toEqual(Object.keys(URANIUM).sort());
  for (const { label, levels } of states) {
    expect(levels).toHaveLength(URANIUM[label]!.length);
    levels.forEach(({ energy }, i) => {
      const error = Math.abs(energy - URANIUM[label]![i]!);
      // A grid that is fine enough to draw gets the loose 5f electrons right within 0.1 eV.
      expect(Math.min(error / 0.0037, error / -energy / 0.003), `${label} ${energy}`).toBeLessThan(1);
    });
  }
});

it('pulls the electrons of heavy atoms inwards, like relativity does', () => {
  const inner = (z: number) => meanRadius(orbitals(z)[0]!.chance) * z;
  // Without relativity this is 1.5 for one electron, whatever the nucleus.
  expect(inner(10)).toBeGreaterThan(1.5);
  expect(inner(79)).toBeLessThan(1.4);
  expect(inner(118)).toBeLessThan(1.2);
});

it('normalizes every occupied state and resolves its radial nodes', () => {
  for (let z = 1; z <= 118; z++) {
    const states = orbitals(z);
    expect(states.reduce((sum, s) => sum + s.electrons, 0)).toBe(z);
    for (const { chance, levels, label, n, l } of states) {
      expect(chance.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
      for (const { energy, large } of levels) {
        expect(energy, z + ' ' + label).toBeLessThan(-0.001);
        // Ignore roundoff in the tails.
        const signs = large.filter((value, i) => value * value * RADII[i]! > 1e-9);
        const nodes = signs.reduce((count, value, i) => count + (i && signs[i - 1]! * value < 0 ? 1 : 0), 0);
        expect(nodes, z + ' ' + label).toBe(n - l - 1);
      }
    }
  }
}, 30000);
