const line = (d: string, color: string, width = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const disc = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const rect = (x: number, y: number, w: number, h: number, color: string, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}"/>`;
const word = (x: number, y: number, size: number, color: string, text: string) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${color}">${text}</text>`;

export interface Thing {
  /** Replaces "You know it from", for elements that nobody has at home. */
  lead?: string;
  /** Finishes that sentence. */
  from: string;
  /** Short label on the shelf. */
  label: string;
  /** About 60 wide and 70 high, standing on y = 0. */
  art: string;
}

const ring = (x: number, y: number, r: number, color: string, width = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const oval = (x: number, y: number, rx: number, ry: number, color: string) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;
const turn = (degrees: number, x: number, y: number, art: string) => `<g transform="rotate(${degrees} ${x} ${y})">${art}</g>`;
const spokes = (count: number, x: number, y: number, from: number, to: number, color: string, width = 3) =>
  Array.from({ length: count }, (_, i) => turn((i * 360) / count, x, y, line(`M${x} ${y - from}V${y - to}`, color, width))).join('');

/** A pin on a map, with something in its round window. */
const pin = (inner: string, color = '#d93a4e') => fill('M0 0Q-26-26-26-44A26 26 0 0 1 26-44Q26-26 0 0Z', color) + disc(0, -44, 18, '#fff') + inner;
/** Head and shoulders, for people who gave their name to an element. */
const person = (hair: string, extra: string, coat = '#3f5566') => fill('M-28 0Q-28-20-10-22H10Q28-20 28 0Z', coat) + fill('M-6-28H6V-18L0-12L-6-18Z', '#e3b088') + hair + oval(0, -42, 14, 16, '#f2c294') + disc(-5, -43, 1.8, '#1b1727') + disc(5, -43, 1.8, '#1b1727') + extra;
const atom = (color: string, core = '#d93a4e') => [0, 60, 120].map((a) => turn(a, 0, -35, `<ellipse cx="0" cy="-35" rx="31" ry="11" fill="none" stroke="${color}" stroke-width="3"/>`)).join('') + disc(0, -35, 7, core);
const screen = (inner: string) => rect(-28, -66, 56, 62, '#8d899a', 6) + rect(-24, -62, 48, 54, '#0f2233', 3) + inner;
const car = (color: string) => fill('M-35-9V-20Q-34-26-24-27L-13-42Q-11-44-8-44H9Q12-44 14-42L23-27Q35-25 35-18V-9Z', color) + fill('M-17-27L-9-39H-2V-27ZM3-27V-39H9L17-27Z', '#dff3ff') + [-19, 19].map((x) => disc(x, -8, 8, '#1b1727') + disc(x, -8, 3.5, '#d8d4e0')).join('');

/** One thing everybody knows, per element. */
export const THINGS: Record<string, Thing> = {
  H: {
    from: 'the Sun',
    label: 'the Sun',
    art: Array.from({ length: 10 }, (_, i) => `<path d="M0-64L6-54H-6Z" fill="#ff9a2e" transform="rotate(${i * 36} 0 -34)"/>`).join('') + disc(0, -34, 19, '#ffd83a') + line('M-7-38v2M7-38v2M-7-28q7 6 14 0', '#a35d08', 3),
  },
  He: {
    from: 'party balloons',
    label: 'balloons',
    art: line('M-10-34Q-6-16 0 0Q4-16 12-28', '#d8d4e0', 2) + fill('M-10-34q-18-10-15-25q4-13 16-12q14 1 14 15q0 13-15 22Z', '#49c5ff') + fill('M12-28q-13-9-11-21q3-11 13-10q12 1 12 13q0 11-14 18Z', '#fdc51b'),
  },
  Li: {
    from: 'your phone battery',
    label: 'phone batteries',
    art: rect(-19, -68, 38, 68, '#2d2a3a', 7) + rect(-15, -61, 30, 52, '#8fe04b', 3) + fill('M3-54L-9-34H-1L-4-17L9-38H1Z', '#fff') + disc(0, -4.500, 2, '#8d899a'),
  },
  Be: {
    from: 'emeralds',
    label: 'emeralds',
    art: fill('M-18-56H18L30-38L0 0L-30-38Z', '#19c37d') + fill('M-18-56L-10-38H-30ZM18-56L10-38H30ZM-10-38H10L0 0Z', '#7bf0bb') + line('M-24-60l-5-6M24-60l5-6M0-64v-7', '#fff', 3),
  },
  B: {
    from: 'oven-proof glass',
    label: 'oven glass',
    art: fill('M-32-30H32L27-4Q26 0 22 0H-22Q-26 0-27-4Z', '#bfe9f7') + fill('M-29-22H29L26-6Q25-3 21-3H-21Q-25-3-26-6Z', '#e8963a') + rect(-37, -34, 74, 7, '#e3f6fc', 3) + line('M-14-42q-5-7 0-13M2-42q-5-7 0-13M18-42q-5-7 0-13', '#d8d4e0', 3),
  },
  C: {
    from: 'pencils and diamonds',
    label: 'pencils',
    art: `<g transform="rotate(14 -8 0)">${rect(-14, -54, 11, 54, '#fdc51b')}${fill('M-14-54L-8.500-70L-3-54Z', '#f6dcb4')}${fill('M-10.500-64L-8.500-70L-6.500-64Z', '#1b1727')}${rect(-14, -6, 11, 6, '#ff8a9a', 1)}</g>` + fill('M8-24H26L32-15L17 0L2-15Z', '#9fe8ff') + fill('M8-24L12-15H2ZM26-24L22-15H32ZM12-15H22L17 0Z', '#e8faff'),
  },
  N: {
    from: 'the puff of air in a bag of crisps',
    label: 'crisp bags',
    art: fill('M-24-64L24-64L20-56Q30-30 21-8L25 0H-25L-21-8Q-30-30-20-56Z', '#d93a4e') + rect(-24, -66, 48, 6, '#b7213a', 1) + rect(-25, -5, 50, 5, '#b7213a', 1) + disc(0, -31, 16, '#ffe98a') + fill('M-9-28q4-12 13-9q8 4 3 11q-8 6-16-2Z', '#e8a03a') + line('M-17-52Q-21-36-17-20', '#f07585', 4),
  },
  O: {
    from: 'every breath, and every fire',
    label: 'every fire',
    art: line('M-24-4L20-13M24-4L-20-13', '#8a5a33', 9) + fill('M0-70Q26-44 22-26Q20-10 0-10T-22-26Q-22-38-12-46Q-10-36-4-36Q-10-54 0-70Z', '#ff7a2e') + fill('M1-42Q13-28 10-20Q8-12 0-12T-10-20Q-8-28-3-29Q-3-36 1-42Z', '#ffe13a'),
  },
  F: {
    from: 'toothpaste',
    label: 'toothpaste',
    art: `<g transform="rotate(-12 0 -20)">${fill('M-30-36L14-32V-10L-30-6Z', '#f4f7ff')}${rect(-34, -38, 6, 34, '#3b74c9', 2)}${fill('M-24-28L12-26V-16L-24-14Z', '#49c5ff')}${rect(14, -28, 13, 14, '#d93a4e', 2)}</g>` + line('M-24-2H22', '#f4f7ff', 6) + line('M24-5q6-9 12-2', '#7bf0d8', 6),
  },
  Ne: {
    from: 'glowing bar signs',
    label: 'neon signs',
    art: rect(-34, -62, 68, 44, '#1b1727', 6) + `<rect x="-30" y="-58" width="60" height="36" rx="5" fill="none" stroke="#ff5ad1" stroke-width="3"/>` + word(0, -32, 23, '#49f0ff', 'BAR') + line('M-18-18V0M18-18V0', '#8d899a', 4),
  },
  Na: {
    from: 'table salt',
    label: 'salt',
    art: fill('M-17-44H17L21-4Q21 0 17 0H-17Q-21 0-21-4Z', '#e8f6ff') + fill('M-18-26H18L20-5Q20-2 17-2H-17Q-20-2-20-5Z', '#fff') + fill('M-17-44Q-17-62 0-62T17-44Z', '#b9b5c4') + [-7, 0, 7].map((x) => disc(x, -53, 2, '#4a4557')).join('') + word(0, -8, 17, '#3b74c9', 'SALT'),
  },
  Mg: {
    from: 'the bright white in fireworks',
    label: 'fireworks',
    art: Array.from({ length: 12 }, (_, i) => `<path d="M0-50V-70" stroke="${i % 2 ? '#fff' : '#ffe98a'}" stroke-width="3.500" stroke-linecap="round" transform="rotate(${i * 30} 0 -40)"/>`).join('') + disc(0, -40, 5, '#fff') + line('M0-32V0', '#8d899a', 3),
  },
  Al: {
    from: 'drink cans and kitchen foil',
    label: 'drink cans',
    art: rect(-18, -60, 36, 60, '#d8d4e0', 6) + rect(-18, -50, 36, 39, '#d93a4e') + fill('M-18-30Q-6-42 6-32T18-34V-22Q8-18-2-24T-18-20Z', '#fff') + `<ellipse cx="0" cy="-60" rx="16" ry="4" fill="#b9b5c4"/>` + line('M-3-61h7', '#6b6776', 3),
  },
  Si: {
    from: 'the chips inside every computer',
    label: 'computer chips',
    art: [-18, -6, 6, 18].map((v) => line(`M${v}-66V-2M-32 ${v - 34}H32`, '#d9b64a', 4)).join('') + rect(-24, -58, 48, 48, '#26303a', 5) + rect(-13, -47, 26, 26, '#3f5566', 3) + disc(-17, -51, 2.500, '#8d899a'),
  },
  P: {
    from: 'the strip you strike a match on',
    label: 'matchboxes',
    art: rect(-28, -32, 56, 32, '#3b74c9', 3) + rect(-28, -10, 56, 10, '#6d3a2a', 2) + word(0, -15, 15, '#ffe98a', 'MATCH') + line('M-14-36L10-62', '#e8c48a', 5) + disc(12, -64, 5.500, '#d93a4e') + line('M22-70l5-5M24-61h7M14-76v-6', '#ffe13a', 3),
  },
  S: {
    from: 'the smell of rotten eggs',
    label: 'rotten eggs',
    art: fill('M0-48Q22-30 20-14Q18 0 0 0T-20-14Q-22-30 0-48Z', '#f6ecd2') + line('M-18-22l8 6l7-8l7 8l7-7l7 5', '#8a7a4a', 3) + line('M-12-54q-6-7 0-13M2-56q-6-7 0-13M16-54q-6-7 0-13', '#a6d026', 4),
  },
  Cl: {
    from: 'the smell of a swimming pool',
    label: 'swimming pools',
    art: rect(-34, -24, 68, 24, '#2fb4e6', 6) + line('M-28-14q7-6 14 0t14 0t14 0t14 0', '#bfeeff', 3.500) + line('M10-24V-60Q10-68 18-68M26-24V-60Q26-68 34-68M10-50H26M10-38H26', '#d8d4e0', 4),
  },
  Ar: {
    from: 'old-school light bulbs',
    label: 'light bulbs',
    art: fill('M0-70Q24-68 24-46Q24-34 12-24V-18H-12V-24Q-24-34-24-46Q-24-68 0-70Z', '#fff3b0') + line('M-8-22L-9-42L-3-36L0-44L3-36L9-42L8-22', '#f08a24', 2.500) + rect(-11, -18, 22, 13, '#8d899a', 2) + rect(-6, -5, 12, 5, '#4a4557', 2) + line('M-11-13H11', '#b9b5c4', 2),
  },
  K: {
    from: 'bananas',
    label: 'bananas',
    art: fill('M-30-52Q-34-10 10-3Q28-1 31-9Q2-13-17-54Q-22-62-30-52Z', '#ffd83a') + fill('M-12-58Q-2-18 30-14Q36-18 34-24Q8-28-1-60Q-6-66-12-58Z', '#f2c230') + fill('M-31-52L-28-66H-5L-1-59Q-8-64-12-57L-17-54Q-23-60-31-52Z', '#7a5a1e'),
  },
  Ca: {
    from: 'milk, bones and chalk',
    label: 'milk',
    art: rect(-19, -46, 38, 46, '#f4f7ff', 2) + fill('M-19-46L-10-62H10L19-46Z', '#49a5ff') + rect(-10, -70, 20, 9, '#3b74c9', 2) + fill('M-19-12Q-10-20 0-12T19-12V-2Q19 0 17 0H-17Q-19 0-19-2Z', '#49a5ff') + word(0, -23, 16, '#3b74c9', 'MILK'),
  },
  Sc: {
    from: 'light and pricey bike frames',
    label: 'bike frames',
    art: [-20, 20].map((x) => ring(x, -15, 13, '#e8e4f0', 3.5) + spokes(8, x, -15, 0, 12, '#8d899a', 1)).join('') + line('M-20-15L-8-40H12L0-15H-20M0-15L-10-46M20-15L11-48H20M-16-47H-4', '#ff5a4f', 4),
  },
  Ti: {
    from: 'sunscreen and white paint',
    label: 'sunscreen',
    art: rect(-19, -54, 38, 54, '#ff9a2e', 8) + rect(-10, -68, 20, 15, '#fff6df', 3) + disc(0, -32, 10, '#ffe13a') + spokes(8, 0, -32, 13, 17, '#ffe13a', 3) + word(0, -6, 14, '#fff', 'SPF 50'),
  },
  V: {
    from: 'good spanners: look for &quot;Chrome Vanadium&quot;',
    label: 'spanners',
    art: turn(32, 0, -34, rect(-6, -54, 12, 44, '#c9c6d1', 3) + fill('M-17-74L-7-66V-58H7V-66L17-74Q22-54 7-48H-7Q-22-54-17-74Z', '#c9c6d1') + ring(0, -4, 8, '#c9c6d1', 7) + line('M0-46V-18', '#8d899a', 3)),
  },
  Cr: {
    from: 'shiny bathroom taps',
    label: 'shiny taps',
    art: rect(-34, -52, 8, 30, '#8d899a', 2) + fill('M-28-44H6Q26-44 26-24V-18H12V-24Q12-30 4-30H-28Z', '#d8d4e0') + rect(-12, -58, 7, 16, '#b9b5c4') + rect(-24, -66, 31, 8, '#e8e4f0', 4) + line('M-24-40H4Q18-40 21-30', '#fff', 3) + fill('M19-13Q27-3 19 0Q11-3 19-13Z', '#49c5ff'),
  },
  Mn: {
    from: 'ordinary AA batteries',
    label: 'AA batteries',
    art: [-14, 14].map((x) => rect(x - 5, -67, 10, 8, '#d8d4e0', 2) + rect(x - 12, -61, 24, 61, '#1b1727', 4) + rect(x - 12, -61, 24, 18, '#f08a24', 4) + word(x, -18, 17, '#fff', 'AA')).join(''),
  },
  Fe: {
    from: 'cast-iron pans, nails and your own blood',
    label: 'iron pans',
    art: line('M8-44L32-66', '#2d2a3a', 10) + disc(-6, -28, 27, '#2d2a3a') + disc(-6, -28, 21, '#4a4658') + fill('M-20-30Q-18-44-5-41Q10-42 9-28Q12-14-3-15Q-20-12-20-30Z', '#fff') + disc(-5, -28, 7, '#ffc21f'),
  },
  Co: {
    from: 'deep blue glass and paint',
    label: 'blue glass',
    art: fill('M-9-66H9L6-52Q25-40 21-18Q18 0 0 0T-21-18Q-25-40-6-52Z', '#2446d8') + rect(-12, -69, 24, 6, '#5b7cf5', 3) + line('M-17-26q5-7 9 0t9 0t9 0t8-1', '#fff', 3) + line('M-12-38Q-17-30-16-14', '#7f9bff', 4),
  },
  Ni: {
    from: 'the coins in your pocket',
    label: 'coins',
    art: disc(12, -46, 20, '#d8d4e0') + disc(12, -46, 13, '#e2b93b') + word(12, -39, 20, '#8a6412', '2') + disc(-10, -20, 20, '#e2b93b') + disc(-10, -20, 13, '#e4e2ea') + word(-10, -13, 20, '#5a5668', '1'),
  },
  Cu: {
    from: 'the wire inside every cable',
    label: 'electric wires',
    art: line('M-30-6Q-20-52 2-34T22-44', '#d93a4e', 13) + line('M-29-10Q-18-48 2-36', '#f07585', 3) + line('M23-45L24-70M24-46L34-66M22-46L14-68', '#e08a4a', 4) + line('M-24-2H30', '#3b74c9', 8) + line('M30-2H36', '#e08a4a', 4),
  },
  Zn: {
    from: 'metal buckets that hardly ever rust',
    label: 'metal buckets',
    art: line('M-24-42Q0-82 24-42', '#8d899a', 3.5) + fill('M-26-44H26L19-3Q19 0 15 0H-15Q-19 0-19-3Z', '#b9b5c4') + oval(0, -44, 26, 6, '#6b6776') + line('M-23-30H23M-20-12H20', '#8d899a', 3) + line('M-17-36L-12-6', '#e8e4f0', 4),
  },
  Ga: {
    from: 'videos of spoons melting in tea',
    label: 'melting spoons',
    art: fill('M-26-36H18V-10Q18 0 8 0H-16Q-26 0-26-10Z', '#fff6df') + ring(21, -22, 8, '#fff6df', 5) + oval(-4, -36, 22, 5, '#a35d2b') + line('M-2-38L10-66', '#d8d4e0', 5) + oval(12, -70, 6, 9, '#d8d4e0') + fill('M-9-37Q-14-30-4-30T2-38Z', '#e8e4f0') + word(-4, -11, 13, '#a35d2b', 'TEA'),
  },
  Ge: {
    from: 'cameras that see body heat',
    label: 'heat cameras',
    art: rect(-30, -64, 60, 50, '#1b1727', 6) + rect(-25, -59, 50, 40, '#3a1fa0', 2) + fill('M-15-19Q-15-36 0-36T15-19Z', '#ff4f64') + fill('M-9-19Q-9-31 0-31T9-19Z', '#ff9a2e') + disc(0, -45, 9, '#ff9a2e') + disc(0, -45, 5, '#ffe13a') + rect(-8, -14, 16, 14, '#4a4557', 2),
  },
  As: {
    from: 'the poison in old murder mysteries',
    label: 'poison',
    art: rect(-7, -70, 14, 9, '#a8713c', 2) + rect(-8, -62, 16, 14, '#6fbf5f') + fill('M-21-40Q-21-49-12-49H12Q21-49 21-40V-5Q21 0 16 0H-16Q-21 0-21-5Z', '#5b9c34') + rect(-16, -40, 32, 32, '#fff6df', 2) + disc(0, -27, 9, '#1b1727') + rect(-5, -21, 10, 8, '#1b1727', 2) + disc(-3.5, -27, 2.5, '#fff6df') + disc(3.5, -27, 2.5, '#fff6df'),
  },
  Se: {
    from: 'Brazil nuts',
    label: 'Brazil nuts',
    art: [[-12, -18, -18], [13, -16, 24], [0, -42, 4]].map(([x, y, a]) => turn(a!, x!, y!, fill(`M${x! - 22} ${y! + 8}Q${x! - 14} ${y! - 24} ${x! + 20} ${y! - 4}Q${x! + 12} ${y! + 16} ${x! - 22} ${y! + 8}Z`, '#7a4a28') + line(`M${x! - 14} ${y! + 3}Q${x! - 4} ${y! - 10} ${x! + 12} ${y! - 3}`, '#b98350', 4))).join(''),
  },
  Br: {
    from: 'old rolls of camera film',
    label: 'camera film',
    art: rect(-2, -48, 36, 38, '#4a3527') + [4, 13, 22].map((x) => rect(x, -45, 5, 5, '#f6dcb4', 1) + rect(x, -18, 5, 5, '#f6dcb4', 1)).join('') + rect(3, -36, 24, 14, '#c98a4b', 1) + rect(-30, -54, 30, 50, '#ffc21f', 4) + rect(-30, -40, 30, 20, '#1b1727') + word(-15, -25, 14, '#fff', '35') + rect(-33, -58, 36, 6, '#1b1727', 2) + rect(-33, -6, 36, 6, '#1b1727', 2),
  },
  Kr: {
    from: 'Superman&rsquo;s home planet. Same name, no relation',
    label: 'Superman’s planet',
    art: disc(0, -35, 25, '#35d07f') + fill('M-23-44Q0-34 23-46L25-36Q0-24-25-35Z', '#8af0b4') + disc(-8, -22, 4, '#1f9e5c') + disc(10, -54, 3, '#1f9e5c') + `<ellipse cx="0" cy="-35" rx="36" ry="9" fill="none" stroke="#ffe98a" stroke-width="3" transform="rotate(-18 0 -35)"/>`,
  },
  Rb: {
    from: 'the clocks inside GPS satellites',
    label: 'GPS satellites',
    art: rect(-36, -46, 22, 18, '#3b74c9', 2) + rect(14, -46, 22, 18, '#3b74c9', 2) + line('M-29-46v18M-21-46v18M21-46v18M29-46v18M-36-37h22M14-37h22', '#9fd0ff', 1.5) + rect(-11, -52, 22, 30, '#e2b93b', 3) + fill('M-9-20Q0-10 9-20Z', '#e8e4f0') + line('M-9-8q9 8 18 0M-15-3q15 13 30 0', '#ffe98a', 3) + line('M0-52V-64', '#d8d4e0', 3) + disc(0, -66, 3, '#ff4f64'),
  },
  Sr: {
    from: 'the red in fireworks',
    label: 'red fireworks',
    art: spokes(14, 0, -40, 10, 28, '#ff3b4e', 4) + spokes(7, 0, -40, 31, 33, '#ffb3bb', 4) + disc(0, -40, 5, '#fff') + line('M0-8V0', '#8d899a', 3),
  },
  Y: {
    from: 'white LED bulbs',
    label: 'LED bulbs',
    art: spokes(9, 0, -44, 28, 34, '#ffe98a', 4) + disc(0, -44, 21, '#fffdf0') + fill('M-13-28H13L10-12H-10Z', '#e4e2ea') + rect(-8, -12, 16, 9, '#8d899a', 2) + rect(-4, -3, 8, 3, '#4a4557', 1) + line('M-12-50Q-8-58 0-58', '#fff0a8', 4),
  },
  Zr: {
    from: 'fake diamonds',
    label: 'fake diamonds',
    art: fill('M-20-56H20L33-36L0 0L-33-36Z', '#bfe9ff') + fill('M-20-56L-11-36H-33ZM20-56L11-36H33ZM-11-36H11L0 0Z', '#eefaff') + word(0, -18, 24, '#3b74c9', '?') + line('M-28-62l-5-5M28-62l5-5M0-62v-8', '#fff', 3),
  },
  Nb: {
    from: 'the big magnet in MRI scanners',
    label: 'MRI scanners',
    art: rect(-34, -66, 68, 62, '#e8e4f0', 16) + disc(0, -37, 22, '#27334a') + disc(0, -37, 17, '#3f5b8a') + rect(-30, -30, 60, 7, '#49c5ff', 3) + disc(-12, -36, 6, '#f2c294') + rect(-6, -39, 26, 9, '#fff', 4) + rect(-8, -23, 16, 23, '#b9b5c4', 2),
  },
  Mo: {
    from: 'good kitchen knives',
    label: 'kitchen knives',
    art: turn(18, 0, -34, fill('M-7-72Q15-54 12-24H-7Z', '#e4e2ea') + line('M8-48Q11-36 10-27', '#fff', 2) + rect(-8, -25, 18, 27, '#2d2a3a', 4) + disc(1, -18, 2, '#d8d4e0') + disc(1, -7, 2, '#d8d4e0')),
  },
  Tc: {
    from: 'hospital body scans',
    label: 'body scans',
    art: screen('<g fill="none" stroke="#7df0ff" stroke-width="3" stroke-linecap="round"><circle cx="0" cy="-52" r="5"/><path d="M0-46V-26M-10-41H10M-8-36H8M-6-31H6M0-26L-7-12M0-26L7-12M-10-41L-14-27M10-41L14-27"/></g>' + disc(5, -33, 4, '#ff4f64')),
  },
  Ru: {
    from: 'the hard drive in a computer',
    label: 'hard drives',
    art: rect(-27, -64, 54, 64, '#8d899a', 6) + disc(0, -38, 22, '#e8e4f0') + ring(0, -38, 15, '#c9c6d1', 2) + disc(0, -38, 6, '#6b6776') + line('M18-8L5-30', '#2d2a3a', 5) + disc(18, -8, 5, '#2d2a3a') + [[-22, -59], [22, -59], [-22, -5]].map(([x, y]) => disc(x!, y!, 2, '#4a4557')).join(''),
  },
  Rh: {
    from: 'car exhaust filters, the part thieves steal',
    label: 'car exhausts',
    art: car('#d93a4e') + [[-30, -50, 5], [-25, -60, 7], [-33, -66, 4]].map(([x, y, r]) => disc(x!, y!, r!, '#b9b5c4')).join(''),
  },
  Pd: {
    from: 'white gold jewellery',
    label: 'white gold',
    art: line('M-24-68Q-22-34 0-28Q22-34 24-68', '#e8e4f0', 4) + fill('M0-28L11-14L0 0L-11-14Z', '#f4f7ff') + fill('M0-28L4-14L0 0L-4-14Z', '#c5d3ea') + line('M14-30l5-5M18-22h7', '#fff', 2.5),
  },
  Ag: {
    from: 'silver medals and fancy spoons',
    label: 'silver medals',
    art: fill('M-18-70H-4L8-36H-5Z', '#3b74c9') + fill('M18-70H4L-8-36H5Z', '#49a5ff') + disc(0, -20, 20, '#b9b5c4') + disc(0, -20, 15, '#e8e4f0') + word(0, -12, 23, '#6b6776', '2'),
  },
  Cd: {
    from: 'the bright yellow in paint boxes',
    label: 'yellow paint',
    art: turn(-14, 0, -30, rect(-13, -60, 26, 8, '#b9b5c4', 2) + fill('M-13-54H13L15-18H-15Z', '#f4f7ff') + rect(-14, -46, 28, 20, '#ffd400') + rect(-7, -18, 14, 9, '#2d2a3a', 2)) + fill('M-12-3Q-6-12 4-7Q16-12 24-4Q28 0 20 0H-8Q-16 0-12-3Z', '#ffd400'),
  },
  In: {
    from: 'every touchscreen',
    label: 'touchscreens',
    art: rect(-28, -66, 50, 62, '#1b1727', 7) + rect(-23, -60, 40, 50, '#49a5ff', 2) + ring(-2, -38, 8, '#fff', 3) + ring(-2, -38, 15, '#cfe8ff', 2) + fill('M-3-39Q1-43 5-39L15-24Q28-22 30-12L34 0H14L4-12Q0-18 6-19Z', '#f2c294'),
  },
  Sn: {
    from: 'tin cans',
    label: 'tin cans',
    art: rect(-21, -58, 42, 58, '#d8d4e0', 5) + oval(0, -58, 21, 5, '#b9b5c4') + rect(-21, -46, 42, 36, '#5b9c34') + word(0, -23, 17, '#fff', 'PEAS') + [-12, 0, 12].map((x) => disc(x, -15, 4, '#a6d026')).join(''),
  },
  Sb: {
    from: 'sofas that are slow to catch fire',
    label: 'fireproof sofas',
    art: rect(-30, -46, 60, 30, '#9a45d6', 9) + rect(-25, -25, 50, 15, '#cf85ea', 5) + line('M0-25V-11', '#9a45d6', 2) + rect(-37, -32, 14, 26, '#b65cf0', 6) + rect(23, -32, 14, 26, '#b65cf0', 6) + line('M-28-5V0M28-5V0', '#6d4a1e', 5) + fill('M0-68Q9-60 7-54Q5-49 0-49T-7-54Q-9-60 0-68Z', '#ff9a2e') + line('M-11-70L11-50', '#fff', 3.5),
  },
  Te: {
    from: 'Romania! It was first found in gold ore near Zlatna',
    label: 'Zlatna, Romania',
    art: fill('M-36 0L-12-38L2-18L12-30L36 0Z', '#5f8a4a') + fill('M-12-38L-20-25L-13-28L-8-22L-4-27Z', '#fff') + disc(-12, -8, 4, '#ffc21f') + disc(6, -10, 5, '#ffc21f') + disc(18, -5, 3, '#ffc21f') + line('M12-30V-70', '#e8e4f0', 3) + rect(13, -70, 7, 16, '#2446d8') + rect(20, -70, 7, 16, '#ffd400') + rect(27, -70, 7, 16, '#d93a4e'),
  },
  I: {
    from: 'the brown liquid for cuts and scratches',
    label: 'cleaning cuts',
    art: rect(-18, -44, 30, 44, '#8a4516', 5) + rect(-10, -58, 14, 15, '#1b1727', 3) + rect(-18, -32, 30, 20, '#fff6df') + fill('M-3-30Q4-21-3-16Q-10-21-3-30Z', '#a8531b') + turn(-35, 20, -14, rect(4, -20, 32, 12, '#f2c294', 6) + rect(14, -20, 12, 12, '#fff6df')),
  },
  Xe: {
    from: 'very bright car headlights',
    label: 'car headlights',
    art: fill('M6-54L36-66V-4L6-18Z', '#dff3ff') + fill('M8-46L36-50V-22L8-26Z', '#fff') + fill('M-30-52Q-4-60 10-50V-22Q-4-12-30-20Q-36-36-30-52Z', '#4a4557') + fill('M-18-48Q0-52 8-46V-26Q0-20-18-24Z', '#bfe9ff') + disc(-4, -36, 7, '#fff'),
  },
  Cs: {
    from: 'the clock that decides how long a second is',
    label: 'atomic clocks',
    art: `<ellipse cx="0" cy="-35" rx="35" ry="12" fill="none" stroke="#ff8ad1" stroke-width="3" transform="rotate(-30 0 -35)"/>` + disc(0, -35, 23, '#3b74c9') + disc(0, -35, 18, '#fff') + spokes(12, 0, -35, 14, 16, '#8d899a', 2) + line('M0-35V-47M0-35L8-30', '#1b1727', 3.5) + disc(29, -53, 4, '#ff8ad1'),
  },
  Ba: {
    from: 'the chalky drink before a stomach X-ray',
    label: 'X-ray drinks',
    art: screen(fill('M1-58V-44Q-16-42-16-26Q-13-12 3-14Q18-18 15-34Q12-44 8-45V-58Z', '#eef6ff') + line('M-6-32Q2-24 8-32', '#a9c4da', 3)),
  },
  La: {
    from: 'good camera lenses',
    label: 'camera lenses',
    art: rect(-14, -60, 28, 14, '#4a4557', 4) + rect(-35, -50, 70, 48, '#2d2a3a', 8) + disc(0, -26, 20, '#8d899a') + disc(0, -26, 15, '#1f3f6b') + disc(0, -26, 8, '#3b74c9') + disc(-5, -32, 4, '#cfe8ff') + rect(21, -44, 9, 6, '#ffd83a', 2),
  },
  Ce: {
    from: 'the spark in a lighter',
    label: 'lighter sparks',
    art: rect(-13, -36, 26, 36, '#d93a4e', 4) + rect(-13, -46, 26, 11, '#c9c6d1', 2) + disc(-7, -49, 6, '#6b6776') + fill('M5-74Q15-62 12-54Q10-47 5-47T-2-54Q-3-62 5-74Z', '#ff9a2e') + fill('M5-62Q9-56 8-52Q7-48 5-48T2-52Q1-56 5-62Z', '#ffe13a') + line('M-16-56l-6-5M-18-49h-8M-14-62l-2-7', '#ffe13a', 3),
  },
  Pr: {
    from: 'the goggles glass-blowers wear',
    label: 'work goggles',
    art: line('M-34-34H34', '#4a4557', 7) + [-16, 16].map((x) => disc(x, -32, 17, '#6d4a1e') + disc(x, -32, 12, '#9a7bd6') + line(`M${x - 6}-35q2-5 7-5`, '#e4d8ff', 3)).join('') + line('M-3-34h6', '#6d4a1e', 6),
  },
  Nd: {
    from: 'the tiny strong magnets in headphones',
    label: 'headphones',
    art: line('M-25-30Q-27-66 0-66T25-30', '#2d2a3a', 7) + line('M-21-44Q-18-60 0-60', '#6b6776', 2.5) + rect(-35, -36, 17, 32, '#ff5a4f', 8) + rect(18, -36, 17, 32, '#ff5a4f', 8) + rect(-22, -33, 7, 26, '#2d2a3a', 3) + rect(15, -33, 7, 26, '#2d2a3a', 3),
  },
  Pm: {
    from: 'glowing switches in the Apollo Moon lander',
    label: 'Moon lander',
    art: rect(-14, -66, 28, 24, '#d8d4e0', 6) + fill('M-9-60L-2-58V-50H-9ZM9-60L2-58V-50H9Z', '#27334a') + fill('M-19-42H19L23-22H-23Z', '#e2b93b') + line('M-19-38L-32-3M19-38L32-3M-20-22L-29-10M20-22L29-10', '#b9b5c4', 3.5) + line('M-37-1H-26M26-1H37', '#b9b5c4', 4) + fill('M-7-22H7L11-12H-11Z', '#6b6776') + disc(0, -33, 4, '#7dff8a'),
  },
  Sm: {
    from: 'the pickups of some electric guitars',
    label: 'electric guitars',
    art: turn(24, 0, -34, rect(-4, -72, 8, 46, '#a8713c') + rect(-6, -80, 12, 13, '#2d2a3a', 3) + fill('M-12-30Q-22-28-16-18Q-26-4-12 2Q0 6 12 2Q26-4 16-18Q22-32 11-28Q4-22-4-25Z', '#d93a4e') + rect(-8, -20, 16, 4, '#fff', 1) + rect(-8, -11, 16, 4, '#fff', 1) + line('M-1.500-70V-4M1.500-70V-4', '#f4f1e6', 0.8)),
  },
  Eu: {
    from: 'the glow of euro notes under UV light',
    label: 'glowing euros',
    art: rect(-36, -54, 72, 42, '#2a1a78', 3) + `<rect x="-32" y="-50" width="64" height="34" rx="2" fill="none" stroke="#6a4cf0" stroke-width="2"/>` + spokes(12, -14, -33, 11, 12, '#ffe13a', 4) + line('M25-40Q12-45 11-33Q12-21 25-26M6-35.500H19M6-30.500H18', '#7dff8a', 3.5) + line('M-28-44l5 3M4-22l5-3M27-46l3 4', '#ff4f64', 2.5),
  },
  Gd: {
    from: 'the injection before an MRI scan',
    label: 'scan injections',
    art: turn(40, 0, -34, rect(-10, -54, 20, 36, '#e8f6ff', 3) + rect(-10, -40, 20, 22, '#b65cf0', 2) + line('M-5-48h6M-5-38h6M-5-28h6', '#8d899a', 2) + rect(-3, -68, 6, 16, '#8d899a') + rect(-10, -72, 20, 5, '#8d899a', 2) + rect(-14, -56, 28, 4, '#8d899a', 2) + rect(-4, -18, 8, 6, '#8d899a') + line('M0-12V4', '#d8d4e0', 2.5)),
  },
  Tb: {
    from: 'the green part of the light in energy-saving lamps',
    label: 'eco lamps',
    art: line('M-14-26V-58Q-14-66-8-66T-2-58V-26M2-26V-58Q2-66 8-66T14-58V-26', '#b5ffc4', 8) + line('M-15-30V-56M1-30V-56', '#f2fff4', 2.5) + fill('M-18-28H18L13-12H-13Z', '#f4f7ff') + rect(-8, -12, 16, 12, '#8d899a', 2) + line('M-8-6H8', '#d8d4e0', 2),
  },
  Dy: {
    from: 'the motors of electric cars',
    label: 'electric cars',
    art: car('#2fb46a') + fill('M4-72L-8-56H0L-4-46L9-61H1Z', '#ffe13a'),
  },
  Ho: {
    from: 'the laser that breaks up kidney stones',
    label: 'kidney stones',
    art: fill('M-4-64Q22-68 24-36Q24-4 0-4Q-14-6-10-20Q-2-32-10-42Q-18-60-4-64Z', '#c2524a') + fill('M2-56Q15-56 16-38', '#e0827a') + disc(4, -32, 7, '#f6dcb4') + line('M-36-32H-6', '#49f0ff', 4) + line('M-2-40l-4-6M-2-24l-4 6', '#fff', 2.5) + rect(-38, -37, 10, 10, '#2d2a3a', 2),
  },
  Er: {
    from: 'the internet cables under the sea',
    label: 'undersea internet',
    art: rect(-36, -60, 72, 60, '#1f6fb5', 8) + line('M-32-52q7-6 14 0t14 0t14 0t14 0t8-2', '#9fd8ff', 3) + fill('M-36-8Q-10-18 10-10T36-12V-8Q36 0 28 0H-28Q-36 0-36-8Z', '#e8c48a') + line('M-36-14Q-10-24 10-16T36-18', '#ffd83a', 5) + fill('M-12-36Q0-46 12-36L20-42V-28L12-34Q0-24-12-36Z', '#ff8a5a') + disc(-5, -37, 1.8, '#1b1727'),
  },
  Tm: {
    from: 'small X-ray machines you can carry',
    label: 'carry-on X-rays',
    art: line('M-10-46V-56H10V-46', '#4a4557', 5) + rect(-32, -46, 64, 44, '#f2c230', 6) + rect(-24, -38, 48, 28, '#2d2a3a', 3) + word(0, -18, 18, '#7df0ff', 'X-RAY') + rect(-28, -6, 8, 6, '#4a4557', 1) + rect(20, -6, 8, 6, '#4a4557', 1),
  },
  Yb: {
    from: 'lasers that cut through steel',
    label: 'cutting lasers',
    art: rect(-10, -70, 20, 22, '#4a4557', 3) + fill('M-10-48H10L4-36H-4Z', '#8d899a') + line('M0-36V-12', '#ff3b4e', 4) + rect(-34, -12, 30, 10, '#b9b5c4') + rect(4, -12, 30, 10, '#b9b5c4') + line('M-6-16l-9-8M6-16l9-8M-3-20l-4-12M4-20l5-11', '#ffd83a', 3),
  },
  Lu: {
    from: 'the scanners that hunt for cancer',
    label: 'PET scans',
    art: screen(oval(0, -35, 18, 22, '#3a1fa0') + line('M0-56V-14M-11-48Q-4-42-11-36T-10-22M11-48Q4-42 11-36T10-22', '#6a4cf0', 2.5) + disc(7, -42, 6, '#ff4f64') + disc(7, -42, 3, '#ffe13a') + disc(-8, -28, 4, '#35d07f')),
  },
  Hf: {
    from: 'the reactors of nuclear submarines',
    label: 'submarines',
    art: line('M2-44V-62H10', '#8d899a', 4) + rect(-10, -46, 22, 18, '#5a6b84', 4) + rect(-32, -32, 64, 26, '#4a5a72', 13) + line('M-35-30V-8', '#e2b93b', 5) + [-12, 3, 18].map((x) => disc(x, -20, 4.5, '#ffe98a')).join('') + line('M-30-2q6-5 12 0t12 0t12 0t12 0', '#49a5ff', 3),
  },
  Ta: {
    from: 'tiny parts inside every laptop',
    label: 'laptop parts',
    art: rect(-28, -54, 56, 40, '#2d2a3a', 5) + rect(-23, -49, 46, 30, '#1f7a4c', 1) + line('M-18-42H-4V-28H12M-12-24V-34M18-44V-30', '#8fe0b0', 2) + [[-15, -46], [1, -42], [9, -32]].map(([x, y]) => rect(x!, y!, 10, 7, '#ffc21f', 1)).join('') + fill('M-28-14H28L37-4Q37 0 33 0H-33Q-37 0-37-4Z', '#b9b5c4') + rect(-9, -9, 18, 4, '#8d899a', 1),
  },
  W: {
    from: 'darts, and the wire in old light bulbs',
    label: 'darts',
    art: disc(-5, -33, 30, '#1b1727') + disc(-5, -33, 24, '#f6ecd2') + disc(-5, -33, 18, '#d93a4e') + disc(-5, -33, 12, '#f6ecd2') + disc(-5, -33, 6, '#5b9c34') + line('M-4-34L20-58', '#8d899a', 4) + fill('M18-56L24-74L30-68L36-62L20-54Z', '#49a5ff'),
  },
  Re: {
    from: 'jet engines',
    label: 'jet engines',
    art: disc(0, -35, 33, '#d8d4e0') + disc(0, -35, 27, '#2d2a3a') + Array.from({ length: 12 }, (_, i) => turn(i * 30, 0, -35, fill('M0-35Q7-48 2-61L-4-60Q0-48 0-35Z', '#b9b5c4'))).join('') + disc(0, -35, 7, '#f4f7ff') + line('M0-35q5-3 3 3', '#2d2a3a', 2),
  },
  Os: {
    from: 'the tips of fancy fountain pens',
    label: 'fountain pens',
    art: turn(35, 0, -34, rect(-7, -76, 14, 46, '#1f3f8a', 6) + rect(-7, -38, 14, 6, '#e2b93b') + fill('M-7-32H7L0-6Z', '#e2b93b') + line('M0-24V-8', '#8a6412', 1.5) + disc(0, -24, 1.8, '#8a6412') + rect(4, -72, 4, 26, '#e2b93b', 2)) + line('M-26-2q8-8 14-2t14-1', '#7f9bff', 3),
  },
  Ir: {
    from: 'the asteroid that ended the dinosaurs',
    label: 'the dino asteroid',
    art: fill('M34-78L2-56Q0-44 12-42Z', '#ff9a2e') + fill('M28-70L6-55Q6-47 13-47Z', '#ffe13a') + disc(7, -50, 8, '#8a6b52') + disc(5, -52, 2, '#5f4836') + fill('M-36-2Q-34-20-18-20Q-8-20-7-30Q-6-40 3-39Q10-38 7-32Q1-32 1-24Q2-8-6-5V0H-12V-5H-22V0H-28V-5Q-32-5-36-2Z', '#5b9c34') + disc(2, -35, 1.5, '#1b1727') + line('M-24-22l3-5M-18-23l3-5', '#3f7d1f', 3),
  },
  Pt: {
    from: 'very expensive wedding rings',
    label: 'wedding rings',
    art: ring(-11, -20, 16, '#e8ecf5', 6) + ring(12, -20, 16, '#c9d0e2', 6) + fill('M-20-52H-2L3-45L-11-34L-25-45Z', '#bfefff') + fill('M-20-52L-16-45H-25ZM-2-52L-6-45H3ZM-16-45H-6L-11-34Z', '#f2fdff') + line('M-27-57l-4-4M5-57l4-4M-11-58v-6', '#fff', 2.5),
  },
  Au: {
    from: 'gold bars and gold teeth',
    label: 'gold bars',
    art: [[-18, 0], [18, 0], [0, -21]].map(([x, y]) => fill(`M${x! - 18} ${y}L${x! - 12} ${y! - 19}H${x! + 12}L${x! + 18} ${y}Z`, '#f2b51f') + fill(`M${x! - 12} ${y! - 19}H${x! + 12}L${x! + 8} ${y! - 14}H${x! - 8}Z`, '#ffe98a')).join('') + line('M-22-46l-5-5M22-46l5-5M0-48v-8', '#ffe98a', 3),
  },
  Hg: {
    from: 'old thermometers',
    label: 'old thermometers',
    art: turn(18, 0, -34, rect(-8, -72, 16, 58, '#e8f6ff', 8) + disc(0, -9, 12, '#e8f6ff') + disc(0, -9, 8, '#a9a4ba') + rect(-3, -48, 6, 38, '#a9a4ba', 2) + line('M4-60h4M4-52h4M4-44h4M4-36h4M4-28h4', '#6b6776', 2)),
  },
  Tl: {
    from: 'the poison in an Agatha Christie story',
    label: 'detective stories',
    art: rect(-30, -60, 42, 56, '#7a2436', 3) + rect(-30, -10, 42, 6, '#f6ecd2') + line('M-24-60V-11', '#4f1321', 3) + word(-5, -30, 28, '#ffe98a', '?') + ring(16, -26, 12, '#d8d4e0', 5) + disc(16, -26, 9, '#bfe9ff') + line('M25-16L35-4', '#6d4a1e', 7),
  },
  Pb: {
    from: 'the heavy battery in a car',
    label: 'car batteries',
    art: rect(-24, -54, 10, 8, '#d93a4e', 2) + rect(14, -54, 10, 8, '#3b74c9', 2) + rect(-32, -47, 64, 45, '#2d2a3a', 4) + rect(-32, -47, 64, 11, '#4a4557', 4) + word(-16, -12, 26, '#ff5a4f', '+') + word(16, -12, 26, '#7fb4ff', '-') + rect(-30, -3, 60, 3, '#1b1727'),
  },
  Bi: {
    from: 'those rainbow-coloured crystals',
    label: 'rainbow crystals',
    art: [['#e85aa0', 27], ['#b65cf0', 22], ['#3b8df0', 17], ['#2fc6a8', 12], ['#ffd83a', 7]].map(([c, r], i) => `<rect x="${-Number(r) + i * 1.5}" y="${-33 - Number(r) - i * 1.5}" width="${Number(r) * 2}" height="${Number(r) * 2}" fill="${c}" stroke="#1b1727" stroke-opacity=".35" stroke-width="1.5"/>`).join('') + rect(-34, -14, 20, 14, '#3b8df0') + rect(-30, -10, 12, 10, '#ffd83a') + rect(14, -12, 18, 12, '#e85aa0') + rect(18, -8, 10, 8, '#2fc6a8'),
  },
  Po: {
    lead: 'You know its name from', from: 'Poland, the country Marie Curie came from',
    label: 'Poland',
    art: pin(fill('M-18-44H18A18 18 0 0 1-18-44Z', '#e0314a'), '#3b74c9'),
  },
  At: {
    lead: 'You nearly knew it as', from: '&quot;dor&quot;, the name a Romanian physicist, Horia Hulubei, wanted',
    label: 'nearly “dor”',
    art: fill('M0-2Q-34-26-33-48Q-30-66-14-64Q-4-62 0-52Q4-62 14-64Q30-66 33-48Q34-26 0-2Z', '#ff4f64') + line('M-24-50Q-22-57-15-57', '#ffb3bb', 4) + word(0, -27, 26, '#fff', 'dor'),
  },
  Rn: {
    from: 'the gas people test for in basements',
    label: 'basements',
    art: fill('M0-70L34-42H-34Z', '#d93a4e') + rect(-27, -43, 54, 25, '#fff6df') + rect(-18, -37, 11, 11, '#9fd8ff', 1) + rect(6, -37, 12, 19, '#8a5a33', 1) + rect(-36, -18, 72, 18, '#6d4a2e', 2) + rect(-27, -18, 54, 13, '#3a2a1e') + line('M-16-6q-4-5 0-10M0-6q-4-5 0-10M16-6q-4-5 0-10', '#8aff5a', 3.5),
  },
  Fr: {
    lead: 'You nearly knew it as', from: '&quot;moldavium&quot;, another name Horia Hulubei wanted',
    label: 'nearly moldavium',
    art: line('M-12-40Q-34-42-30-66M12-40Q34-42 30-66', '#f4e8cf', 7) + fill('M-17-44Q0-54 17-44Q20-28 11-10Q8 0 0 0T-11-10Q-20-28-17-44Z', '#6d4a2e') + fill('M-18-38L-32-32L-17-28ZM18-38L32-32L17-28Z', '#6d4a2e') + oval(0, -9, 9, 7, '#a8794f') + disc(-3, -9, 1.5, '#2d1a0e') + disc(3, -9, 1.5, '#2d1a0e') + disc(-8, -30, 2.5, '#fff') + disc(8, -30, 2.5, '#fff') + fill('M0-72L3-64L11-64L5-59L7-51L0-56L-7-51L-5-59L-11-64L-3-64Z', '#ffd83a'),
  },
  Ra: {
    from: 'glowing watches from 100 years ago',
    label: 'glowing watches',
    art: rect(-11, -72, 22, 72, '#6d4a1e', 4) + disc(0, -36, 25, '#b9b5c4') + disc(0, -36, 20, '#10161a') + spokes(12, 0, -36, 14, 17, '#8dff6a', 3) + line('M0-36V-49M0-36L9-31', '#8dff6a', 3.5) + rect(24, -39, 6, 6, '#b9b5c4', 1),
  },
  Ac: {
    from: 'new cancer treatments',
    label: 'cancer treatments',
    art: line('M-16 0H16M0 0V-72H18', '#b9b5c4', 4) + fill('M8-66H30V-34Q30-26 19-26T8-34Z', '#e8f6ff') + fill('M8-52H30V-34Q30-26 19-26T8-34Z', '#7df0c0') + line('M19-26V-14Q19-6 8-6', '#7df0c0', 2.5) + fill('M-22-60Q-34-60-32-48Q-30-38-20-32Q-10-38-8-48Q-6-60-18-60Q-20-58-20-56Q-20-58-22-60Z', '#ff8fc4'),
  },
  Th: {
    from: 'old camping lanterns',
    label: 'camping lanterns',
    art: line('M-14-58Q0-80 14-58', '#8d899a', 3) + fill('M-15-58H15L10-66H-10Z', '#3f7d1f') + rect(-16, -58, 32, 34, '#fff8d0', 4) + fill('M-7-28Q-9-50 0-52Q9-50 7-28Z', '#fff') + spokes(8, 0, -40, 15, 20, '#ffe13a', 2.5) + line('M-16-58V-24M16-58V-24', '#8d899a', 3) + rect(-18, -25, 36, 7, '#8d899a', 2) + fill('M-20-18H20V-4Q20 0 16 0H-16Q-20 0-20-4Z', '#3f7d1f'),
  },
  Pa: {
    from: 'very old mud on the sea floor. Only scientists use it',
    label: 'sea-floor mud',
    art: rect(-34, -64, 68, 64, '#1f6fb5', 6) + line('M-30-56q7-6 14 0t14 0t14 0t14 0', '#9fd8ff', 3) + rect(-34, -32, 68, 11, '#c9a06a') + rect(-34, -22, 68, 11, '#a37a4b') + fill('M-34-11H34V-6Q34 0 28 0H-28Q-34 0-34-6Z', '#6d4a2e') + rect(-5, -50, 10, 46, '#e8f6ff', 2) + rect(-3, -32, 6, 10, '#c9a06a') + rect(-3, -22, 6, 10, '#a37a4b') + rect(-3, -12, 6, 7, '#6d4a2e'),
  },
  U: {
    from: 'nuclear power plants',
    label: 'power plants',
    art: disc(-10, -62, 8, '#f4f7ff') + disc(2, -67, 9, '#fff') + disc(13, -61, 7, '#f4f7ff') + fill('M-28 0Q-12-28-20-54H20Q12-28 28 0Z', '#c9c6d1') + fill('M-28 0Q-12-28-20-54H-8Q-4-28-12 0Z', '#e8e4f0') + disc(4, -22, 10, '#ffd83a') + [0, 120, 240].map((a) => turn(a, 4, -22, fill('M4-22L0-30Q4-32 8-30Z', '#1b1727'))).join('') + disc(4, -22, 2, '#1b1727'),
  },
  Np: {
    lead: 'You know its name from', from: 'the planet Neptune',
    label: 'Neptune',
    art: disc(0, -35, 28, '#3565f0') + fill('M-27-44Q0-36 26-46L28-38Q0-28-28-37Z', '#5f8cff') + fill('M-25-22Q0-16 25-22L21-16Q0-8-20-16Z', '#5f8cff') + oval(-8, -30, 7, 3.5, '#1f3fb0') + line('M-18-50Q-12-57-4-58', '#b4c9ff', 3),
  },
  Pu: {
    from: 'the power supply of the Mars rovers',
    label: 'Mars rovers',
    art: fill('M-37-4Q-10-12 10-6T37-5V0H-37Z', '#d9683a') + line('M-10-36V-62', '#d8d4e0', 4) + rect(-20, -70, 20, 11, '#f4f7ff', 3) + disc(-14, -64.5, 3, '#1b1727') + disc(-6, -64.5, 3, '#1b1727') + rect(-24, -38, 46, 15, '#e8e4f0', 3) + fill('M22-38L35-48V-32L22-26Z', '#8d899a') + line('M-22-20H22', '#b9b5c4', 4) + [-22, 0, 22].map((x) => disc(x, -12, 9, '#2d2a3a') + disc(x, -12, 4, '#8d899a')).join(''),
  },
  Am: {
    from: 'smoke detectors on the ceiling',
    label: 'smoke detectors',
    art: disc(0, -44, 28, '#f4f7ff') + ring(0, -44, 19, '#c9c6d1', 3) + spokes(16, 0, -44, 12, 15, '#b9b5c4', 3) + disc(0, -44, 7, '#e4e2ea') + disc(14, -58, 3.5, '#ff3b4e') + line('M-12-2q-6-6 0-12M2-2q-6-6 0-12M16-2q-6-6 0-12', '#a9a4ba', 4),
  },
  Cm: {
    lead: 'You know its name from', from: 'Marie and Pierre Curie',
    label: 'the Curies',
    art: person(disc(0, -62, 8, '#5a3a28') + oval(0, -47, 18, 17, '#5a3a28'), fill('M-14-44Q-12-60 0-58Q12-60 14-44Q6-54 0-54T-14-44Z', '#5a3a28') + line('M-4-34q4 3 8 0', '#8a4a3a', 2), '#2d2a3a') + fill('M18-22H26V-14L33-2Q34 0 31 0H13Q10 0 11-2L18-14Z', '#8dff6a') + rect(17, -25, 10, 4, '#e8f6ff', 1),
  },
  Bk: {
    lead: 'You know its name from', from: 'Berkeley, the university town in California',
    label: 'Berkeley',
    art: fill('M0-76L12-56H-12Z', '#8fae9c') + rect(-12, -57, 24, 57, '#e8dcc0') + rect(-9, -54, 4, 10, '#4a4557', 2) + rect(-2, -54, 4, 10, '#4a4557', 2) + rect(5, -54, 4, 10, '#4a4557', 2) + disc(0, -34, 7, '#fff') + line('M0-34V-39M0-34H4', '#1b1727', 2) + disc(-22, -8, 9, '#5b9c34') + disc(22, -9, 10, '#6fae3c'),
  },
  Cf: {
    lead: 'You know its name from', from: 'California',
    label: 'California',
    art: disc(12, -42, 18, '#ffc21f') + line('M-12 0Q-4-24-10-50', '#8a5a33', 7) + line('M-10-50Q-24-62-34-48M-10-50Q-22-72-32-66M-10-50Q-6-72 6-70M-10-50Q6-60 14-46', '#2fa35a', 6) + fill('M-36 0Q-12-10 12-4T36-5V0Z', '#f6dcb4'),
  },
  Es: {
    lead: 'You know its name from', from: 'Albert Einstein',
    label: 'Albert Einstein',
    art: person(fill('M-14-34L-28-34L-20-42L-32-50L-20-54L-24-68L-10-62L-2-74L6-62L20-70L19-56L32-52L21-43L28-35L14-34Z', '#f1f1f7'), fill('M-10-35Q0-42 10-35Q5-31 0-34Q-5-31-10-35Z', '#e4e2ea') + line('M-9-50q4-3 7 0M2-50q4-3 7 0', '#c9c6d1', 2.5), '#6d5a48'),
  },
  Fm: {
    lead: 'You know its name from', from: 'Enrico Fermi, who built the first nuclear reactor',
    label: 'Enrico Fermi',
    art: [0, 1, 2, 3].map((r) => Array.from({ length: 6 - r }, (_, i) => rect(-33 + r * 5.5 + i * 11, -14 - r * 14, 10, 13, (r + i) % 2 ? '#4a4557' : '#6b6776', 1) + disc(-28 + r * 5.5 + i * 11, -7.5 - r * 14, 2.5, '#8dff6a')).join('')).join('') + line('M0-56V-72M-5-72H5', '#ffc21f', 3.5),
  },
  Md: {
    lead: 'You know its name from', from: 'Dmitri Mendeleev, who drew up this table',
    label: 'Mendeleev',
    art: person(fill('M-18-30Q-24-62 0-62Q24-62 18-30Z', '#a8937a'), fill('M-14-40Q-18-8 0-4Q18-8 14-40Q8-32 0-35Q-8-32-14-40Z', '#bfab92') + fill('M-14-44Q-13-59 0-58Q13-59 14-44Q8-53 0-53T-14-44Z', '#a8937a') + line('M-4-32q4 2 8 0', '#8a5a50', 2)),
  },
  No: {
    lead: 'You know its name from', from: 'the Nobel Prize',
    label: 'the Nobel Prize',
    art: disc(0, -35, 30, '#d99b12') + disc(0, -35, 25, '#ffcf3f') + fill('M-9-14Q-9-22-3-24Q-10-32-8-42Q-4-54 6-50Q12-46 10-38L13-32L9-30Q9-24 4-24Q10-20 11-14Z', '#c98a0c') + line('M-18-48Q-14-55-7-57', '#fff0b0', 3),
  },
  Lr: {
    lead: 'You know its name from', from: 'Ernest Lawrence, who invented a machine that smashes atoms',
    label: 'the atom smasher',
    art: disc(0, -35, 32, '#8d899a') + fill('M-3-62A27 27 0 0 0-3-8ZM3-62A27 27 0 0 1 3-8Z', '#2d3a5a') + line('M0-35q5-5 8 1q1 9-9 10q-13-1-12-13q3-14 17-13q17 4 15 20', '#49f0ff', 3) + disc(19, -30, 4, '#ffe13a'),
  },
  Rf: {
    lead: 'You know its name from', from: 'Ernest Rutherford, who found the middle of the atom',
    label: 'Rutherford',
    art: atom('#9fd0ff') + disc(-27, -51, 3.5, '#ffd83a') + disc(27, -51, 3.5, '#ffd83a') + disc(0, -4, 3.5, '#ffd83a'),
  },
  Db: {
    lead: 'You know its name from', from: 'Dubna, a town of scientists near Moscow',
    label: 'Dubna',
    art: pin([0, 60, 120].map((a) => turn(a, 0, -44, `<ellipse cx="0" cy="-44" rx="14" ry="5" fill="none" stroke="#3b74c9" stroke-width="2"/>`)).join('') + disc(0, -44, 3.5, '#d93a4e'), '#5b9c34'),
  },
  Sg: {
    lead: 'You know its name from', from: 'Glenn Seaborg, who helped find ten elements',
    label: 'Glenn Seaborg',
    art: rect(-18, -68, 46, 52, '#4c6b8a', 4) + rect(-24, -60, 46, 52, '#6f9cc9', 4) + rect(-30, -52, 46, 52, '#ffd83a', 4) + word(-7, -14, 32, '#8a5a08', '10'),
  },
  Bh: {
    lead: 'You know its name from', from: 'Niels Bohr, who drew atoms like little solar systems',
    label: 'Niels Bohr',
    art: ring(0, -35, 31, '#9fd0ff', 2.5) + ring(0, -35, 20, '#9fd0ff', 2.5) + disc(0, -35, 8, '#ff5a4f') + disc(20, -35, 4.5, '#ffd83a') + disc(-20, -35, 4.5, '#ffd83a') + disc(-22, -57, 4.5, '#7dff8a') + disc(22, -13, 4.5, '#7dff8a') + disc(0, -4, 4.5, '#7dff8a'),
  },
  Hs: {
    lead: 'You know its name from', from: 'Hesse, the German state where it was made',
    label: 'Hesse, Germany',
    art: pin(fill('M-18-44A18 18 0 0 1 18-44Z', '#e0314a'), '#2d2a3a'),
  },
  Mt: {
    lead: 'You know its name from', from: 'Lise Meitner, who explained how atoms split',
    label: 'Lise Meitner',
    art: disc(-17, -35, 15, '#ff8a5a') + disc(17, -35, 15, '#ff8a5a') + [[-22, -40], [-12, -32], [-20, -28], [12, -40], [22, -32], [14, -28]].map(([x, y]) => disc(x!, y!, 4.5, '#d93a4e')).join('') + fill('M0-62L5-44L-3-36L4-28L0-8L-5-26L2-35L-5-44Z', '#ffe13a') + line('M-30-58l-5-6M30-58l5-6M-30-12l-5 6M30-12l5 6', '#fff', 3),
  },
  Ds: {
    lead: 'You know its name from', from: 'Darmstadt, the German city where it was made',
    label: 'Darmstadt',
    art: line('M-24-30V0M24-30V0', '#8d899a', 5) + rect(-37, -62, 74, 34, '#1b1727', 4) + rect(-35, -60, 70, 30, '#ffd400', 3) + word(0, -39, 16, '#1b1727', 'Darmstadt'),
  },
  Rg: {
    lead: 'You know its name from', from: 'Wilhelm Röntgen, who discovered X-rays',
    label: 'X-rays',
    art: screen('<g fill="none" stroke="#e4f4ff" stroke-linecap="round"><path stroke-width="4" d="M0-12V-24M-9-36V-50M-3-37V-55M4-37V-54M11-35V-48M-10-26L-18-34"/><path stroke-width="7" d="M-6-28L6-28"/><path stroke-width="2.5" d="M-8-30L-9-36M-3-30V-37M3-30L4-37M7-30L11-35"/></g>' + line('M1-46H7', '#ffd83a', 4)),
  },
  Cn: {
    lead: 'You know its name from', from: 'Copernicus, who said we go around the Sun',
    label: 'Copernicus',
    art: `<ellipse cx="0" cy="-35" rx="35" ry="20" fill="none" stroke="#8d9cc9" stroke-width="2.5" stroke-dasharray="5 4"/>` + spokes(10, -4, -35, 16, 20, '#ff9a2e', 4) + disc(-4, -35, 13, '#ffd83a') + disc(27, -21, 8, '#3b8df0') + fill('M22-24Q27-28 30-23Q27-17 23-19Z', '#5fae1c'),
  },
  Nh: {
    lead: 'You know its name from', from: 'Nihon, which is Japanese for Japan',
    label: 'Japan',
    art: line('M-30 0V-70', '#b9b5c4', 4) + disc(-30, -71, 3.5, '#e2b93b') + rect(-28, -68, 62, 42, '#fff', 1) + disc(3, -47, 12, '#d9223e'),
  },
  Fl: {
    lead: 'You know its name from', from: 'the Flerov lab in Dubna',
    label: 'a lab in Dubna',
    art: rect(-26, -6, 50, 6, '#4a4557', 3) + line('M-6-6Q26-8 20-32Q16-42 6-44', '#b9b5c4', 7) + rect(-20, -22, 26, 5, '#4a4557', 2) + turn(-22, -4, -44, rect(-11, -68, 14, 38, '#f4f7ff', 3) + rect(-9, -76, 10, 10, '#4a4557', 2) + rect(-8, -31, 8, 8, '#8d899a', 1)) + disc(6, -44, 5, '#d93a4e'),
  },
  Mc: {
    lead: 'You know its name from', from: 'the Moscow region, where it was made',
    label: 'Moscow',
    art: rect(-13, -34, 26, 34, '#d93a4e') + rect(-4, -14, 8, 14, '#4f1321', 4) + rect(-16, -37, 32, 5, '#fff6df', 1) + fill('M-14-37Q-28-50-10-60Q-3-64 0-74Q3-64 10-60Q28-50 14-37Z', '#3b8df0') + fill('M-6-37Q-14-50-4-60Q-1-64 0-74Q1-64 4-60Q14-50 6-37Z', '#ffd83a') + line('M0-74V-80', '#ffd83a', 2.5),
  },
  Lv: {
    lead: 'You know its name from', from: 'the Livermore lab in California',
    label: 'Livermore lab',
    art: line('M-20-28V0M20-28V0', '#8d899a', 5) + rect(-37, -62, 74, 36, '#fff', 5) + rect(-34, -59, 68, 30, '#1f8a4c', 3) + word(0, -42, 14, '#fff', 'Livermore') + line('M-8-34H8M4-38l5 4l-5 4', '#fff', 2.5),
  },
  Ts: {
    lead: 'You know its name from', from: 'Tennessee, the home of country music',
    label: 'Tennessee',
    art: fill('M-20-26Q-22-58-10-56Q0-46 10-56Q22-58 20-26Z', '#a8713c') + rect(-20, -32, 40, 7, '#4f2f14') + fill('M-37-30Q-30-14 0-14T37-30Q34-8 0-6T-37-30Z', '#c2874b') + disc(0, -28.5, 3, '#ffd83a'),
  },
  Og: {
    lead: 'You know its name from', from: 'Yuri Oganessian, who hunts for new elements',
    label: 'Yuri Oganessian',
    art: rect(-30, -24, 60, 24, '#ff8fc4', 5) + fill('M-30-20Q-25-10-20-18T-10-18T0-18T10-18T20-18T30-20V-25H-30Z', '#fff') + rect(-20, -44, 40, 20, '#ffd0e6', 4) + word(0, -28, 17, '#d9223e', '118') + line('M0-44V-58', '#49a5ff', 5) + fill('M0-74Q6-66 4-62Q2-58 0-58T-4-62Q-6-66 0-74Z', '#ffb52e'),
  },
};

export const leadOf = (thing: Thing): string => thing.lead ?? 'You know it from';
