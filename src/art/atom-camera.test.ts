import { expect, it } from 'vitest';
import { atomCamera, nearestView, STOPS, VIEWS } from './atom-camera';

const FRAME = 1 / 60;

it.each(VIEWS)('moves continuously from %s to either other view', (from) => {
  for (const to of VIEWS) {
    if (to === from) continue;
    const camera = atomCamera();
    camera.focus(from, false);
    const start = camera.position;
    expect(start).toBe(STOPS[from]);
    camera.focus(to, true);
    camera.advance(0);
    expect(camera.position).toBe(start);
    let before = start;
    let frames = 0;
    while (camera.moving && frames++ < 120) {
      camera.advance(FRAME);
      // Always towards the goal, never past it, and never in a jump.
      expect((camera.position - before) * Math.sign(STOPS[to] - start)).toBeGreaterThanOrEqual(0);
      expect(Math.abs(camera.position - before)).toBeLessThan(0.13);
      before = camera.position;
    }
    expect(camera.position).toBe(STOPS[to]);
    expect(frames * FRAME).toBeLessThan(1.5);
  }
});

it('passes the whole atom on the way from the nucleus to the electrons', () => {
  const camera = atomCamera();
  camera.focus('nucleus', false);
  camera.focus('electrons', true);
  while (camera.moving) {
    const { nucleus, electrons } = camera.advance(FRAME);
    expect(Math.min(nucleus, electrons)).toBe(0);
  }
  expect(camera.advance(0)).toEqual({ nucleus: 0, electrons: 1 });
});

it('can change direction on the way without a jump or a sudden stop', () => {
  const camera = atomCamera();
  camera.focus('nucleus', true);
  for (let i = 0; i < 6; i++) camera.advance(FRAME);
  const before = camera.position;
  camera.advance(FRAME);
  const step = camera.position - before;
  const turning = camera.position;
  camera.focus('atom', true);
  camera.advance(0);
  expect(camera.position).toBe(turning);
  camera.advance(FRAME / 10);
  expect(camera.position - turning).toBeGreaterThan(0);
  expect(camera.position - turning).toBeLessThan(step);
  for (let i = 0; i < 120; i++) camera.advance(FRAME);
  expect(camera.position).toBe(0);
  expect(camera.moving).toBe(false);
});

it('stays right behind a finger, and stops where the finger stops', () => {
  const camera = atomCamera();
  for (let place = 0; place <= 0.6; place += 0.02) {
    camera.follow(place, true);
    camera.advance(FRAME);
    expect(Math.abs(camera.position - place)).toBeLessThan(0.1);
  }
  camera.follow(0.6, true);
  for (let i = 0; i < 60; i++) camera.advance(FRAME);
  expect(camera.position).toBe(0.6);
  expect(camera.moving).toBe(false);
  camera.follow(7, true);
  for (let i = 0; i < 60; i++) expect(camera.advance(FRAME).nucleus).toBeLessThanOrEqual(1);
  expect(camera.position).toBe(1);
});

it('is not upset by a slow frame', () => {
  const camera = atomCamera();
  camera.follow(1, true);
  for (let i = 0; i < 10; i++) expect(Math.abs(camera.advance(0.1).nucleus)).toBeLessThanOrEqual(1);
  expect(camera.position).toBe(1);
});

it('arrives at once when motion is reduced, also in the middle of a move', () => {
  const camera = atomCamera();
  camera.focus('nucleus', true);
  camera.advance(0.1);
  camera.focus('nucleus', false);
  expect(camera.advance(0)).toEqual({ nucleus: 1, electrons: 0 });
  expect(camera.moving).toBe(false);
});

it('knows the nearest view for every place on the line', () => {
  expect([-1, -0.6, -0.4, 0, 0.4, 0.6, 1].map(nearestView)).toEqual(['electrons', 'electrons', 'atom', 'atom', 'atom', 'nucleus', 'nucleus']);
});
