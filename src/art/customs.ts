import { arms, type Brush, type Design, eyes, GHOST, hand, legs, line, mouth } from './character';

const flask = (x: number, y: number, turn: number, liquid: string) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-5-17h10v12l11 19q2 5-4 5h-24q-6 0-4-5l11-19Z" fill="#e8f6ff"/>` +
  `<path d="M-9 4h18l6 10q2 4-3 4h-24q-5 0-3-4Z" fill="${liquid}"/><rect x="-8" y="-20" width="16" height="5" rx="2" fill="#b9d3e2"/></g>`;

const sparkle = (x: number, y: number, s: number, color: string) =>
  `<path class="twinkle" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${color}"/>`;

/** Characters with a design of their own. Anything left out falls back to mixed parts. */
export const CUSTOM: Record<string, (b: Brush) => Design> = {
  // Lightest and first: over-excited, with a giant foam finger.
  H: (b) => ({
    body: GHOST,
    eyes: eyes('odd', 0.6, b),
    mouth: mouth('grin', b),
    arms:
      line('M-44 8Q-64 14-66-8', b.ink) + hand(-66, -10, b.ink) + line('M44 6Q60 4 64-10', b.ink),
    front:
      `<g class="wave"><path d="M47-14Q42-50 50-60L58-62L60-108Q67-120 75-108L77-62Q97-62 95-38Q95-14 84-10Q60-6 47-14Z" fill="#ff4f5e"/>` +
      `<path d="M60-34H83M60-24H82" stroke="#b7213a" stroke-width="3" stroke-linecap="round"/><text x="68" y="-68" font-size="28" fill="${b.white}">1</text></g>` +
      line('M-3-56q-2-12-10-16M5-56q2-12 9-14', b.ink, 4) +
      line('M-62-46l-12-10M-70-30l-15-3M-52-62l-6-14', b.light, 4),
  }),
  // So light that a balloon carries it away, and with a very squeaky voice.
  He: (b) => ({
    body: GHOST,
    behind:
      line('M58-34Q50-62 58-84', b.white, 2.5) +
      `<path d="M58-84q-32-18-27-47q5-25 29-24q25 2 27 27q2 27-29 44Z" fill="#ff4f5e"/><path d="M52-80h12l-6-9Z" fill="#b7213a"/>` +
      line('M42-132q2-11 12-13', '#ffb3b8', 5),
    eyes: eyes('pair', -0.5, b),
    mouth: mouth('ooh', b),
    arms: line('M-44 8Q-62 22-70 8', b.ink) + hand(-71, 6, b.ink) + line('M44 6Q62 0 58-32', b.ink) + hand(58, -34, b.ink),
    front: `<path d="M-28-70q-34 2-34-19t33-21t34 19q0 16-18 20l2 14Z" fill="${b.white}"/><text x="-29" y="-83" font-size="19" fill="${b.ink}">squeak</text>`,
  }),
  // Plugged in and charging, with a battery level on its side.
  Li: (b) => ({
    behind:
      line('M-44 30Q-96 34-82 62T-100 92', '#f4f1ea', 5) +
      `<rect x="-112" y="86" width="24" height="16" rx="4" fill="#f4f1ea"/>${line('M-106 102v8M-95 102v8', '#b9b5c4', 4)}`,
    eyes: eyes('pair', 0.4, b),
    mouth: mouth('smile', b),
    arms: arms('cheer', b),
    legs: legs('stand', b),
    front:
      `<rect x="-17" y="-69" width="34" height="14" rx="4" fill="#f4f1ea"/>` +
      `<path class="twinkle" d="M3-112L-13-87H-2L-6-68L13-95H1L9-112Z" fill="#ffe13a"/>` +
      `<g fill="#7cf25a" stroke="${b.ink}" stroke-width="2.5"><rect x="29" y="34" width="12" height="12" rx="2"/><rect x="29" y="18" width="12" height="12" rx="2"/><rect x="29" y="2" width="12" height="12" rx="2"/></g>`,
    symbol: `<text class="chest" x="-8" y="42" font-size="50" fill="${b.ink}">Li</text>`,
  }),
  // Emeralds are a beryllium mineral, and it will not stop talking about its ring.
  Be: (b) => ({
    eyes:
      eyes('pair', 1, b) +
      line('M-30-52l-9-6M-27-57l-6-9M30-52l9-6M27-57l6-9', b.ink, 3.5),
    mouth: mouth('grin', b),
    arms: line('M-44 2Q-76 14-48 34', b.ink) + line('M44 8Q62 14 72-2', b.ink) + hand(74, -4, b.ink),
    legs: legs('knock', b),
    front:
      `<circle cx="76" cy="-15" r="11" fill="none" stroke="#ffd24a" stroke-width="5"/>` +
      `<path d="M62-50h28l9 12l-23 22l-23-22Z" fill="#19c37d"/><path d="M62-50l7 12h-16ZM90-50l-7 12h16ZM69-38h14l-7 22Z" fill="#7bf0bb"/>` +
      sparkle(102, -60, 12, b.white) + sparkle(50, -66, 8, b.white) +
      `<path d="M-30-60Q-32-82-14-74Q-8-94 6-78Q24-88 22-68Q34-66 28-56Q0-66-30-60Z" fill="#ffe9a8"/>`,
  }),
  // Borosilicate glass shrugs off heat, so hot flasks are just toys.
  B: (b) => ({
    eyes:
      eyes('pair', 0, b) +
      `<path d="M-40-58H40Q44-42 38-28Q20-22 0-32Q-20-22-38-28Q-44-42-40-58Z" fill="#9fe8ff" fill-opacity=".35" stroke="#ffe13a" stroke-width="5"/>`,
    mouth: mouth('tongue', b),
    arms: line('M-44 8Q-70 12-66-16', b.ink) + hand(-66, -18, b.ink) + line('M44 8Q70 12 66-16', b.ink) + hand(66, -18, b.ink),
    legs: legs('dance', b),
    front: flask(-64, -54, -18, '#49c5ff') + flask(2, -98, 12, '#8fe04b') + flask(66, -54, 24, '#ff9a2e'),
  }),
  // Pencil graphite on one side, diamond on the other. Same element.
  C: (b) => ({
    eyes: eyes('pair', -0.6, b),
    mouth: mouth('tooth', b),
    arms: line('M-44 8Q-62 16-66-4', b.ink) + hand(-67, -6, b.ink) + line('M44 2Q76 14 48 34', b.ink),
    legs: legs('stand', b),
    symbol:
      `<path d="M-46-44Q-49 0-46 48Q-46 54-42 54L2 55L-5 22L5-8L-3-49Z" fill="#4a4754"/>` +
      line('M-40-22L-12-40M-42 0L-8-22M-42 20L-4-6M-42 40L-8 18M-30 50L-4 34', '#837f90', 3.5) +
      `<path d="M-3-49L5-8L-5 22L2 55L42 54Q48 54 48 48Q45 4 48-42Q48-48 44-48Z" fill="#bdf3ff"/>` +
      `<path d="M5-8L46-24L26 18ZM-5 22L26 18L14 55Z" fill="#ffffff" fill-opacity=".75"/><path d="M26 18L47 10L46 50Z" fill="#7fd8f0"/>` +
      `<text class="chest" x="0" y="42" font-size="52" fill="${b.base}" stroke="#23310a" stroke-width="7" paint-order="stroke" stroke-linejoin="round">C</text>`,
    front:
      `<g transform="translate(-67 -20) rotate(-14)"><path d="M-6 22V-44L0-60L6-44V22Z" fill="#ffd24a"/><path d="M-6-44L0-60L6-44Z" fill="#f6dcb4"/><path d="M-2.4-53.500L0-60L2.400-53.500Z" fill="#1c1826"/><rect x="-6" y="16" width="12" height="9" rx="2" fill="#ff8a9a"/></g>` +
      sparkle(52, -54, 13, b.white) + sparkle(68, -34, 8, b.white),
  }),
};
