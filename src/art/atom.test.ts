import { expect, it } from 'vitest';
import { orbit } from './atom';

const around = Array.from({ length: 25 }, (_, i) => (i * Math.PI) / 24);

it('keeps every orbit round and splits it behind and in front of the nucleus, however the atom is turned', () => {
  for (const yaw of [0, 0.7, 2, -3, 40]) {
    for (const pitch of [-1.45, 0, 0.6, 1.45]) {
      const ring = orbit(177, 1.34, -0.48);
      ring.turn({ yaw, pitch });
      for (const angle of around) {
        const { x, y, z, scale } = ring.at(ring.front() + angle);
        expect(z).toBeGreaterThan(-1e-6);
        expect(Math.hypot(x / scale, y / scale, z)).toBeCloseTo(177, 6);
        expect(Math.abs(y)).toBeLessThanOrEqual(ring.reach() * 1.01);
        expect(ring.at(ring.front() + Math.PI + angle).z).toBeLessThan(1e-6);
      }
    }
  }
});

it('follows the hand: what is in front moves the way it is dragged', () => {
  const ring = orbit(100, Math.PI / 2, 0);
  const front = Math.PI / 2;
  expect(ring.at(front)).toMatchObject({ z: 100 });
  ring.turn({ yaw: 0.3, pitch: 0 });
  expect(ring.at(front).x).toBeGreaterThan(10);
  ring.turn({ yaw: 0, pitch: 0.3 });
  expect(ring.at(front).y).toBeGreaterThan(10);
});
