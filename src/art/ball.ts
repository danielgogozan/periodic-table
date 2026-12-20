import { LETTERS } from '../data/letters';
import type { Pose } from './specimen';

export const RADIUS = 57;
const TURN = 2 * Math.PI;

export type Direction = [x: number, y: number, z: number];

export function turned([x, y, z]: Direction, { yaw, pitch }: Pose): Direction {
  const side = x * Math.cos(yaw) + z * Math.sin(yaw);
  const deep = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [side, y * Math.cos(pitch) + deep * Math.sin(pitch), deep * Math.cos(pitch) - y * Math.sin(pitch)];
}

/** Puts a flat drawing on the front of the ball. Lengths stay the same, so nothing near the middle is stretched. */
export function wrap(x: number, y: number): Direction {
  const far = Math.hypot(x, y);
  if (!far) return [0, 0, 1];
  const part = Math.sin(far / RADIUS) / far;
  return [x * part, y * part, Math.cos(far / RADIUS)];
}

/** The symbol in the middle of the front, as outlines on the ball. */
export function printed(symbol: string): Direction[][] {
  const letters = [...symbol].map((letter) => LETTERS.get(letter)!);
  const size = (symbol.length === 1 ? 65 : 56) / 1000;
  let left = -letters.reduce((sum, { width }) => sum + width, 0) / 2;
  return letters.flatMap(({ width, outlines }) => {
    const start = left;
    left += width;
    return outlines.map((outline) => outline.flatMap(([x, y], i) => {
      // A long straight edge bends too, so it needs points in between.
      const [nextX, nextY] = outline[(i + 1) % outline.length]!;
      const parts = Math.ceil(Math.hypot(nextX - x, nextY - y) / 130);
      return Array.from({ length: parts }, (_, k) =>
        wrap((start + x + ((nextX - x) * k) / parts) * size, (y + ((nextY - y) * k) / parts) * size + 20));
    }));
  });
}

const ring = (degrees: number): Direction[] => {
  const far = (degrees * Math.PI) / 180;
  return Array.from({ length: 49 }, (_, i) => {
    const angle = (i * TURN) / 48;
    return [Math.sin(far) * Math.cos(angle), Math.sin(far) * Math.sin(angle), Math.cos(far)];
  });
};

/** Thin rings on the ball: the first one frames the symbol, the others are further back. Without them nobody can see that the ball turns. */
export const RINGS = [53, 90, 127, 164].map(ring);

/** The outlines as a filled SVG path. What goes around the back ends at the edge of the ball. */
export function fillPath(outlines: Direction[][], pose: Pose): string {
  let path = '';
  for (const outline of outlines) {
    let seen = false;
    const points = outline.map((point) => {
      const [x, y, z] = turned(point, pose);
      if (z > 0) seen = true;
      const part = RADIUS / (z > 0 ? 1 : Math.hypot(x, y) || 1);
      return `${(x * part).toFixed(1)} ${(y * part).toFixed(1)}`;
    });
    if (seen) path += `M${points.join('L')}Z`;
  }
  return path;
}

/** Lines on the ball as an SVG path, without the parts at the back. */
export function linePath(lines: Direction[][], pose: Pose): string {
  let path = '';
  for (const line of lines) {
    let drawing = false;
    for (const point of line) {
      const [x, y, z] = turned(point, pose);
      if (z > 0.02) path += `${drawing ? 'L' : 'M'}${(x * RADIUS).toFixed(1)} ${(y * RADIUS).toFixed(1)}`;
      drawing = z > 0.02;
    }
  }
  return path;
}
