import { occupiedOrbitals } from '../lib/angular';
import { densityAt, type Orbital, RADII } from '../lib/orbitals';
import { seeded } from '../lib/random';
import type { Pose } from './specimen';

export const ELECTRON = '#68e0ff';
const BOHR_PM = 52.917721;
export const SAMPLES = 80000;

// Only a selected subshell uses colour to distinguish its overlapping orbitals.
const BLUE = [[48, 40, 255]] as const;
const COLOURS = [
  [0, 190, 255], [176, 60, 255], [255, 138, 30], [25, 235, 138],
  [255, 49, 112], [60, 85, 255], [236, 225, 42],
] as const;

// View along (1,1,1) so the central slice cuts across all three p orbitals.
const A = 1 / Math.sqrt(6), B = 1 / Math.sqrt(2), C = 1 / Math.sqrt(3);

/** Fit the visible subshells, allowing room for 99.5% of each distribution
 * plus a soft edge. The 2D and 3D views use the same frame. */
function frameRadius(states: Orbital[]): number {
  let last = 0;
  for (const { chance } of states) {
    let mass = 0;
    for (let i = 0; i < chance.length; i++) {
      mass += chance[i]!;
      if (mass >= 0.995) {
        last = Math.max(last, i);
        break;
      }
    }
  }
  return RADII[last]! * 1.08;
}

/** Stratify the radial samples separately for each occupied orbital. The
 * fraction of points assigned to it is its share of the electron count. */
export function cloud(states: Orbital[], selected?: Orbital) {
  const included = selected ? [selected] : states;
  const extent = frameRadius(included);
  const total = included.reduce((sum, state) => sum + state.electrons, 0);
  const points = new Float32Array(SAMPLES * 3);
  const random = seeded(913);
  const layers = [];
  let assigned = 0, start = 0;
  for (const state of included) {
    let mass = 0;
    const cdf = state.chance.map(value => mass += value);
    for (const { density, electrons } of occupiedOrbitals(state)) {
      assigned += electrons;
      const end = Math.round(SAMPLES * assigned / total);
      let bin = 1;
      for (let i = start; i < end; i++) {
        const p = (i - start + random.next()) * mass / (end - start);
        while (cdf[bin]! < p) bin++;
        const fraction = (p - cdf[bin - 1]!) / (cdf[bin]! - cdf[bin - 1]!);
        const r = (RADII[bin]! + (fraction - 0.5) * (RADII[bin]! - RADII[bin - 1]!)) / extent;
        let x, y, z;
        do {
          z = random.between(-1, 1);
          const angle = random.next() * 2 * Math.PI;
          const flat = Math.sqrt(1 - z * z);
          x = flat * Math.cos(angle);
          y = flat * Math.sin(angle);
        } while (random.next() > density(x, y, z));
        points[3 * i] = r * A * (2 * x - y - z);
        points[3 * i + 1] = r * B * (y - z);
        points[3 * i + 2] = r * C * (x + y + z);
      }
      layers.push({ state, electrons, density, start, end });
      start = end;
    }
  }
  const colours = selected && layers.length > 1 ? COLOURS.slice(0, layers.length) : BLUE;
  return { points, radiusPm: extent * BOHR_PM, extent, selected, total, layers, colours };
}

type Cloud = ReturnType<typeof cloud>;

/** Brightness tracks the sum of probabilities. Emphasize the dominant hue
 * where orbitals overlap so the different directions remain visible. */
function shade(image: ImageData, pixel: number, amounts: Float64Array, colours: Cloud['colours'], gain: number) {
  let sum = 0, weight = 0, red = 0, green = 0, blue = 0;
  for (let i = 0; i < colours.length; i++) {
    const value = amounts[i]!;
    const colour = colours[i]!;
    sum += value;
    const tint = value * value;
    weight += tint;
    red += tint * colour[0];
    green += tint * colour[1];
    blue += tint * colour[2];
  }
  const k = pixel * 4;
  if (!weight) {
    image.data[k + 3] = 0;
    return;
  }
  const t = Math.log1p(gain * sum);
  const mono = colours.length === 1;
  const light = mono ? Math.max(0, t - 4.1) * 40 : Math.min(115, Math.max(0, t - 3) * 20);
  image.data[k] = red / weight + light;
  image.data[k + 1] = green / weight + (mono ? t * 26 : light);
  image.data[k + 2] = blue / weight + light;
  image.data[k + 3] = 51 * t;
}

/** Evaluate the same orbitals in a plane through the centre. The inverse of
 * the rotation above maps the plane back into the orbital axes. */
export function drawSection(ctx: CanvasRenderingContext2D, field: Cloud) {
  const { extent, total, colours } = field;
  const side = ctx.canvas.width;
  const image = ctx.createImageData(side, side);
  const bins = 4 * side;
  const amounts = new Float64Array(colours.length);
  // Equally occupied sets sum to a sphere. In the single-colour view
  // combine those terms once per radius, instead of once per pixel.
  const spherical = new Set<Orbital>();
  const layers = field.layers.filter(({ state }) => {
    if (colours.length > 1 || state.electrons % (2 * state.l + 1)) return true;
    spherical.add(state);
    return false;
  });
  const base = [...spherical];
  const norm = extent ** 3 / total;
  const background = Float64Array.from({ length: bins }, (_, i) =>
    densityAt(base, i * extent / bins) * norm);
  const profiles = layers.map(({ state, electrons }) => {
    // densityAt includes the entire subshell's population and averages over
    // direction. Restore the angular normalization and individual occupancy.
    const weight = (2 * state.l + 1) * electrons / state.electrons;
    return Float64Array.from({ length: bins }, (_, i) =>
      densityAt([state], i * extent / bins) * weight * norm);
  });
  for (let j = 0; j < side; j++) {
    const y = (2 * j + 1) / side - 1;
    for (let i = 0; i < side; i++) {
      const x = (2 * i + 1) / side - 1;
      const r = Math.sqrt(x * x + y * y);
      if (r >= 1) continue;
      const u = A * x / (r || 1), v = B * y / (r || 1);
      const bin = Math.floor(r * bins);
      amounts[0] = background[bin]!;
      for (let k = 0; k < layers.length; k++) {
        const direction = layers[k]!.density(2 * u, v - u, -v - u);
        const value = direction * profiles[k]![bin]!;
        if (colours.length === 1) amounts[0] = amounts[0]! + value;
        else amounts[k] = value;
      }
      shade(image, j * side + i, amounts, colours, 40);
    }
  }
  ctx.putImageData(image, 0, 0);
}

const GRID = 160;
function smooth(field: Float32Array, scratch: Float32Array) {
  for (let row = 0; row < field.length; row += GRID) {
    for (let i = row + 1; i < row + GRID - 1; i++) scratch[i] = (field[i - 1]! + 2 * field[i]! + field[i + 1]!) / 4;
  }
  for (let i = GRID; i < field.length - GRID; i++) field[i] = (scratch[i - GRID]! + 2 * scratch[i]! + scratch[i + GRID]!) / 4;
}

/** Bilinear splats keep the projected points continuous during rotation. */
function deposit(field: Float32Array, side: number, x: number, y: number, amount: number) {
  const col = Math.floor(x), row = Math.floor(y);
  const i = row * side + col;
  const u = x - col, v = y - row;
  field[i] = field[i]! + amount * (1 - u) * (1 - v);
  field[i + 1] = field[i + 1]! + amount * u * (1 - v);
  field[i + side] = field[i + side]! + amount * (1 - u) * v;
  field[i + side + 1] = field[i + side + 1]! + amount * u * v;
}

/** Project the same 3D sample at two resolutions. A smoothed density field
 * shows the envelope, and individual samples retain fine structure and depth. */
export function drawCloud(ctx: CanvasRenderingContext2D) {
  const side = ctx.canvas.width;
  const layer = document.createElement('canvas');
  layer.width = layer.height = GRID;
  const soft = layer.getContext('2d')!;
  const image = soft.createImageData(GRID, GRID);
  const grids = COLOURS.map(() => new Float32Array(GRID * GRID));
  const scratch = new Float32Array(GRID * GRID);
  const amounts = new Float64Array(grids.length);
  const dots = new Float32Array(side * side);
  const fine = ctx.createImageData(side, side);
  for (let i = 0; i < fine.data.length; i += 4) {
    fine.data[i] = 192;
    fine.data[i + 1] = 250;
    fine.data[i + 2] = 255;
  }
  return (pose: Pose, { points, layers, colours }: Cloud, zoom: number, target = ctx) => {
    const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw);
    const cp = Math.cos(pose.pitch), sp = Math.sin(pose.pitch);
    dots.fill(0);
    for (let k = 0; k < colours.length; k++) grids[k]!.fill(0);
    for (let k = 0; k < layers.length; k++) {
      const { start, end } = layers[k]!;
      const density = grids[colours.length === 1 ? 0 : k]!;
      for (let i = 3 * start; i < 3 * end; i += 3) {
        const x = points[i]!, y = points[i + 1]!, z = points[i + 2]!;
        const deep = z * c - x * s;
        const u = zoom * (x * c + z * s), v = zoom * (y * cp + deep * sp);
        const fade = Math.min(1, (0.98 - u * u - v * v) * 3);
        if (fade <= 0) continue;
        const a = 0.5 + u / 2, b = 0.5 + v / 2;
        deposit(density, GRID, a * GRID - 0.5, b * GRID - 0.5, fade);
        const light = Math.max(0, 0.85 + 0.6 * (deep * cp - y * sp));
        deposit(dots, side, a * side - 0.5, b * side - 0.5, fade * light);
      }
    }
    for (let k = 0; k < colours.length; k++) {
      for (let i = 0; i < 12; i++) smooth(grids[k]!, scratch);
    }
    for (let i = 0; i < GRID * GRID; i++) {
      for (let k = 0; k < colours.length; k++) amounts[k] = grids[k]![i]!;
      shade(image, i, amounts, colours, 7 * zoom ** 2);
    }
    soft.putImageData(image, 0, 0);
    const maxAlpha = colours.length > 1 ? 80 : 176;
    const gain = side / 3;
    for (let i = 0; i < dots.length; i++) {
      fine.data[i * 4 + 3] = Math.min(maxAlpha, dots[i]! * gain);
    }
    target.putImageData(fine, 0, 0);
    target.save();
    target.globalCompositeOperation = 'destination-over';
    target.drawImage(layer, -side / 2, -side / 2, side, side);
    target.restore();
  };
}
