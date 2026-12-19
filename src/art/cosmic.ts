import { type Brush, eyes, hand, line, mouth } from './character';

const shape = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const sparkle = (x: number, y: number) => `<path transform="translate(${x} ${y})" d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z" fill="#ffe36c"/>`;

/** Shift the same eyes and mouths as the periodic table onto each silhouette. */
const face = (b: Brush, style: Parameters<typeof eyes>[0], look: number, expression: Parameters<typeof mouth>[0], y = 0) =>
  `<g transform="translate(0 ${y})">${eyes(style, look, b)}${mouth(expression, b)}</g>`;

export const cosmic = {
  alien: (b: Brush) =>
    line('M-16-48Q-20-72-38-79M16-48Q20-72 38-79', b.ink, 5) +
    dot(-38, -79, 8, '#ff72a1') + dot(38, -79, 8, '#ff72a1') +
    line('M-24 13Q-48 38-62 11M24 13Q48 38 62 11', b.ink) + hand(-63, 9, b.ink) + hand(63, 9, b.ink) +
    shape('M-34 47Q-18 25-37 6C-79-35-56-60 0-60S79-35 37 6Q18 25 34 47Z', b.base) +
    line('M-44-13Q-38-2-29 4', b.light, 5) +
    dot(0, 27, 6, b.light) + dot(-14, 33, 4, b.light) + dot(14, 33, 4, b.light) +
    face(b, 'three', -0.5, 'tongue', 8),

  robot: (b: Brush) =>
    line('M0-50V-77', b.ink, 6) + dot(0, -80, 9, '#ff534d') + dot(-3, -83, 3, '#ffc4be') +
    `<rect x="-65" y="-35" width="130" height="40" rx="8" fill="${b.ink}"/><rect x="-54" y="-60" width="108" height="107" rx="15" fill="${b.base}"/>` +
    line('M-42-42Q-42-50-34-50H8', b.light, 5) +
    `<rect x="-44" y="-42" width="88" height="39" rx="11" fill="#211933"/>` +
    face(b, 'pair', 0.8, 'wobble', 19) +
    `<rect x="-30" y="21" width="60" height="16" rx="5" fill="${b.ink}"/>` +
    dot(-18, 29, 4, '#aaff7a') + dot(-6, 29, 4, '#ffdb46') + line('M8 29H21', b.light, 4),

  ghost: (b: Brush) =>
    shape('M-49-18Q-49-60-8-64Q4-64 8-80Q29-72 24-59Q50-49 50-8Q50 22 63 36Q52 53 34 40Q22 31 12 41Q0 53-13 41Q-23 32-35 40Q-52 53-63 35Q-50 17-49-18Z', b.base) +
    line('M-39-21Q-38-45-19-50', b.light, 6) +
    shape('M-49-8Q-74-37-72-14Q-69 4-45 12ZM48-6Q75-36 72-13Q69 4 46 12Z', b.base) +
    face(b, 'odd', 0.8, 'ooh', 17) +
    line('M-30 4h7M23 4h7', '#ff96ae', 5),

  planet: (b: Brush) =>
    `<g transform="rotate(-16 0 -7)">` +
    line('M-70 2C-70-25 70-25 70 2', '#f99139', 11) +
    dot(0, -9, 54, b.base) +
    line('M-33-42Q-14-61 16-52M-29 28Q0 40 29 28', b.light, 6) +
    line('M-70 2C-70 27 70 27 70 2', '#ffd34d', 11) +
    line('M-66 6Q-56 16-20 17', '#fff1aa', 3) +
    '</g>' + face(b, 'pair', -0.8, 'grin', 10) + sparkle(55, -66) + sparkle(-64, -35),

  comet: (b: Brush) =>
    shape('M43-38Q9-79-42-89L-25-67Q-54-79-75-73Q-57-52-54-36L-74-46Q-65-5-26 24Z', '#ff6b34') +
    shape('M27-32Q6-60-20-68L-11-46L-52-61Q-41-22-20 0Z', '#ffd83a') +
    dot(11, -4, 49, b.base) + dot(43, 16, 7, b.ink) + dot(28, 27, 4, b.ink) +
    line('M-27-15Q-22-35-6-40', b.light, 5) +
    `<g transform="translate(9 0) rotate(13)">${face(b, 'odd', 1, 'grin', 25)}</g>` +
    line('M-53 10l-13-7M-33 34l-14-7', '#ffd83a', 5),

  ufo: (b: Brush) =>
    shape('M-23 12L-40 47H40L23 12Z', '#e9ff91') +
    line('M-10 21L-15 43M11 21L15 43', '#fffec5', 5) +
    `<ellipse cy="2" rx="67" ry="25" fill="${b.ink}"/>` +
    shape('M-45-9Q-46-71 0-71T45-9Z', '#8ee2fd') +
    line('M-35-32Q-31-54-14-60', '#e1fcff', 5) +
    dot(0, -30, 27, b.base) + `<g transform="translate(0 -11) scale(.8)">${face(b, 'pair', 0.4, 'smile')}</g>` +
    shape('M-74 5Q-77-16-44-17Q0-8 44-17Q77-16 74 5Q0 27-74 5Z', b.base) +
    line('M-60-7Q0 8 60-7', b.light, 4) +
    [-55, -29, 0, 29, 55].map((x, i) => dot(x, 8 - Math.abs(x) / 8, 5, i % 2 ? '#ff6764' : '#ffeb67')).join(''),

  star: (b: Brush) =>
    shape('M-5-80Q0-90 6-80L26-44L66-37Q77-35 68-26L39 2L46 39Q48 50 36 45L0 27L-36 45Q-48 50-46 39L-39 2L-68-26Q-77-35-66-37L-26-44Z', b.base) +
    line('M-52-30L-20-36L-5-63', b.light, 5) +
    face(b, 'pair', -0.4, 'tongue', 18) +
    dot(-29, 3, 5, '#ff91a9') + dot(29, 3, 5, '#ff91a9') + sparkle(-48, -68) + sparkle(56, -55),

  cyclops: (b: Brush) =>
    shape('M-23-44Q-54-44-54-79Q-74-44-47-21ZM23-44Q54-44 54-79Q74-44 47-21Z', '#ffe6ad') +
    shape('M-53 45Q-70-60 0-63Q70-60 53 45Z', b.base) +
    line('M-42 9Q-42-23-31-35', b.light, 6) +
    line('M-45 13Q-67 15-63 34M45 13Q67 15 63 34', b.ink) + hand(-63, 36, b.ink) + hand(63, 36, b.ink) +
    `<g transform="translate(0 26) scale(1.3)">${eyes('cyclops', 0.3, b)}</g>` +
    `<g transform="translate(0 29)">${mouth('tooth', b)}</g>` +
    dot(31, 19, 5, b.ink) + dot(39, 9, 3, b.ink),
};
