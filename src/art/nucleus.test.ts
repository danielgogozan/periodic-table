import { describe, expect, it } from 'vitest';
import { ELEMENTS, element } from '../data/elements';
import { chargeRadius, massNumber, neutronsOf } from '../data/nuclei';
import { nucleus, spread, turned } from './nucleus';

type Particles = ReturnType<typeof nucleus>['particles'];
const meanSquare = (particles: Particles) =>
  particles.reduce((sum, p) => sum + Math.hypot(...p.at) ** 2, 0) / particles.length;

describe('the nucleus', () => {
  it('uses the selected isotope, including when rounding atomic weight would give another one', () => {
    for (const [z, mass, neutrons] of [[1, 1, 0], [2, 4, 2], [6, 12, 6], [29, 63, 34], [50, 120, 70], [118, 294, 176]] as const) {
      const e = element(z);
      expect(massNumber(e)).toBe(mass);
      expect(neutronsOf(e)).toBe(neutrons);
    }
    expect(chargeRadius(element(50))).toBe(4.6519);
  });

  it('keeps the right populations, centred and inside the frame at any angle', () => {
    for (const e of ELEMENTS) {
      const { particles, reach } = nucleus(e);
      expect(particles.filter(p => p.proton)).toHaveLength(e.number);
      expect(particles.filter(p => !p.proton)).toHaveLength(neutronsOf(e));
      for (const k of [0, 1, 2] as const) {
        expect(particles.reduce((sum, p) => sum + p.at[k], 0)).toBeCloseTo(0, 8);
      }
      expect(Math.max(...particles.map(p => Math.hypot(...p.at)))).toBeLessThan(reach);
      if (e.number === 1) continue;
      // Protons and neutrons have their own spread, and no two nucleons sit inside each other.
      const { protons, neutrons } = spread(e);
      expect(Math.sqrt(meanSquare(particles.filter(p => p.proton)))).toBeCloseTo(protons, 5);
      expect(Math.sqrt(meanSquare(particles.filter(p => !p.proton)))).toBeCloseTo(neutrons, 5);
      let nearest = Infinity;
      particles.forEach(({ at: [x, y, z] }, i) => {
        for (const { at: [u, v, w] } of particles.slice(i + 1)) nearest = Math.min(nearest, Math.hypot(x - u, y - v, z - w));
      });
      expect(nearest, e.name).toBeGreaterThan(0.7);
    }
  });

  it('shows both species from every side of tin-120', () => {
    const { particles, reach } = nucleus(element(50));
    for (let yaw = 0; yaw < 6.3; yaw += 0.5) {
      const near = particles.filter(({ at }) => turned(at, { yaw, pitch: 0.2 })[2] > reach * 0.35);
      expect(near.filter(({ proton }) => proton).length).toBeGreaterThan(3);
      expect(near.filter(({ proton }) => !proton).length).toBeGreaterThan(3);
    }
  });

  it('gives lead a neutron skin that the measurement at the LHC allows', () => {
    const { protons, neutrons } = spread(element(82));
    expect(Math.abs(neutrons - protons - 0.217)).toBeLessThan(0.058);
  });

  it('draws uranium long, radium like a pear and lead round', () => {
    const along = (n: number, power: number) => {
      const { particles } = nucleus(element(n));
      return particles.reduce((sum, p) => sum + (-p.at[1]) ** power, 0) / particles.length;
    };
    const stretch = (n: number) => along(n, 2) / (meanSquare(nucleus(element(n)).particles) / 3);
    expect(stretch(92)).toBeGreaterThan(1.2);
    expect(stretch(82)).toBeGreaterThan(0.85);
    expect(stretch(82)).toBeLessThan(1.15);
    expect(along(88, 3)).toBeGreaterThan(4);
    expect(Math.abs(along(92, 3))).toBeLessThan(2);
  });

  it('builds carbon from three groups with two protons and two neutrons each', () => {
    const { particles } = nucleus(element(6));
    for (const group of [0, 1, 2]) {
      const members = particles.filter((_, i) => i % 3 === group);
      expect(members.filter(p => p.proton)).toHaveLength(2);
      expect(members).toHaveLength(4);
    }
  });
});
