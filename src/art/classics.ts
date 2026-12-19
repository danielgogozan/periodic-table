import { HAIRS, isClassicLook as isLook, type ClassicLook as Look, type Pupil, SHIRTS, SKINS } from '../data/team';
import { seeded } from '../lib/random';
import { mix } from './palette';

const line = (d: string, color: string, width = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const disc = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const oval = (x: number, y: number, rx: number, ry: number, color: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const eye = (x: number, y: number, r = 6) => disc(x, y, r, '#fff') + disc(x, y + 0.5, r * 0.5, '#15121f');

const eyes = (art: string) => `<g class="eyes">${art}</g>`;

const DARK = '#192431';

interface Colours {
  skin: string;
  hair: string;
  shirt: string;
}

interface Portrait {
  /** Behind the body, such as long hair. */
  back?: string;
  head: string;
  hands: string;
  /** Costume layers are drawn over the shoulders, from y 24 to 74. */
  wear?: string;
}

/** A human head, centred on (0, 0). */
function face({ skin, hair }: Colours, brows = true): string {
  const shadow = mix(skin, '#5b3030', 0.22);
  const ink = mix(skin, '#351f20', 0.65);
  const eyebrows = mix(hair, DARK, 0.47);
  return (
    oval(-21, 2, 4, 6, shadow) + oval(21, 2, 4, 6, shadow) +
    fill('M-22-5Q-22-28 0-28T22-5L19 12Q18 17 7 24Q0 28-7 24Q-18 17-19 12Z', skin) +
    fill('M12-21Q25-19 22-5L19 12Q18 17 7 24Q0 28-7 24L3 23L13 14Q20 1 12-21Z', shadow) +
    (brows ? line('M-14-8Q-10-10-5-8M5-8Q10-11 14-9', eyebrows, 2.5) : '') +
    eyes(line('M-13-2Q-10-4-6-2M6-2Q10-4 13-2', ink, 1.3) +
    disc(-9, -1, 2.1, DARK) + disc(9, -1, 2.1, DARK)) +
    line('M0 0L-2 6L2 7', ink, 1.5) + line('M-6 13Q1 16 7 12', ink, 1.8)
  );
}

const CAP = 'M-22 1Q-27-15-20-23L-24-30Q-15-27-6-32Q12-38 17-26Q27-25 22 1L18-6L15-20Q2-13-16-16L-19-4Z';
const glasses = (color = DARK) => line('M-21-5L-17-6Q-10-8-2-5L-3 1Q-4 6-10 6T-17 1L-18-5M21-5L17-6Q10-8 2-5L3 1Q4 6 10 6T17 1L18-5M-2-4Q0-6 2-4', color, 2);
const beard = (hair: string) => fill('M-21 0L-19 8L-11 13L-7 10L0 9L7 10L11 13L19 8L21 0L19 17L10 26Q0 31-10 26L-19 17Z', hair) + line('M-5 15Q1 17 6 14', '#dfb898', 1.8);

const pair = (art: string) => art + `<g transform="scale(-1 1)">${art}</g>`;
const muzzle = (fur: string) => oval(0, 10, 13, 10, fur) + oval(0, 6, 5, 3.5, DARK) +
  line('M0 9v4M-6 13q3 4 6 0q3 4 6 0', DARK, 1.6);
const ivory = '#fff2d6';

const PORTRAITS: Record<Look, (c: Colours) => Portrait> = {
  panda: () => ({
    head: pair(disc(20, -20, 11, DARK)) + oval(0, 0, 27, 24, '#f5f2e9') +
      pair(oval(11, -3, 8, 10, DARK) + eyes(disc(10, -5, 2, '#fff'))) + muzzle('#f5f2e9'),
    hands: DARK,
  }),
  koala: () => ({
    head: pair(disc(25, -10, 14, '#9baab0') + disc(25, -10, 9, '#eab9ab')) +
      oval(0, 0, 25, 24, '#aebdc3') + pair(eyes(disc(12, -4, 3, DARK))) +
      oval(0, 4, 7, 10, DARK) + oval(-2, 0, 2, 3, '#51606b') + line('M-5 16q5 3 10 0', DARK, 2),
    hands: '#99aab3',
  }),
  dog: () => ({
    head: oval(0, 0, 24, 26, '#e2a861') + pair(fill('M14-20Q39-28 33 8Q28 22 22 7Z', '#82432b')) +
      oval(-10, -5, 9, 12, '#a06139') + pair(eyes(disc(10, -4, 3, DARK))) +
      muzzle(ivory) + fill('M-4 14h8q0 13-6 8Z', '#ee7b83'),
    hands: '#dda45e',
  }),
  raccoon: () => ({
    head: pair(fill('M8-17L26-33L26-5Z', '#79838e') + fill('M15-16L23-26L23-9Z', DARK)) +
      fill('M-32 6Q-26-23 0-23Q26-23 32 6L0 26Z', '#90989d') +
      pair(fill('M0 0Q15-18 29 1L12 12Z', DARK) + eyes(disc(13, 0, 2.5, ivory))) + muzzle('#ede6d9'),
    hands: DARK,
  }),
  bunny: () => ({
    head: pair(oval(12, -28, 8, 24, '#dfc7b9') + oval(12, -32, 4, 15, '#dd939a')) +
      oval(0, 1, 23, 23, '#efdfd6') + pair(eyes(disc(10, -3, 3, DARK)) + disc(15, 7, 3, '#ffadb6')) +
      fill('M-4 9H4V17H-4Z', '#fff') + line('M-7 9Q0 14 7 9M0 11V16', '#82594d', 1.5) + oval(0, 5, 4, 3, '#ba7673'),
    hands: '#efdfd6',
  }),
  tiger: () => ({
    head: pair(disc(20, -18, 10, DARK) + disc(20, -18, 7, '#ec9a48')) +
      oval(0, 0, 27, 25, '#ec923c') + fill('M-5-25H5L0-10Z', DARK) +
      pair(fill('M10-23L16-20L10-12ZM26-7L27 0L16-3ZM26 3L24 10L16 6Z', DARK) + eyes(disc(10, -4, 3, DARK))) + muzzle(ivory),
    hands: '#ec923c',
  }),
  badger: () => ({
    head: pair(disc(17, -19, 8, '#424855')) + oval(0, 0, 24, 26, ivory) +
      pair(fill('M8-25Q30-14 22 9L9 16Q13 1 8-25Z', '#39404d') + eyes(disc(14, -4, 2.5, '#fff'))) +
      oval(0, 11, 6, 4, DARK) + line('M-4 18q4 2 8-1', DARK, 1.6),
    hands: '#39404d',
  }),
  otter: () => ({
    head: pair(disc(23, -10, 6, '#824a32')) + oval(0, 0, 26, 23, '#ad6c42') +
      oval(0, 9, 23, 14, '#e9bc89') + muzzle('#f8d4a0') +
      pair(eyes(disc(10, -5, 2.5, DARK)) + line('M12 8l17-4M13 11l16 2', '#63432d', 1.5)) + glasses(),
    hands: '#ad6c42',
  }),
  'short hair': (c) => ({ head: face(c) + fill(CAP, c.hair), hands: c.skin }),
  'long hair': (c) => ({
    back: fill('M-27 46Q-38-33 0-33Q38-33 27 46Q14 52 0 46Q-14 52-27 46Z', c.hair),
    head: face(c) + fill('M-24 4Q-26-31 0-31Q26-31 24 4Q18-6 8-20Q-6-8-24 4Z', c.hair),
    hands: c.skin,
  }),
  curls: (c) => ({
    back: [[-24, 4], [24, 4], [-28, -10], [28, -10], [-22, -24], [22, -24], [0, -32]].map(([x, y]) => disc(x!, y!, 12, c.hair)).join(''),
    head: face(c) + [[-17, -19], [-6, -24], [6, -24], [17, -19]].map(([x, y]) => disc(x!, y!, 8.5, c.hair)).join(''),
    hands: c.skin,
  }),
  bun: (c) => ({ back: disc(0, -36, 11, c.hair), head: face(c) + fill('M-24 0Q-27-30 0-30Q27-30 24 0Q18-18 0-19Q-18-18-24 0Z', c.hair) + glasses(), hands: c.skin }),
  beard: (c) => ({ head: face(c) + beard(c.hair) + fill(CAP, c.hair), hands: c.skin }),
  shaved: (c) => ({ head: face(c) + `<g opacity=".3">${fill('M-22-6Q-22-25 0-25Q22-25 22-6Q12-17 0-17Q-12-17-22-6Z', c.hair)}</g>` + glasses(), hands: c.skin }),
  headscarf: (c) => ({
    back: fill('M-30 40Q-36-33 0-33Q36-33 30 40Q0 54-30 40Z', mix(c.shirt, '#ffffff', 0.35)),
    head: face(c) + `<path d="M-28 30Q-34-33 0-33Q34-33 28 30Q0 48-28 30ZM0-20Q-20-20-19 2Q-17 25 0 25Q17 25 19 2Q20-20 0-20Z" fill-rule="evenodd" fill="${mix(c.shirt, '#ffffff', 0.35)}"/>`,
    hands: c.skin,
  }),
  'grey bob': (c) => ({
    back: fill('M-28 20Q-34-33 0-33Q34-33 28 20Q20 26 14 20H-14Q-20 26-28 20Z', '#c9c6d1'),
    head: face({ ...c, hair: '#8d899a' }) + fill('M-24 4Q-27-31 0-31Q27-31 24 4Q20-14 0-15Q-20-14-24 4Z', '#c9c6d1') + glasses('#d93a4e'),
    hands: c.skin,
  }),
  scientist: (c) => ({
    back: fill('M-20-12L-38-16L-28-24L-36-36L-20-32L-14-46L-2-35L10-46L16-33L34-37L28-24L38-16L20-12Z', c.hair),
    head: face(c) + fill('M-23-6Q-20-27 0-27Q20-27 23-6Q12-16 0-16Q-12-16-23-6Z', c.hair) + `<rect x="-25" y="-25" width="50" height="5" fill="${DARK}"/><circle cx="-10" cy="-22" r="9" fill="#9fe8ff" stroke="${DARK}" stroke-width="3"/><circle cx="10" cy="-22" r="9" fill="#9fe8ff" stroke="${DARK}" stroke-width="3"/>`,
    hands: c.skin,
    wear: fill('M-34 74Q-38 34-14 27L0 46L14 27Q38 34 34 74H8L0 46L-8 74Z', '#fbfbff') + `<rect x="14" y="52" width="13" height="3" rx="1.500" fill="#c9c6d1"/>` + line('M18 52v-6M23 52v-8', '#3b74c9', 2.5),
  }),
  astronaut: (c) => ({
    head: disc(0, -2, 35, '#f1f1f7') + oval(0, -1, 27, 25, '#27334a') + `<g transform="scale(.86)">${face(c)}</g>` + line('M14-19q8 5 8 14', '#fff', 4) + `<rect x="-39" y="-10" width="9" height="18" rx="4" fill="#d93a4e"/><rect x="30" y="-10" width="9" height="18" rx="4" fill="#d93a4e"/>`,
    hands: '#f1f1f7',
    wear: fill('M-34 74Q-38 34-14 29H14Q38 34 34 74Z', '#f1f1f7') + `<rect x="-15" y="46" width="30" height="20" rx="4" fill="#b9b5c4"/>` + disc(-7, 56, 3.5, '#d93a4e') + disc(3, 56, 3.5, '#5b9c34') + line('M-26 38q6-4 12-5', c.shirt, 5),
  }),
  detective: (c) => ({
    head: face(c) + fill('M-21-17Q-18-42-6-37Q0-33 6-37Q18-42 21-17Z', '#6b5339') + fill('M-22-21Q0-14 22-21V-15Q0-8-22-15Z', DARK) + fill('M-37-15Q0-4 37-15Q30-23 20-20Q0-12-20-20Q-30-23-37-15Z', '#7d6244'),
    hands: c.skin,
    wear: fill('M-34 74Q-38 34-14 27L0 50L14 27Q38 34 34 74Z', '#a88657') + fill('M-18 25L-26 42L-4 50ZM18 25L26 42L4 50Z', '#c2a06f'),
  }),
  rockstar: (c) => ({
    back: fill('M-10-20L-22-46L-8-38L-4-56L4-40L14-54L14-38L26-44L12-20Z', c.hair),
    head: face(c) + fill('M-10-22Q0-28 10-22L6-14H-6Z', c.hair) + fill('M-19-7H-2V0Q-3 7-10 7T-19-7ZM2-7H19Q18 7 10 7T2 0Z', DARK) + line('M-20-7H20', DARK, 3.5) + line('M22 8v5', '#fdc51b', 3),
    hands: c.skin,
    wear: fill('M-34 74Q-38 34-14 27L-2 74ZM34 74Q38 34 14 27L2 74Z', DARK) + [[-24, 42], [-20, 54], [24, 42], [20, 54]].map(([x, y]) => disc(x!, y!, 2.2, '#d8d4e0')).join(''),
  }),
  wizard: (c) => ({
    head: face(c) + fill('M-22 3Q-26 44 2 58Q26 42 22 3Q10 10 0 8Q-10 10-22 3Z', mix(c.hair, '#ffffff', 0.55)) + line('M-5 16q5 4 10 0', '#8a5a50', 2.5) + fill('M-26-14L6-66L10-48L26-14Q0-6-26-14Z', '#4b3aa0') + fill('M-36-12Q0-26 36-12Q0 2-36-12Z', '#5f4cc0') + fill('M0-42l3 6 6 1-5 4 1 7-5-4-6 3 2-7-5-4 7-1Z', '#fdc51b'),
    hands: c.skin,
    wear: '',
  }),
  viking: (c) => ({
    back: line('M-24-16Q-42-18-38-40M24-16Q42-18 38-40', '#f4e8cf', 9),
    head: face(c) + beard(c.hair) + fill('M-26-10Q-26-38 0-38Q26-38 26-10Z', '#b9b5c4') + `<rect x="-28" y="-15" width="56" height="8" rx="3" fill="#8d899a"/><rect x="-4" y="-38" width="8" height="30" fill="#8d899a"/>` + [-19, 19].map((x) => disc(x, -11, 2.2, '#fdc51b')).join(''),
    hands: c.skin,
    wear: fill('M-34 46Q-34 32-14 27H14Q34 32 34 46Q22 40 16 48Q8 40 0 48Q-8 40-16 48Q-22 40-34 46Z', '#8a6748'),
  }),
  alien: () => ({ head: line('M-10-22L-16-40M10-22L16-40', '#5fae1c', 3) + disc(-16, -41, 5, '#ff8ad1') + disc(16, -41, 5, '#ff8ad1') + fill('M0 27Q-32 4-27-13Q-20-30 0-30Q20-30 27-13Q32 4 0 27Z', '#8fd14b') + eyes(`<g fill="${DARK}"><ellipse cx="-11" cy="-5" rx="7" ry="10" transform="rotate(-24 -11 -5)"/><ellipse cx="11" cy="-5" rx="7" ry="10" transform="rotate(24 11 -5)"/></g>` + disc(-9, -9, 2, '#fff') + disc(13, -9, 2, '#fff')) + line('M-4 15h8', '#3f7d1f', 2.5), hands: '#8fd14b' }),
  robot: () => ({ head: line('M0-24V-36', '#8d899a', 3) + disc(0, -38, 5, '#ff5a4f') + `<rect x="-26" y="-25" width="52" height="48" rx="8" fill="#b9b5c4"/><rect x="-20" y="-16" width="40" height="17" rx="7" fill="${DARK}"/><rect x="-31" y="-8" width="6" height="14" rx="3" fill="#8d899a"/><rect x="25" y="-8" width="6" height="14" rx="3" fill="#8d899a"/>` + eyes(disc(-9, -7.5, 4.5, '#49e0ff') + disc(9, -7.5, 4.5, '#49e0ff')) + line('M-11 12H11M-6 8v8M0 8v8M6 8v8', '#5a5668', 2.5), hands: '#b9b5c4' }),
  ghost: () => ({ back: fill('M-36 78Q-40-36 0-36Q40-36 36 78Z', '#eef0fb'), head: eyes(oval(-9, -6, 5, 7, DARK) + oval(9, -6, 5, 7, DARK)) + oval(0, 11, 5, 7, DARK), hands: '#eef0fb', wear: fill('M-36 78Q-38 34-30 22H30Q38 34 36 78Z', '#eef0fb') }),
  zombie: () => ({ head: face({ skin: '#9dbb7c', hair: '#3a4a2d', shirt: '' }) + fill('M-24 0Q-28-31 0-31Q28-31 24 0L18-14L12-6L6-16L-2-8L-8-17L-16-8Z', '#3a4a2d') + line('M8-22l9 8M9-13l7-8', '#6d2d3a', 2.5) + eyes(disc(8, -1, 5, '#fff') + disc(8, -1, 2, '#d93a4e')), hands: '#9dbb7c' }),
  skeleton: () => ({ head: fill('M-25-6Q-25-31 0-31Q25-31 25-6Q25 8 15 12V25H-15V12Q-25 8-25-6Z', '#f4f1e6') + eyes(oval(-10, -4, 7, 8, DARK) + oval(10, -4, 7, 8, DARK)) + fill('M0 4l4 8h-8Z', DARK) + line('M-8 17v7M0 17v7M8 17v7', DARK, 2.2), hands: '#f4f1e6' }),
  octopus: () => ({ head: oval(0, -5, 29, 30, '#b556d9') + eyes(eye(-10, -4, 7.5) + eye(10, -4, 7.5)) + line('M-5 12q5 4 10 0', '#4e1466', 3) + disc(-15, -23, 4, '#cf85ea') + disc(-5, -28, 2.6, '#cf85ea'), hands: '#b556d9' }),
  cat: () => ({ head: fill('M-27-4L-25-40L-4-24ZM27-4L25-40L4-24Z', '#4a4557') + oval(0, 0, 27, 24, '#4a4557') + eyes(oval(-10, -3, 6, 7, '#d7ef5a') + oval(10, -3, 6, 7, '#d7ef5a') + oval(-10, -3, 1.8, 6, DARK) + oval(10, -3, 1.8, 6, DARK)) + fill('M-4 7h8l-4 5Z', '#ff8ad1') + line('M-14 10l-18-2M-14 14l-17 5M14 10l18-2M14 14l17 5', '#c9c6d1', 1.6), hands: '#4a4557' }),
  bear: () => ({
    head: [-21, 21].map(x => disc(x, -21, 10, '#765038') + disc(x, -21, 6, '#473128')).join('') +
      fill('M-28-3Q-24-28 0-28T28-3L30 9L25 8L22 16L18 15Q0 34-18 15L-22 16L-25 8L-30 9Z', '#925f40') +
      fill('M-26-8Q-21-26 0-28L-9-24L-7-21L-16-19Z', '#ba8053') +
      fill('M16-21Q28-14 28-3L30 9L25 8L22 16L18 15Q10 24 0 24L12 12L19 5L22-6Z', '#694431') +
      fill('M-14 12L-7-1Q0-6 7-1L14 12Q12 23 0 23T-14 12Z', '#d2a170') +
      fill('M-7 5Q0 2 7 5Q6 10 0 11Q-6 10-7 5Z', DARK) +
      line('M0 10V14M-5 15Q1 17 6 14', '#51352d', 1.8) +
      eyes(disc(-11, -5, 2.7, DARK) + disc(11, -5, 2.7, DARK)) +
      line('M-16-10L-9-12M9-12L16-10', '#d2a170', 2.2) +
      `<g transform="translate(0 -3) scale(1.16)">${glasses('#231f23')}</g>`,
    hands: '#925f40',
  }),
};

/** Anything left out of an entry is chosen from the name, so it never changes by itself. */
export function dress(p: Pupil): Colours & { look: Look } {
  const rand = seeded([...p.name].reduce((sum, c) => sum * 31 + c.codePointAt(0)!, 7) % 100_003);
  const choose = (wanted: string | undefined, options: Record<string, string>) => {
    const fallback = rand.pick(Object.values(options));
    return (wanted && options[wanted]) || fallback;
  };
  return { look: isLook(p.look) ? p.look : 'short hair', skin: choose(p.skin, SKINS), hair: choose(p.hair, HAIRS), shirt: choose(p.shirt, SHIRTS) };
}

/** Wider shoulders and distinct necklines stay legible from the back row. */
function jacket(shirt: string, look: Look): string {
  const seam = mix(shirt, DARK, 0.45);
  const light = mix(shirt, '#e3ecec', 0.22);
  const body =
    fill('M-42 78L-38 44Q-37 34-26 31L-11 24H11L26 31Q37 34 38 44L42 78Z', shirt) +
    fill('M-39 49Q-37 35-26 31L-11 24L-16 31L-31 37Z', light) +
    fill('M-25 43L-23 68L-35 77ZM27 40L23 72L35 77Z', seam);
  if (['long hair', 'beard', 'grey bob', 'curls', 'cat', 'alien'].includes(look)) {
    return body + line('M-13 26Q0 50 13 26', seam, 5) +
      line('M-12 26Q0 47 12 26', light, 2) +
      (look === 'curls' || look === 'cat' ? line('M-24 47H24M-24 55H24M-24 63H24', light, 3) : '');
  }
  return (
    body +
    fill('M-12 25H12L0 48Z', '#eae6d9') +
    fill('M-10 21L-20 29L-15 44L-5 36ZM10 21L20 29L15 44L5 36Z', light) +
    line('M-11 25L0 48V74M11 25L0 48M10 49H22', seam, 1.8) +
    disc(0, 52, 1.4, '#dfded1') + disc(0, 64, 1.4, '#dfded1')
  );
}

function outfit(p: Pupil) {
  const { look, shirt, skin, hair } = dress(p);
  const fabric = mix(shirt, '#263846', 0.25);
  return { look, fabric, ...PORTRAITS[look]({ shirt: fabric, skin, hair }) };
}

function bust(p: Pupil): string {
  const { look, fabric, back = '', head, hands, wear = '' } = outfit(p);
  const neck = mix(hands, '#412936', 0.18);
  const atHead = (part: string) => part && `<g transform="translate(0 -5) scale(.9)"><g class="head">${part}</g></g>`;
  return (
    atHead(back) + (look === 'ghost' ? '' : jacket(fabric, look) +
      fill('M-9 10H9V25L5 32L0 34L-5 32L-9 25Z', neck) +
      fill('M-9 10H9V20L-9 26Z', mix(neck, DARK, 0.24))) +
    (wear ? `<g transform="scale(1.15 1.05)">${wear}</g>` : '') + atHead(head)
  );
}

export const portrait = (p: Pupil) => `<svg viewBox="-46 -70 92 126" aria-hidden="true">${bust(p)}</svg>`;

export const sitter = (p: Pupil) => `<svg viewBox="-60 -76 120 156" aria-hidden="true">${bust(p)}</svg>`;

/** Small items are grounded on the desk at y = 76. */
const THINGS = [
  // Insulated coffee cup
  fill('M47 48H67L65 75H49Z', '#dbd8cb') + fill('M48 54H66L65 67H49Z', '#875635') +
    fill('M46 49L47 45H66L68 49Z', '#26313b') + line('M46 49H68', '#192431', 2),
  // Wire-bound notebook and pen
  fill('M36 72L43 62H75L69 76H36Z', '#344f65') + fill('M36 72L43 62H75L69 72Z', '#f7ecdb') +
    line('M43 69L48 62M54 68L69 65', '#33404a', 2.2),
  // Open laptop, seen from behind
  fill('M23 44Q23 41 26 41H72Q75 41 75 44L72 74H26Z', '#53616c') +
    fill('M23 44L26 41H72L75 44L72 72H26Z', '#a7b3b8') + line('M17 75H75', '#26313b', 3) + disc(49, 57, 3, '#d6dfe0'),
  // Reference books
  fill('M40 56H70V63H40Z', '#744335') + fill('M36 64H75V76H36Z', '#224750') +
    line('M42 59H65M40 69H71', '#d2bd8c', 2) + line('M48 73H65', '#d2bd8c', 1.3),
  // Reusable bottle
  fill('M53 39H63V45L67 51V73Q67 76 64 76H52Q49 76 49 73V51L53 45Z', '#a1b5b3') +
    fill('M52 39H64V45H52ZM49 68H67V74H49Z', DARK) + line('M53 52V65', '#dbe6dd', 2),
];

/** The sleeve edges sit in front of the desk. A narrow watch band marks the wrist. */
export function deskTop(p: Pupil, desk: number): string {
  const { look, fabric, hands } = outfit(p);
  const sleeve = look === 'scientist' || look === 'astronaut' || look === 'ghost' ? '#e8e9e9' : look === 'rockstar' ? DARK : look === 'detective' ? '#a88657' : fabric;
  const shade = mix(sleeve, DARK, 0.32);
  const thing = THINGS[desk % THINGS.length]!;
  const arm = fill('M-32 38Q-39 37-41 48L-46 64Q-47 74-38 75H-19V62L-29 61L-26 46Z', sleeve) +
    fill('M-46 64Q-47 74-38 75H-19V71H-36Q-43 71-46 64ZM-38 61L-29 61L-26 46L-32 57Z', shade) +
    fill('M-22 64L-13 62Q-7 62-4 68Q-2 74-8 74H-22Z', hands);
  const watch = line('M-23 62V74', DARK, 6) + disc(-23, 67, 5.5, '#a9b5b8') + '<circle class="watch-face" cx="-23" cy="67" r="4" fill="#23333e"/>';
  // The coffee drinker holds the cup. The sleeve follows the hand from elbow to wrist.
  const right = thing === THINGS[0]
    ? line('M32 46L36 60', sleeve, 16) +
      `<path class="forearm" d="M36 60L49 62" fill="none" stroke="${sleeve}" stroke-width="14" stroke-linecap="round"/>
       <g class="coffee">${thing}${oval(50, 62, 7, 6, hands)}</g>`
    : `<g transform="scale(-1 1)">${arm}</g>${thing}`;
  return `<svg viewBox="-86 28 172 50" aria-hidden="true"><g class="watch-arm">${arm}${watch}</g>${right}</svg>`;
}
