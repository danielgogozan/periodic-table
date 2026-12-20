import type { Subshell } from '../data/electron-shells';

type Density = (x: number, y: number, z: number) => number;

// Squared real spherical harmonics on the unit sphere, scaled by 4π/(2l+1).
// Each row sums to one in every direction (the addition theorem).
// https://dlmf.nist.gov/14.30.E9
const shapes: Density[][] = [
  [() => 1],
  [
    x => x * x,
    (_, y) => y * y,
    (_, __, z) => z * z,
  ],
  [
    (x, y) => 3 * (x * y) ** 2,
    (_, y, z) => 3 * (y * z) ** 2,
    (x, _, z) => 3 * (z * x) ** 2,
    (x, y) => 3 / 4 * (x * x - y * y) ** 2,
    (_, __, z) => (3 * z * z - 1) ** 2 / 4,
  ],
  [
    (x, y) => 5 / 8 * (x * (x * x - 3 * y * y)) ** 2,
    (x, y) => 5 / 8 * (y * (3 * x * x - y * y)) ** 2,
    (x, y, z) => 15 * (x * y * z) ** 2,
    (x, y, z) => 15 / 4 * (z * (x * x - y * y)) ** 2,
    (x, _, z) => 3 / 8 * (x * (5 * z * z - 1)) ** 2,
    (_, y, z) => 3 / 8 * (y * (5 * z * z - 1)) ** 2,
    (_, __, z) => (z * (5 * z * z - 3)) ** 2 / 4,
  ],
];

/** Hund's rule fills each direction once before pairing. The choice of axes
 * and the order within a degenerate subshell are illustrative. */
export function occupiedOrbitals({ l, electrons }: Pick<Subshell, 'l' | 'electrons'>) {
  const basis = shapes[l]!;
  return basis.slice(0, electrons).map((density, index) => ({
    density,
    electrons: index + basis.length < electrons ? 2 : 1,
  }));
}
