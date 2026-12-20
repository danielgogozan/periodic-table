import { expect, it } from 'vitest';
import { configuration } from '../data/electron-shells';
import { orbitals } from '../lib/orbitals';
import { occupiedOrbitals } from '../lib/angular';
import { cloud, drawSection } from './cloud';
import { turned } from './nucleus';

it('keeps orbital occupations including inter-shell exceptions', () => {
  const labels = (z: number) => configuration(z).map(s => s.label + '^' + s.electrons);
  expect(labels(24).slice(-2)).toEqual(['3d^5', '4s^1']);
  expect(labels(46).at(-1)).toBe('4d^10');
  expect(labels(50).slice(-3)).toEqual(['4d^10', '5s^2', '5p^2']);
  expect(labels(103).at(-1)).toBe('7p^1');
});

it('samples the radial probability of hydrogen 1s isotropically in three dimensions', () => {
  const { points, radiusPm } = cloud(orbitals(1));
  let sum = 0, inside = 0;
  const moments = [0, 0, 0];
  const count = points.length / 3;
  for (let i = 0; i < points.length; i += 3) {
    const r = Math.hypot(points[i]!, points[i + 1]!, points[i + 2]!) * radiusPm / 52.917721;
    if (r < 1) inside++;
    sum += r;
    for (let k = 0; k < 3; k++) moments[k] = moments[k]! + points[i + k]! ** 2;
  }
  expect(inside / count).toBeCloseTo(1 - 5 * Math.exp(-2), 3);
  expect(sum / count).toBeCloseTo(1.5, 3);
  for (const moment of moments) expect(moment / moments[0]!).toBeCloseTo(1, 1);
});

it('fills all available directions before pairing for every element', () => {
  for (let z = 1; z <= 118; z++) {
    for (const state of configuration(z)) {
      const counts = occupiedOrbitals(state).map(o => o.electrons);
      expect(counts.length).toBe(Math.min(2 * state.l + 1, state.electrons));
      expect(counts.reduce((sum, n) => sum + n, 0)).toBe(state.electrons);
    }
  }
});

it('combines normalized s, p, d and f orbitals into spherical complete sets', () => {
  for (let l = 0; l <= 3; l++) {
    const basis = occupiedOrbitals({ l, electrons: 2 * l + 1 });
    const sums = basis.map(() => 0);
    // Equal-area sampling of a sphere to check each orbital's normalization.
    const n = 2048;
    for (let i = 0; i < n; i++) {
      const z = 1 - (2 * i + 1) / n;
      const r = Math.sqrt(1 - z * z), a = Math.PI * (3 - Math.sqrt(5)) * i;
      const values = basis.map(o => o.density(r * Math.cos(a), r * Math.sin(a), z));
      expect(values.reduce((sum, v) => sum + v, 0)).toBeCloseTo(1, 10);
      values.forEach((v, j) => { sums[j] = sums[j]! + v; });
    }
    for (const sum of sums) expect(sum / n).toBeCloseTo(1 / basis.length, 4);
  }
});

it('fits each nitrogen subshell to the view and preserves its dimensions in pm', () => {
  const states = orbitals(7);
  const all = cloud(states);
  const inner = cloud(states, states[0]);
  const outer = cloud(states, states[1]);
  const p = cloud(states, states[2]);
  expect(all.layers.map(o => o.electrons)).toEqual([2, 2, 1, 1, 1]);
  expect(p.layers.map(o => o.electrons)).toEqual([1, 1, 1]);
  expect(inner.radiusPm).toBeLessThan(0.3 * outer.radiusPm);
  expect(outer.radiusPm).toBeLessThan(p.radiusPm);
  expect(p.radiusPm).toBe(all.radiusPm);
  for (const { points } of [inner, outer, p]) {
    let inside = 0;
    for (let i = 0; i < points.length; i += 3) {
      if (Math.hypot(points[i]!, points[i + 1]!, points[i + 2]!) < 1 / 1.08) inside++;
    }
    expect(inside / (points.length / 3)).toBeCloseTo(0.995, 2);
  }
});

it('weights paired orbitals twice and draws all three directions in the slice', () => {
  const states = orbitals(8);
  const p = cloud(states, states[2]);
  expect(p.layers.map(o => o.end - o.start)).toEqual([40000, 20000, 20000]);
  const width = 128;
  const data = new Uint8ClampedArray(width * width * 4);
  drawSection({
    canvas: { width },
    createImageData: () => ({ data }),
    putImageData: () => {},
  } as unknown as CanvasRenderingContext2D, p);
  const channels = new Set<number>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 15) continue;
    const [red, green, blue] = data.subarray(i, i + 3);
    if (red! > blue!) channels.add(2);
    else channels.add(green! > red! ? 0 : 1);
  }
  expect(channels.size).toBe(3);
});

it('turns the sample with the hand without changing distances', () => {
  expect(turned([0, 0, 100], { yaw: 0.3, pitch: 0 })[0]).toBeGreaterThan(10);
  expect(turned([0, 0, 100], { yaw: 0, pitch: 0.3 })[1]).toBeGreaterThan(10);
  expect(Math.hypot(...turned([3, -4, 12], { yaw: 1.6, pitch: -0.75 }))).toBeCloseTo(13);
});
