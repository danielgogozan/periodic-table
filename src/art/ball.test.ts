import { describe, expect, it } from 'vitest';
import { ELEMENTS } from '../data/elements';
import { fillPath, linePath, printed, RADIUS, RINGS } from './ball';

const front = { yaw: 0, pitch: 0 };
const numbers = (path: string) => path.match(/-?\d+(\.\d+)?/g)!.map(Number);
const across = (path: string) => numbers(path).filter((_, i) => i % 2 === 0);
const down = (path: string) => numbers(path).filter((_, i) => i % 2 === 1);
const middle = (values: number[]) => (Math.min(...values) + Math.max(...values)) / 2;

describe('the symbol on the ball', () => {
  it('has every symbol, in the middle of the front', () => {
    for (const { symbol } of ELEMENTS) {
      const outlines = printed(symbol);
      for (const point of outlines.flat()) {
        expect(Math.hypot(...point)).toBeCloseTo(1, 6);
        expect(point[2], symbol).toBeGreaterThan(0.6);
      }
      const path = fillPath(outlines, front);
      expect(Math.abs(middle(across(path))), symbol).toBeLessThan(4);
      expect(Math.abs(middle(down(path))), symbol).toBeLessThan(8);
    }
  });

  it('moves the way it is dragged and is gone at the back', () => {
    const symbol = printed('Sn');
    expect(middle(across(fillPath(symbol, { yaw: 0.4, pitch: 0 })))).toBeGreaterThan(10);
    expect(middle(down(fillPath(symbol, { yaw: 0, pitch: 0.4 })))).toBeGreaterThan(10);
    expect(fillPath(symbol, { yaw: Math.PI, pitch: 0 })).toBe('');
  });
});

it('shows a ring from every side, and nothing sticks out of the ball', () => {
  expect(linePath(RINGS, front).match(/M/g)).toHaveLength(1);
  for (let yaw = 0; yaw < 6.3; yaw += 0.3) {
    for (const pitch of [-1.45, 0, 0.7, 1.45]) {
      const n = numbers(linePath(RINGS, { yaw, pitch }));
      expect(n.length).toBeGreaterThan(40);
      for (let i = 0; i < n.length; i += 2) expect(Math.hypot(n[i]!, n[i + 1]!)).toBeLessThan(RADIUS + 0.2);
    }
  }
});
