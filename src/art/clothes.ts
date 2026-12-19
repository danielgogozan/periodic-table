import type { ClassicLook } from '../data/team';
import { mix } from './palette';

export const line = (d: string, color: string, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
export const disc = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
export const pair = (art: string) => art + `<g transform="scale(-1 1)">${art}</g>`;

export const DARK = '#192431';
const CREAM = '#f3ecdc';
const GOLD = '#fdc51b';

export interface Clothes {
  /** Behind the neck. */
  body: string;
  /** In front of the neck, such as a collar, a hood or a scarf. */
  front: string;
  sleeve: string;
  cuff?: string;
  /** Stripes or stitches on a sleeve. */
  seams?: string;
  /** Short sleeves. */
  bare?: boolean;
}

interface Wearer {
  /** The colour that the person picked. */
  shirt: string;
  /** The colour of the neck and the hands. */
  skin: string;
  name: string;
}

const shade = (color: string) => mix(color, DARK, 0.26);
const deep = (color: string) => mix(color, DARK, 0.5);
const light = (color: string) => mix(color, '#ffffff', 0.24);

const SHOULDERS = 'M-42 78L-38 44Q-37 34-26 31L-11 24H11L26 31Q37 34 38 44L42 78Z';
/** The light comes from the left. */
const torso = (color: string) => fill(SHOULDERS, color) + fill('M11 24L26 31Q37 34 38 44L42 78H27Q32 46 11 24Z', shade(color));
/** The front of a jacket that is open in the middle. */
const panels = (color: string) =>
  fill('M-12 23L-26 31Q-37 34-38 44L-42 78H-13Q-8 50-12 23Z', color) + fill('M12 23L26 31Q37 34 38 44L42 78H13Q8 50 12 23Z', shade(color));
const lapels = (color: string) =>
  fill('M-11 22L-25 31L-20 41L-25 45L-2 76L0 64Q-9 44-11 22Z', color) + fill('M11 22L25 31L20 41L25 45L2 76L0 64Q9 44 11 22Z', shade(color));
const rollNeck = (color: string) => fill('M-11 17Q0 22 11 17L14 31Q0 40-14 31Z', color) + line('M-12 25Q0 31 12 25', shade(color), 1.8);
const tie = (color: string) => fill('M-4 33H4L3 39L7 60L0 68L-7 60L-3 39Z', color) + line('M-3.500 39H3.500', deep(color), 1.6);
const shirtCollar = (color: string) => pair(fill('M-10 21L-17 29L-9 41L0 33Z', color));
const flower = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cy="-3.600" rx="2.300" ry="3.200" fill="${CREAM}" transform="rotate(${turn})"/>`).join('')}${disc(0, 0, 1.9, GOLD)}</g>`;

const hoodie = ({ shirt }: Wearer): Clothes => ({
  body: torso(shirt) + fill('M-25 34Q-28 14-9 14H9Q28 14 25 34Q0 46-25 34Z', deep(shirt)),
  front:
    fill('M-27 33Q-28 17-13 16Q-15 31 0 40Q15 31 13 16Q28 17 27 33Q14 47 0 48Q-14 47-27 33Z', light(shirt)) +
    line('M-7 44V59M7 44V56', CREAM, 2.4) + disc(-7, 60, 2, CREAM) + disc(7, 57, 2, CREAM),
  sleeve: shirt,
  cuff: deep(shirt),
});

/** A thick jumper with a pattern around the shoulders. */
const knit = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(shirt) +
    line('M-35 46L-30 39L-25 46L-20 39L-15 46L-10 39L-5 46L0 39L5 46L10 39L15 46L20 39L25 46L30 39L35 46', CREAM, 2.6) +
    line('M-35 53h.1M-28 53h.1M-21 53h.1M-14 53h.1M-7 53h.1M0 53h.1M7 53h.1M14 53h.1M21 53h.1M28 53h.1M35 53h.1', GOLD, 4),
  front: line('M-12 25Q0 39 12 25', light(shirt), 8) + line('M-8 25L-9 31M-3 29V35M3 29V35M8 25L9 31', shade(shirt), 1.3),
  sleeve: shirt,
  cuff: light(shirt),
});

const turtleneck = ({ shirt }: Wearer): Clothes => ({
  body: torso(shirt),
  front: rollNeck(light(shirt)) + line('M-16 32Q-2 70 16 32', GOLD, 1.8) + fill('M0 48L5 54L0 61L-5 54Z', GOLD),
  sleeve: shirt,
});

const blazer = ({ shirt }: Wearer): Clothes => ({
  body: torso(shirt) + fill('M-14 24H14L1 72H-1Z', '#22212c') + lapels(light(shirt)) + fill('M19 50L22 45L25 48L28 44L30 50Z', CREAM),
  front: rollNeck('#383645'),
  sleeve: shirt,
});

const NAVY = '#333c62';
const tuxedo = ({ shirt }: Wearer): Clothes => ({
  body: torso(NAVY) + fill('M-14 24H14L1 72H-1Z', CREAM) + disc(0, 48, 1.7, DARK) + disc(0, 57, 1.7, DARK) + lapels('#56618f') + fill('M19 50L22 45L25 48L28 44L30 50Z', shirt),
  front: shirtCollar('#ffffff') + pair(fill('M0 36L-13 29V43Z', light(shirt))) + disc(0, 36, 3.4, shirt),
  sleeve: NAVY,
  cuff: CREAM,
});

/** A long day at work. */
const office = ({ shirt }: Wearer): Clothes => ({
  body: torso('#e4e6ee') + line('M15 50H27V58Q21 62 15 58Z', '#b4b8ca', 1.8),
  front: fill('M-10 21L-19 31L-8 42L-1 34Z', '#fff') + fill('M10 21L21 26L13 42L2 36Z', '#fff') + `<g transform="rotate(9 0 38) translate(1 5)">${tie(shirt)}</g>`,
  sleeve: '#e4e6ee',
});

/** A college jacket with the person's own letter. */
const varsity = ({ shirt, name }: Wearer): Clothes => ({
  body:
    torso(shirt) +
    fill('M-26 31Q-37 34-38 44L-42 78H-31Q-33 48-26 31Z', CREAM) + fill('M26 31Q37 34 38 44L42 78H31Q33 48 26 31Z', shade(CREAM)) +
    line('M2 40V78', deep(shirt), 1.8) + disc(6, 50, 1.9, CREAM) + disc(6, 61, 1.9, CREAM) +
    `<text class="chest" x="-15" y="61" font-size="23" fill="${CREAM}" stroke="${deep(shirt)}" stroke-width="3" paint-order="stroke">${name.match(/\p{L}/u)?.[0].toUpperCase() ?? ''}</text>`,
  front: line('M-12 24Q0 43 12 24', CREAM, 8) + line('M-12 24Q0 43 12 24', shirt, 2.6),
  sleeve: CREAM,
  cuff: shirt,
});

const bomber = ({ shirt }: Wearer): Clothes => ({
  body:
    fill(SHOULDERS, '#ebe7f5') + disc(0, 54, 6, '#4aa3d8') + fill('M-5 51Q-1 46 2 50Q4 55-1 55Q-5 56-5 51Z', '#8fd14b') + line('M-10 57Q0 61 10 50', GOLD, 2) +
    panels(shirt) + line('M-12 30Q-8 52-13 78M12 30Q8 52 13 78', '#cfd3e0', 2),
  front: line('M-11 29Q0 39 11 29', '#d2cbe4', 3) + pair(fill('M-11 18L-18 27L-13 43L-9 33Z', deep(shirt))),
  sleeve: shirt,
  cuff: deep(shirt),
});

const track = ({ shirt }: Wearer): Clothes => ({
  body: torso(shirt) + fill('M-39 48L0 62L39 48L40 57L0 72L-40 57Z', CREAM) + line('M0 40V78', deep(shirt), 2),
  front: fill('M-13 17L-16 32L0 42L16 32L13 17Q0 30-13 17Z', light(shirt)) + line('M-14.500 28Q0 39 14.500 28', CREAM, 2) + line('M0 39V48', CREAM, 2.6),
  sleeve: shirt,
  cuff: CREAM,
  seams: line('M-38 42Q-40 52-43 62M-33 41Q-34 51-37 61', CREAM, 2.2),
});

const QUILT = 'M-34 46Q-17 51 0 46Q17 51 34 46M-35 57Q-17 62 0 57Q17 62 35 57M-36 68Q-18 73 0 68Q18 73 36 68';
const OATS = '#d9d0be';
const vest = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(OATS) + fill('M-12 22L-25 30Q-32 50-33 78H33Q32 50 25 30L12 22Q0 32-12 22Z', shirt) + fill('M12 22L25 30Q32 50 33 78H20Q27 46 12 22Z', shade(shirt)) +
    line('M-30 46Q-15 50 0 46Q15 50 30 46M-32 57Q-16 61 0 57Q16 61 32 57M-32 68Q-16 72 0 68Q16 72 32 68', deep(shirt), 1.6) + line('M0 40V78', CREAM, 2),
  front: fill('M-14 17L-17 32L0 42L17 32L14 17Q0 31-14 17Z', light(shirt)) + line('M-15 27Q0 37 15 27', shade(shirt), 1.6),
  sleeve: OATS,
  cuff: mix(OATS, DARK, 0.2),
});

/** For someone who feels the cold in his bones. */
const puffer = ({ shirt }: Wearer): Clothes => ({
  body: torso(shirt) + line(QUILT, deep(shirt), 1.8) + line('M0 44V78', CREAM, 2.4),
  front:
    fill('M-17 15L-21 33Q0 49 21 33L17 15Q0 33-17 15Z', light(shirt)) + line('M-19 26Q0 42 19 26', shade(shirt), 1.8) + line('M0 33V46', CREAM, 2.4),
  sleeve: shirt,
  cuff: deep(shirt),
  seams: line('M-40 47L-27 51M-43 57L-30 60', deep(shirt), 1.8),
});

const holiday = ({ shirt, skin }: Wearer): Clothes => ({
  body:
    torso(shirt) + fill('M-12 24H12L0 52Z', skin) +
    line('M-33 60Q-26 52-18 54M-31 63Q-25 60-20 62M30 43Q24 40 19 44M33 66Q27 60 21 63', light(shirt), 2.8) +
    flower(-27, 46) + flower(-13, 63) + flower(24, 54) + flower(11, 66),
  front: fill('M-11 20L-25 30L-18 43L-1 53L-9 34Z', light(shirt)) + fill('M11 20L25 30L18 43L1 53L9 34Z', shirt),
  sleeve: shirt,
  bare: true,
  seams: flower(-35, 48),
});

const COAT = '#f2f4fa';
const labCoat = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(COAT) + fill('M-14 24H14L1 74H-1Z', shirt) + lapels('#ffffff') + line('M-20 41L-25 45L-3 75M20 41L25 45L3 75', '#b9bfd2', 1.5) +
    line('M15 59H29', '#b9bfd2', 2) + line('M19 58V51', '#3b74c9', 2.6) + line('M24 58V49', '#d93a4e', 2.6),
  front: shirtCollar(light(shirt)) + tie(deep(shirt)),
  sleeve: '#e6e9f2',
});

const SUIT = '#eef0f7';
const spaceSuit = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(SUIT) + line('M-36 44Q-30 38-23 36M36 44Q30 38 23 36', shirt, 5) +
    `<rect x="-17" y="44" width="34" height="20" rx="5" fill="#8f94ab"/><rect x="-13" y="48" width="13" height="8" rx="2" fill="#9fe8ff"/>` +
    disc(6, 52, 2.6, '#ff5967') + disc(12, 52, 2.6, GOLD) + line('M-12 60H12', '#5d6279', 2),
  front: fill('M-24 24Q0 36 24 24L26 32Q0 46-26 32Z', '#b9bdd0') + line('M-25 30Q0 42 25 30', '#8f94ab', 2),
  sleeve: SUIT,
  cuff: '#b9bdd0',
  seams: line('M-42 55L-30 57', shirt, 4),
});

const TRENCH = '#c19a63';
const trenchCoat = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(TRENCH) + fill('M-14 24H14L1 66H-1Z', CREAM) + lapels(light(TRENCH)) + pair(line('M-35 39L-26 34', deep(TRENCH), 3.4)) +
    pair(disc(-14, 66, 2.1, deep(TRENCH))) + line('M2 76V66', deep(TRENCH), 1.6),
  front: shirtCollar('#ffffff') + tie(shirt),
  sleeve: TRENCH,
  cuff: deep(TRENCH),
});

const LEATHER = '#2a2a38';
const leather = ({ shirt }: Wearer): Clothes => ({
  body:
    fill(SHOULDERS, shirt) + fill('M3 40L-6 55H0L-3 67L8 51H2L6 40Z', GOLD) + panels(LEATHER) +
    line('M-13 34Q-9 52-13 78M13 34Q9 52 13 78', '#c6cad8', 2) + pair(disc(-31, 38, 1.9, '#e5e7f0') + disc(-25, 34.5, 1.9, '#e5e7f0') + line('M-32 60L-21 56', '#c6cad8', 2)),
  front: line('M-10 29Q0 38 10 29', deep(shirt), 2.4) + pair(fill('M-11 19L-27 30L-20 40L-24 44L-12 55L-9 34Z', '#45455a')),
  sleeve: LEATHER,
  cuff: '#45455a',
  seams: line('M-42 53L-30 56', '#c6cad8', 1.6),
});

const star = (x: number, y: number, size: number) =>
  `<path d="M0-5L1.400-1.400L5 0L1.400 1.400L0 5L-1.400 1.400L-5 0L-1.400-1.400Z" fill="${GOLD}" transform="translate(${x} ${y}) scale(${size})"/>`;
const robe = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(shirt) + pair(fill('M-10 23L-30 25L-27 40L-14 34Z', deep(shirt)) + line('M-30 25L-27 40L-14 34', GOLD, 2) + line('M-14 34Q-18 56-12 78', GOLD, 2.6)) +
    star(-29, 52, 0.9) + star(-24, 66, 0.6) + star(28, 50, 0.7) + star(26, 63, 1),
  front: '',
  sleeve: shirt,
  cuff: GOLD,
  seams: star(-37, 52, 0.7),
});

const FUR = '#9a7350';
const furCape = ({ shirt }: Wearer): Clothes => ({
  body:
    torso(shirt) + line('M-18 44L14 78', '#5d3d27', 6) + line('M-18 44L14 78', GOLD, 1.2) +
    fill('M-43 54Q-43 31-12 23H12Q43 31 43 54L37 48L32 57L27 48L21 58L15 48L9 56L4 47L0 53L-4 47L-9 56L-15 48L-21 58L-27 48L-32 57L-37 48Z', FUR) +
    line('M-34 42L-32 47M-25 36L-24 42M-16 32L-15 38M33 42L31 47M24 36L23 42M16 32L15 38', mix(FUR, CREAM, 0.45), 2),
  front: disc(-13, 41, 5, GOLD) + disc(13, 41, 5, GOLD) + line('M-9 43Q0 48 9 43', GOLD, 2.4) + disc(-13, 41, 2, shirt) + disc(13, 41, 2, shirt),
  sleeve: shirt,
  cuff: '#5d3d27',
});

const SHEET = '#eef0fb';
const scarf = ({ shirt }: Wearer): Clothes => ({
  body: '',
  front:
    fill('M-41 82Q-44 36-34 23H34Q44 36 41 82Z', SHEET) + line('M-20 62Q-22 70-21 78M22 60Q25 70 23 78', '#cfd3e8', 2) +
    fill('M6 36L21 34L24 66L10 68Z', shade(shirt)) + line('M9 56L23 54M9.500 61L23.500 59', CREAM, 2.2) +
    fill('M-30 24Q0 37 30 24Q33 31 30 38Q0 53-30 38Q-33 31-30 24Z', shirt) + line('M-20 29L-21 41M-12 31L-12 45M12 31L12 45M20 29L21 41', CREAM, 2.6),
  sleeve: '#e0e3f2',
});

/** Everybody has an outfit of their own, with the colour they picked next to a second one. */
export const WARDROBE: Record<ClassicLook, (wearer: Wearer) => Clothes> = {
  scientist: labCoat, astronaut: spaceSuit, detective: trenchCoat, rockstar: leather, wizard: robe, viking: furCape,
  alien: bomber, robot: tuxedo, ghost: scarf, zombie: office, skeleton: puffer,
  bear: vest, cat: turtleneck, octopus: holiday, panda: hoodie, koala: knit, dog: varsity, raccoon: blazer, tiger: track,
  'short hair': hoodie, 'long hair': turtleneck, curls: knit, bun: blazer, beard: vest, shaved: bomber, headscarf: blazer, 'grey bob': knit,
  bunny: hoodie, badger: track, otter: holiday,
};
