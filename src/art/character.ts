import type { Element } from '../data/elements';
import { seeded } from '../lib/random';
import { CUSTOM } from './customs';
import { PAINT } from './palette';

/**
 * Everybody is drawn around (0, 0): the body spans about -46..46 by -50..54,
 * feet reach y = 92 and hats reach about y = -95.
 */
export interface Brush {
  base: string;
  ink: string;
  light: string;
  white: string;
}

export interface Design {
  body?: string;
  behind?: string;
  front?: string;
  eyes?: string;
  mouth?: string;
  arms?: string;
  legs?: string;
  symbol?: string;
}

export const BLOCK = 'M-43-47Q0-52 44-48Q49-47 48-42Q45 4 48 48Q48 54 42 54Q0 57-42 54Q-48 54-47 48Q-50 0-48-42Q-48-47-43-47Z';
export const GHOST = 'M-46 40Q-52-52 0-54Q52-52 46 40Q48 66 38 76Q30 84 24 70Q18 58 10 72Q2 88-8 72Q-15 58-22 72Q-32 88-40 72Q-47 60-46 40Z';

const line = (d: string, color: string, width = 8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

const hand = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${color}"/>`;

function eyeball(x: number, y: number, size: number, look: number, b: Brush) {
  return (
    `<g class="eye"><circle cx="${x}" cy="${y}" r="${size}" fill="${b.white}" stroke="${b.ink}" stroke-width="3"/>` +
    `<circle cx="${x + look * size * 0.35}" cy="${y + 2}" r="${size * 0.45}" fill="#15121f"/></g>`
  );
}

type EyeStyle = 'pair' | 'odd' | 'cyclops' | 'three' | 'glasses';

export function eyes(style: EyeStyle, look: number, b: Brush): string {
  const one = (x: number, y: number, s: number) => eyeball(x, y, s, look, b);
  switch (style) {
    case 'odd':
      return one(-17, -44, 18) + one(18, -38, 12);
    case 'cyclops':
      return one(0, -42, 22);
    case 'three':
      return one(-26, -38, 11) + one(0, -48, 13) + one(26, -38, 11);
    case 'glasses':
      return (
        one(-19, -36, 13) + one(19, -36, 13) +
        `<g fill="none" stroke="#1c1826" stroke-width="5"><circle cx="-19" cy="-36" r="17"/><circle cx="19" cy="-36" r="17"/></g>`
      );
    default:
      return one(-16, -42, 15) + one(16, -42, 15);
  }
}

type MouthStyle = 'smile' | 'grin' | 'tongue' | 'ooh' | 'wobble' | 'tooth';

export function mouth(style: MouthStyle, b: Brush): string {
  switch (style) {
    case 'grin':
      return `<path d="M-18-18Q0-13 18-18Q15 2 0 2Q-15 2-18-18Z" fill="${b.ink}"/><path d="M-16-17Q0-12 16-17L14-11Q0-7-14-11Z" fill="${b.white}"/>`;
    case 'tongue':
      return `${line('M-14-15Q0-5 14-15', b.ink, 4)}<path d="M1-10h11q1 13-5 13t-6-13Z" fill="#ff6f7d"/>`;
    case 'ooh':
      return `<ellipse cx="0" cy="-10" rx="7" ry="8" fill="${b.ink}"/>`;
    case 'wobble':
      return line('M-16-11q5-7 10 0t10 0t10-1', b.ink, 4);
    case 'tooth':
      return `${line('M-15-15Q0-4 15-15', b.ink, 4)}<path d="M-6-10h7v8h-7Z" fill="${b.white}"/>`;
    default:
      return line('M-14-15Q0-3 14-15', b.ink, 4.5);
  }
}

type ArmStyle = 'wave' | 'cheer' | 'hips' | 'shrug';

export function arms(style: ArmStyle, b: Brush): string {
  switch (style) {
    case 'wave':
      return line('M-44 8Q-66 22-58 44', b.ink) + hand(-58, 46, b.ink) + `<g class="wave">${line('M44 4Q70 0 66-34', b.ink)}${hand(66, -36, b.ink)}</g>`;
    case 'cheer':
      return line('M-44 4Q-72-6-64-42', b.ink) + hand(-64, -44, b.ink) + line('M44 4Q72-6 64-42', b.ink) + hand(64, -44, b.ink);
    case 'hips':
      return line('M-44 2Q-76 14-48 34', b.ink) + line('M44 2Q76 14 48 34', b.ink);
    default:
      return line('M-44 10Q-58 24-72 4', b.ink) + hand(-73, 2, b.ink) + line('M44 10Q58 24 72 4', b.ink) + hand(73, 2, b.ink);
  }
}

type LegStyle = 'stand' | 'dance' | 'knock' | 'sit';

export function legs(style: LegStyle, b: Brush): string {
  const shoe = (x: number, y: number, dir: number) =>
    `<ellipse cx="${x + 5 * dir}" cy="${y}" rx="12" ry="6.5" fill="${b.ink}"/>`;
  switch (style) {
    case 'dance':
      return line('M-20 52L-22 86', b.ink) + shoe(-22, 87, -1) + line('M20 52Q44 58 40 80', b.ink) + shoe(40, 80, 1);
    case 'knock':
      return line('M-20 52Q-6 70-20 86', b.ink) + shoe(-20, 87, -1) + line('M20 52Q6 70 20 86', b.ink) + shoe(20, 87, 1);
    case 'sit':
      return line('M-20 52Q-34 64-44 78', b.ink) + shoe(-45, 80, -1) + line('M20 52Q34 64 44 78', b.ink) + shoe(45, 80, 1);
    default:
      return line('M-20 52V86', b.ink) + shoe(-20, 87, -1) + line('M20 52V86', b.ink) + shoe(20, 87, 1);
  }
}

function hat(style: string, b: Brush, a: string): string {
  switch (style) {
    case 'party':
      return `<path d="M-15-56L3-96L19-55Q2-49-15-56Z" fill="${a}"/><circle cx="3" cy="-96" r="6" fill="${b.white}"/>${line('M-7-72l17 5M-11-62l26 4', b.white, 3)}`;
    case 'beanie':
      return `<path d="M-27-54Q-24-84 0-84T27-54Z" fill="${a}"/><rect x="-30" y="-60" width="60" height="10" rx="5" fill="${b.white}"/><circle cx="0" cy="-87" r="7" fill="${b.white}"/>`;
    case 'topper':
      return `<path d="M-18-57L-21-92H21L18-57Z" fill="#2d2740"/><path d="M-19-68h38v8h-38Z" fill="${a}"/><rect x="-32" y="-60" width="64" height="7" rx="3" fill="#2d2740"/>`;
    case 'propeller':
      return `<path d="M-22-56Q-18-78 0-78T22-56Z" fill="${a}"/>${line('M0-78V-88', b.white, 3)}<ellipse cx="-12" cy="-89" rx="13" ry="4" fill="#ff5a4f"/><ellipse cx="12" cy="-89" rx="13" ry="4" fill="#49c5ff"/>`;
    case 'antennae':
      return line('M-10-56Q-14-76-24-84M10-56Q14-76 24-84', b.ink, 4) + `<circle cx="-25" cy="-86" r="6" fill="${a}"/><circle cx="25" cy="-86" r="6" fill="${a}"/>`;
    case 'mohawk':
      return `<path d="M-22-56L-20-80L-11-66L-5-92L3-68L12-88L14-66L24-76L22-56Z" fill="${a}"/>`;
    case 'curls':
      return [-24, -12, 0, 12, 24].map((x, i) => `<circle cx="${x}" cy="${-62 - (i % 2) * 8}" r="10" fill="${a}"/>`).join('');
    case 'flower':
      return line('M4-56V-74', '#5aa832', 4) + [0, 72, 144, 216, 288].map((d) => `<ellipse cx="4" cy="-87" rx="5" ry="8" transform="rotate(${d} 4 -79)" fill="${a}"/>`).join('') + `<circle cx="4" cy="-79" r="5" fill="#ffd83a"/>`;
    case 'bow':
      return `<path d="M0-62L-24-76V-50ZM0-62L24-76V-50Z" fill="${a}"/><circle cx="0" cy="-62" r="6" fill="${b.white}"/>`;
    default:
      return line('M-6-56q-4-12-12-14M0-56q0-14 2-18M6-56q4-10 12-12', b.ink, 4);
  }
}

const HATS = ['party', 'beanie', 'topper', 'propeller', 'antennae', 'mohawk', 'curls', 'flower', 'bow', 'tuft'];
const ACCENTS = ['#ff5a4f', '#49c5ff', '#ffd83a', '#ff8ad1', '#8fe04b', '#ff9a2e', '#b28bff'];

/** Someone without a design of their own yet, put together from parts. */
function mixAndMatch(e: Element, b: Brush): Design {
  const rand = seeded(e.number);
  return {
    body: e.state === 'Gas' ? GHOST : BLOCK,
    eyes: eyes(rand.pick(['pair', 'pair', 'odd', 'cyclops', 'three', 'glasses']), rand.between(-1, 1), b),
    mouth: mouth(rand.pick(['smile', 'grin', 'tongue', 'ooh', 'wobble', 'tooth']), b),
    arms: arms(rand.pick(['wave', 'cheer', 'hips', 'shrug']), b),
    legs: legs(rand.pick(['stand', 'dance', 'knock', 'sit']), b),
    front: hat(rand.pick(HATS), b, rand.pick(ACCENTS)),
  };
}

export function character(e: Element): string {
  const paint = PAINT[e.family];
  const b: Brush = { base: paint.base, ink: paint.ink, light: paint.light, white: '#ffffff' };
  const design: Design = { ...mixAndMatch(e, b), ...CUSTOM[e.symbol]?.(b) };
  const body = design.body ?? BLOCK;
  const isGhost = body === GHOST;
  return (
    `<g class="figure${isGhost ? ' floaty' : ''}">` +
    (design.behind ?? '') +
    (isGhost ? '' : design.legs) +
    `<path d="${body}" fill="${b.base}"/>` +
    `<path d="M-38-30Q-41 4-38 36" fill="none" stroke="${b.light}" stroke-width="5" stroke-linecap="round"/>` +
    (design.symbol ?? `<text class="chest" x="0" y="42" font-size="50" fill="${b.ink}">${e.symbol}</text>`) +
    design.arms + design.mouth + design.eyes + (design.front ?? '') +
    `</g>`
  );
}

export { hand, line };
