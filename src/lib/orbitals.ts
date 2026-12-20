import { configuration, type Subshell } from '../data/electron-shells';

// Dirac–Kohn–Sham atom in Hartree atomic units: spherical, spin-averaged, local density approximation.
// Electrons near a heavy nucleus move at more than half the speed of light. Relativity pulls them inwards.
// Equations and reference values: Čertík et al. (2024), https://arxiv.org/abs/2307.05856
// A uniform grid in log(r) resolves the core and the valence tail simultaneously.
const STEP = 0.018;
const POINTS = 1000;
export const RADII = Float64Array.from({ length: POINTS }, (_, i) => Math.exp(i * STEP - 14));
/** Speed of light in atomic units, CODATA 2022. */
const C = 137.035999177;

/** Spin–orbit coupling splits every subshell except s into two levels. */
export interface Level {
  /** Dirac quantum number: l for j = l - ½ and -l - 1 for j = l + ½. */
  kappa: number;
  energy: number;
  /** Large component of the wavefunction. Its sign shows the radial nodes. */
  large: Float64Array;
  /** Probability per log-radius bin, from the large and small components. */
  chance: Float64Array;
}

export interface Orbital extends Subshell {
  levels: Level[];
  /** Probability per log-radius bin, averaged over both levels. It sums to one. */
  chance: Float64Array;
}

/** The part of a full subshell that belongs to one of its levels. */
const share = (l: number, kappa: number) => Math.abs(kappa) / (2 * l + 1);

// Exchange with the relativistic correction of MacDonald & Vosko, and the
// Vosko–Wilk–Nusair correlation potential, d(ρ εxc)/dρ. Both are in the reference above.
function exchangeCorrelation(density: number): number {
  if (density < 1e-20) return 0;
  const b = 3.72744, c = 12.9352, y0 = -0.10498;
  const q = Math.sqrt(4 * c - b * b);
  const k = b * y0 / (y0 * y0 + b * y0 + c);
  const y = Math.sqrt(Math.cbrt(3 / (4 * Math.PI * density)));
  const d = y * y + b * y + c;
  const angle = 2 / q * Math.atan(q / (2 * y + b));
  const correlation = Math.log(y * y / d) + b * angle
    - k * (Math.log((y - y0) ** 2 / d) + (b + 2 * y0) * angle);
  const derivative = 2 / y - 2 * (y + b) / d - k * (2 / (y - y0) - 2 * (y + b + y0) / d);
  // The highest momentum of the electrons here, in units of mc.
  const beta = Math.cbrt(3 * Math.PI ** 2 * density) / C;
  const relativity = beta < 1e-4 ? 1 : 1.5 * Math.asinh(beta) / (beta * Math.sqrt(1 + beta * beta)) - 0.5;
  return -Math.cbrt(3 * density / Math.PI) * relativity + 0.0310907 * (correlation - y * derivative / 6);
}

const HALF = Math.exp(STEP / 2);
const links = new Float64Array(POINTS);
const pivots = new Float64Array(POINTS);

/** Without its small component the Dirac equation reads
 * -(d/dr - κ/r) (1/2M) (d/dr + κ/r) P + V P = E P, with M = 1 + (E - V)/2c².
 * With the derivatives halfway between the grid points it is tridiagonal and has
 * no spurious states. Factorize it and count the states below an energy. */
function statesBelow(energy: number, kappa: number, potential: Float64Array, enough = Infinity): number {
  const outward = Math.exp(kappa * STEP), inward = 1 / outward;
  let link = 0, pivot = 0, below = 0;
  for (let i = 0; i < POINTS; i++) {
    const v = potential[i]!;
    const mass = 1 + (energy - (v + (potential[i + 1] ?? v)) / 2) / (2 * C * C);
    const next = 1 / (2 * mass * RADII[i]! * HALF * STEP);
    // At the centre P ~ r^-κ for negative κ and P = 0 otherwise.
    const inside = i ? link : kappa > 0 ? next : 0;
    pivot = 1 / (inside * outward + next * inward + RADII[i]! * STEP * (v - energy) - link * link * pivot);
    links[i] = link = next;
    pivots[i] = pivot;
    if (pivot < 0 && ++below >= enough) break;
  }
  return below;
}

/** Finds one level. `change` is how far the potential moved since the last time. */
function solve(level: Level, { n, l }: Subshell, potential: Float64Array, z: number, change: number) {
  const { kappa, large, chance } = level;
  // The state with n-l-1 radial nodes is the (n-l)th eigenvalue. The count never falls when the energy rises.
  const target = n - l;
  const reached = (energy: number) => statesBelow(energy, kappa, potential, target) >= target;
  let high = 0, low = -1.5 * (z / n) ** 2;
  if (level.energy) {
    let margin = Math.max(1e-4, -level.energy * Math.min(0.3, change));
    high = Math.min(0, level.energy + margin);
    low = level.energy - margin;
    for (; high < 0 && !reached(high); margin *= 3) [low, high] = [high, Math.min(0, high + 3 * margin)];
    for (; reached(low); margin *= 3) [low, high] = [low - 3 * margin, low];
  }
  // Do not look for more digits than the potential has.
  const precision = Math.min(1e-3, Math.max(1e-7, change * 1e-3));
  while (high - low > 1e-9 - precision * (high + low) / 2) {
    const middle = (low + high) / 2;
    if (reached(middle)) high = middle;
    else low = middle;
  }
  level.energy = (low + high) / 2;

  // Inverse iteration with the tridiagonal factors.
  statesBelow(level.energy, kappa, potential);
  large.fill(1);
  for (let pass = 0; pass < 2; pass++) {
    let v = 0, peak = 0;
    for (let i = 0; i < POINTS; i++) {
      v = (RADII[i]! * STEP * large[i]! + (i ? links[i - 1]! * v : 0)) * pivots[i]!;
      large[i] = v;
    }
    for (let i = POINTS - 2; i >= 0; i--) {
      v = large[i]! + pivots[i]! * links[i]! * v;
      large[i] = v;
      peak = Math.max(peak, Math.abs(v));
    }
    for (let i = 0; i < POINTS; i++) large[i] = large[i]! / peak;
  }

  // The small component lives halfway between the points. Share its probability between both neighbours.
  const tilt = Math.exp(kappa * STEP / 2);
  let carried = 0, norm = 0;
  for (let i = 0; i < POINTS; i++) {
    const slope = i + 1 < POINTS ? tilt * large[i + 1]! - large[i]! / tilt : 0;
    const small = links[i]! * slope / C;
    const half = small * small * RADII[i]! * HALF * STEP / 2;
    chance[i] = large[i]! ** 2 * RADII[i]! * STEP + carried + half;
    carried = half;
    norm += chance[i]!;
  }
  for (let i = 0; i < POINTS; i++) chance[i] = chance[i]! / norm;
}

export function orbitals(z: number): Orbital[] {
  const states: Orbital[] = configuration(z).map(s => ({
    ...s,
    levels: (s.l ? [s.l, -s.l - 1] : [-1]).map(kappa =>
      ({ kappa, energy: 0, large: new Float64Array(POINTS), chance: new Float64Array(POINTS) })),
    chance: new Float64Array(POINTS),
  }));
  if (z === 1) {
    // Exact 1s, with no electron self-interaction. Relativity changes it by less than 0.01%.
    const level = states[0]!.levels[0]!;
    level.energy = -0.5;
    level.large = RADII.map(r => 2 * r * Math.exp(-r));
    level.chance = level.large.map((p, i) => p * p * RADII[i]! * STEP);
    states[0]!.chance = level.chance;
    return states;
  }
  const potential = RADII.map(r => -(1 + (z - 1) * Math.exp(-Math.cbrt(z) * r)) / r);
  const charge = new Float64Array(POINTS);
  let change = Infinity;
  for (let iteration = 0; iteration < 50 && change > 0.0001; iteration++) {
    charge.fill(0);
    for (const state of states) {
      state.chance.fill(0);
      for (const level of state.levels) {
        solve(level, state, potential, z, change);
        const part = share(state.l, level.kappa);
        for (let i = 0; i < POINTS; i++) state.chance[i] = state.chance[i]! + part * level.chance[i]!;
      }
      for (let i = 0; i < POINTS; i++) charge[i] = charge[i]! + state.electrons * state.chance[i]!;
    }
    // A spherical shell contributes q/r outside it and q/R inside it.
    let outside = 0, inside = 0;
    change = 0;
    for (let i = 0; i < POINTS; i++) outside += charge[i]! / RADII[i]!;
    for (let i = 0; i < POINTS; i++) {
      const r = RADII[i]!;
      // Half of the charge in this step is closer to the nucleus, half is further out.
      const half = charge[i]! / 2;
      inside += half;
      outside -= half / r;
      const density = charge[i]! / (4 * Math.PI * r ** 3 * STEP);
      const delta = (inside - z) / r + outside + exchangeCorrelation(density) - potential[i]!;
      inside += half;
      outside -= half / r;
      potential[i] = potential[i]! + 0.4 * delta;
      change = Math.max(change, Math.abs(delta) * r);
    }
  }
  return states;
}

/** Spherically averaged density in electrons per cubic Bohr radius. */
export function densityAt(states: Orbital[], radius: number): number {
  const bin = Math.max(0, Math.log(radius / RADII[0]!) / STEP);
  const i = Math.floor(bin);
  if (i >= POINTS - 1) return 0;
  const near = (i + 1 - bin) / RADII[i]! ** 3, far = (bin - i) / RADII[i + 1]! ** 3;
  let density = 0;
  for (const { chance, electrons } of states) density += electrons * (near * chance[i]! + far * chance[i + 1]!);
  return density / (4 * Math.PI * STEP);
}
