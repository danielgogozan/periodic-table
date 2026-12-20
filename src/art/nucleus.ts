import type { Element } from '../data/elements';
import { chargeRadius, massNumber, shapeOf } from '../data/nuclei';
import { seeded } from '../lib/random';
import type { Pose } from './specimen';

export type Direction = [x: number, y: number, z: number];

export function turned([x, y, z]: Direction, { yaw, pitch }: Pose): Direction {
  const side = x * Math.cos(yaw) + z * Math.sin(yaw);
  const deep = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [side, y * Math.cos(pitch) + deep * Math.sin(pitch), deep * Math.cos(pitch) - y * Math.sin(pitch)];
}

interface Particle {
  at: Direction;
  proton: boolean;
}

export const PROTON = '#ff5344';
export const NEUTRON = '#9565ff';
// Charge radii in fm: the proton from CODATA 2022, squared for the neutron and the
// relativistic Darwin–Foldy term from the Particle Data Group, https://pdg.lbl.gov
const PROTON_RMS = 0.84075;
const NEUTRON_SQUARE = -0.1155;
const DARWIN_FOLDY = 0.0332;

/** How far the centres of the protons and of the neutrons are from the middle, as rms radii in fm. */
export function spread(element: Element) {
  const a = massNumber(element), z = element.number, n = a - z;
  // The charge of a nucleus also includes the size of its protons and neutrons.
  const protons = Math.sqrt(
    chargeRadius(element) ** 2 - PROTON_RMS ** 2 - n / z * NEUTRON_SQUARE - DARWIN_FOLDY);
  // Spare neutrons form a thin skin. Fit to 26 nuclei from calcium to uranium, measured with antiprotons
  // at CERN, https://doi.org/10.1103/PhysRevLett.87.082501 (written out in https://arxiv.org/abs/0906.0932)
  // The newer 0.217 ± 0.058 fm for lead from the LHC agrees with it, https://arxiv.org/abs/2305.00015
  const skin = a < 40 ? 0 : 0.9 * (n - z) / a - 0.03;
  return { protons, neutrons: protons + skin };
}

// Beryllium, carbon and oxygen look like groups of two protons and two neutrons: a pair, a triangle and
// a tetrahedron. Distance between the groups in fm, then their corners for a distance of one.
const T = 1 / Math.sqrt(8);
const GROUPS: Record<string, [distance: number, ...corners: Direction[]]> = {
  Be: [3.6, [-0.5, 0, 0], [0.5, 0, 0]],
  C: [2.8, [0, -1 / Math.sqrt(3), 0], [-0.5, 1 / Math.sqrt(12), 0], [0.5, 1 / Math.sqrt(12), 0]],
  O: [3.2, [T, T, T], [T, -T, -T], [-T, T, -T], [-T, -T, T]],
};

/** One random sample can be rounder or wider than the nucleus it stands for.
 * Pick the one whose size and shape are closest to the average of them all. */
function typical(samples: Particle[][]): Particle[] {
  const moments = samples.map(particles => {
    const sums = [0, 0, 0, 0, 0];
    const centre = particles.reduce((sum, p) => sum + p.at[1], 0) / particles.length;
    for (const { at: [x, height, z], proton } of particles) {
      const y = height - centre, square = x * x + y * y + z * z;
      [proton ? square : 0, proton ? 0 : square, y * y, x * x - z * z, y ** 3]
        .forEach((value, i) => { sums[i] = sums[i]! + value; });
    }
    return sums;
  });
  const distance = moments.map(() => 0);
  for (let k = 0; k < 5; k++) {
    const mean = moments.reduce((sum, m) => sum + m[k]!, 0) / samples.length;
    const variance = moments.reduce((sum, m) => sum + (m[k]! - mean) ** 2, 0) / samples.length;
    moments.forEach((m, i) => { distance[i] = distance[i]! + (m[k]! - mean) ** 2 / (variance || 1); });
  }
  return samples[distance.indexOf(Math.min(...distance))]!;
}

/** One possible arrangement of the nucleon centres in femtometres. They do not
 * follow paths, so nothing here moves them. Distances and density profile:
 * GLISSANDO 2, https://arxiv.org/abs/1310.5475. Groups: GLISSANDO 3, https://arxiv.org/abs/1901.04484 */
export function nucleus(element: Element) {
  const a = massNumber(element), z = element.number;
  const random = seeded(z);
  if (a === 1) return { particles: [{ at: [0, 0, 0] as Direction, proton: true }], reach: 1.65 };

  const root = Math.cbrt(a);
  const radius = 1.1 * root - 0.656 / root;
  const blur = 0.459;
  const { long, flat, pear } = shapeOf(element);
  const edge = radius * (1 + 0.64 * long + 0.78 * flat + 0.75 * pear) + 6 * blur;
  const [distance = 0, ...corners] = GROUPS[element.symbol] ?? [];

  const around = ([x, y, z]: Direction, rms: number): Direction => {
    const away = () => rms * Math.sqrt(-2 / 3 * Math.log(1 - random.next())) * Math.cos(2 * Math.PI * random.next());
    return [x + away(), y + away(), z + away()];
  };
  /** Draws a place from the density of this nucleus. The long axis points up. */
  function place(index: number): Direction {
    if (corners.length) {
      // The ninth nucleon of beryllium belongs to neither group.
      if (index >= 4 * corners.length) return around([0, 0, 0], 1.9);
      const [x, y, z] = corners[index % corners.length]!;
      return around([x * distance, y * distance, z * distance], 1.1);
    }
    if (a <= 16) return around([0, 0, 0], radius);
    for (;;) {
      const r = edge * Math.cbrt(random.next());
      const up = random.between(-1, 1);
      const angle = random.next() * 2 * Math.PI;
      const side = Math.sqrt(1 - up * up);
      // Spherical harmonics Y20, Y22 and Y30.
      const surface = radius * (1 + long * 0.3154 * (3 * up * up - 1)
        + flat * 0.7725 * side * side * Math.cos(2 * angle) + pear * 0.3732 * (5 * up ** 3 - 3 * up));
      if (random.next() < 1 / (1 + Math.exp((r - surface) / blur))) {
        return [r * side * Math.cos(angle), -r * up, r * side * Math.sin(angle)];
      }
    }
  }

  function sample(): Particle[] {
    const particles: Particle[] = [];
    while (particles.length < a) {
      const [x, y, z] = place(particles.length);
      if (particles.some(({ at }) => (x - at[0]) ** 2 + (y - at[1]) ** 2 + (z - at[2]) ** 2 < 0.9 ** 2)) continue;
      particles.push({ at: [x, y, z], proton: false });
    }
    if (!corners.length) {
      // Randomly assign the species so exclusion doesn't bias protons towards the interior.
      for (let i = a - 1; i > 0; i--) {
        const j = Math.floor(random.next() * (i + 1));
        [particles[i], particles[j]] = [particles[j]!, particles[i]!];
      }
    }
    // Every group gets its two protons first.
    particles.forEach((p, i) => { p.proton = i < z; });
    return particles;
  }
  // Small nuclei differ most from one sample to the next, and are quick to draw.
  const particles = typical(Array.from({ length: Math.ceil(6000 / a) }, sample));

  // Give both species their measured spread around a common centre of mass.
  const { protons, neutrons } = spread(element);
  for (let pass = 0; pass < 12; pass++) {
    for (const proton of [true, false]) {
      const some = particles.filter(p => p.proton === proton);
      const rms = Math.sqrt(some.reduce((sum, p) => sum + Math.hypot(...p.at) ** 2, 0) / some.length);
      const scale = (proton ? protons : neutrons) / rms;
      for (const p of some) for (const k of [0, 1, 2] as const) p.at[k] *= scale;
    }
    for (const k of [0, 1, 2] as const) {
      const centre = particles.reduce((sum, p) => sum + p.at[k], 0) / a;
      for (const p of particles) p.at[k] -= centre;
    }
  }
  const reach = Math.max(...particles.map(p => Math.hypot(...p.at))) + 1.1;
  return { particles, reach };
}

/** A soft, translucent marker for a localized nucleon. Its colour identifies
 * the species. The edges overlap, with the most distant samples drawn first. */
function marker(proton: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const glow = ctx.createRadialGradient(108, 104, 0, 128, 128, 128);
  const stops = proton
    ? ['#fff2c6', '#ffb28e', PROTON, '#cd1829', '#750e25cf', '#ff244736', '#ff224400']
    : ['#fff3ff', '#d2bcff', NEUTRON, '#5427df', '#210878cf', '#6134ff36', '#865dff00'];
  [0, 0.11, 0.27, 0.42, 0.54, 0.67, 1].forEach((t, i) => glow.addColorStop(t, stops[i]!));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);
  // Give the soft boundaries some grain, anchored to the marker as it moves.
  const image = ctx.getImageData(0, 0, 256, 256);
  const random = seeded(32);
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = random.between(-1, 1) ** 3;
    for (let k = i; k < i + 3; k++) image.data[k] = image.data[k]! + grain * 60;
    image.data[i + 3] = image.data[i + 3]! * (1 + grain * 0.25);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function drawNucleus(ctx: CanvasRenderingContext2D, model: ReturnType<typeof nucleus>) {
  const proton = marker(true), neutron = marker(false);
  return (pose: Pose, pixelsPerFm: number, protons: number, neutrons: number) => {
    const seen = model.particles
      .filter(p => p.proton ? protons > 0 : neutrons > 0)
      .map(p => ({ at: turned(p.at, pose), proton: p.proton }));
    seen.sort((a, b) => a.at[2] - b.at[2]);
    ctx.save();
    ctx.scale(pixelsPerFm, pixelsPerFm);
    for (const { at: [x, y, z], proton: positive } of seen) {
      const depth = seen.length === 1 ? 1 : Math.min(1, 0.77 + 0.67 * z / model.reach);
      ctx.globalAlpha = depth * (positive ? protons : neutrons);
      ctx.drawImage(positive ? proton : neutron, x - 1.75, y - 1.75, 3.5, 3.5);
    }
    ctx.restore();
  };
}
