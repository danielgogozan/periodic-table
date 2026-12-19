import { COLORS, type ExtraLook, isClassicLook, isLook, type Look, type Pupil } from '../data/team';
import { animals } from './animals';
import { cosmic } from './cosmic';
import { gadgets } from './gadgets';
import { snacks } from './snacks';
import { mix, NIGHT, PAINT } from './palette';

import * as classics from './classics';

const art = {
  ...animals, ...cosmic, ...gadgets, ...snacks,
  'teal bear': animals.bear, 'orange cat': animals.cat, 'purple octopus': animals.octopus,
  'space alien': cosmic.alien, 'space robot': cosmic.robot, 'space ghost': cosmic.ghost,
};
const defaults: Record<ExtraLook, string> = {
  'teal bear': COLORS.teal, 'orange cat': COLORS.orange, 'purple octopus': COLORS.purple, owl: COLORS.blue,
  frog: COLORS.green, penguin: '#6084d6', fox: COLORS.orange, crab: COLORS.red,
  'space alien': COLORS.green, 'space robot': COLORS.blue, 'space ghost': '#e5daff', planet: COLORS.pink,
  comet: COLORS.orange, ufo: COLORS.teal, star: COLORS.yellow, cyclops: COLORS.purple,
  watch: COLORS.teal, laptop: COLORS.purple, battery: COLORS.green, camera: COLORS.pink,
  rocket: COLORS.blue, magnet: COLORS.red, flask: COLORS.teal, mug: COLORS.orange,
  donut: COLORS.pink, toast: COLORS.orange, pizza: COLORS.yellow, popsicle: COLORS.blue,
  avocado: COLORS.green, cupcake: COLORS.purple, popcorn: COLORS.red, berry: COLORS.pink,
};

function lookOf(p: Pupil): Look {
  return isLook(p.look) ? p.look : 'bear';
}

export function colorOf(p: Pupil): string {
  const look = lookOf(p);
  if (isClassicLook(look)) return mix(classics.dress(p).shirt, '#ffffff', 0.45);
  return p.color && Object.hasOwn(COLORS, p.color) ? COLORS[p.color as keyof typeof COLORS] : defaults[look];
}

export function portrait(p: Pupil): string {
  const look = lookOf(p);
  if (isClassicLook(look)) return classics.portrait(p);
  const base = colorOf(p);
  const paint = Object.values(PAINT).find((p) => p.base === base) ??
    { base, ink: mix(base, NIGHT, 0.62), light: mix(base, '#ffffff', 0.48) };
  return `<svg viewBox="-80 -94 160 148" aria-hidden="true">${art[look]({ ...paint, white: '#ffffff' })}</svg>`;
}
