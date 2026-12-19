import { type Brush, eyes, line, mouth } from './character';

const path = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const face = (b: Brush, y: number, style: Parameters<typeof eyes>[0], expression: Parameters<typeof mouth>[0]) =>
  `<g transform="translate(0 ${y})">${eyes(style, 0.45, b)}${mouth(expression, b)}</g>`;
const crust = '#c56a2a';
const butter = '#ffe299';
const leaf = '#589b36';
const sprinkles = line('M-42-34l6 4M20-58l5 4M40-19l7-1', '#fff1cc', 5) +
  line('M-27-55l-4 5M33-38l5-4M-47-10l4 4', '#ffcc27', 5);

export const snacks = {
  donut: (b: Brush) =>
    dot(0, -13, 61, crust) + dot(0, -16, 57, b.base) +
    line('M-52-12Q-49 14-29 23', b.light, 6) + sprinkles +
    eyes('odd', -0.5, b) + dot(0, -2, 17, crust) + dot(0, 1, 13, '#241931') +
    line('M33 8l5 4M-13 22l-5 5', '#fff1cc', 5),

  toast: (b: Brush) =>
    path('M-49 45V-27C-84-50-47-79 0-79S84-50 49-27V45Z', crust) +
    path('M-42 38V-31C-75-52-38-70 0-70S75-52 42-31V38Z', butter) +
    path('M-34 25Q-26 13-38-5C-50-50-31-55 0-55Q49-60 33-11Q46 35 17 26Q8 15-34 25', b.base) +
    face(b, 10, 'glasses', 'tooth'),

  pizza: (b: Brush) =>
    path('M-67-58Q0-87 67-58L5 46Q0 53-5 46Z', butter) +
    path('M-57-52Q0-74 57-52L0 40Z', b.base) +
    line('M-62-58Q0-87 62-58', crust, 18) + line('M-55-62Q-30-71-15-69', butter, 4) +
    dot(-38, -44, 9, '#e94845') + dot(31, -30, 8, '#e94845') + dot(-2, 16, 8, '#e94845') +
    face(b, 3, 'pair', 'tongue'),

  popsicle: (b: Brush) =>
    line('M0 10V45', butter, 20) +
    path('M-42 13V-42Q-42-82 0-82T42-42V13Q42 22 32 22H-32Q-42 22-42 13Z', b.base) +
    line('M-30-25V4M-30-45Q-28-63-14-67', b.light, 6) +
    line('M28 15V31', b.base, 11) + face(b, 4, 'cyclops', 'grin'),

  avocado: (b: Brush) =>
    path('M-34-51C-26-96 26-96 34-51C38-32 58-19 55 6C49 63-49 63-55 6C-58-19-38-32-34-51Z', b.ink) +
    path('M-28-50C-22-87 22-87 28-50C31-31 50-16 48 5C42 51-42 51-48 5C-50-16-31-31-28-50Z', b.base) +
    dot(0, 14, 24, b.light) + dot(0, 14, 19, '#864229') + line('M-12 11q2-9 10-9', crust, 4) +
    face(b, -4, 'pair', 'smile'),

  cupcake: (b: Brush) =>
    path('M-50-9L-36 45H36L50-9Z', '#ffbc57') +
    line('M-32 0l7 36M-11 0l3 36M11 0L8 36M32 0l-7 36', crust, 5) +
    path('M-48 2Q-72-7-46-32Q-53-57-20-58Q-16-79 8-77Q4-64 29-62Q47-60 44-37Q72-11 48 2Q40 11 28 3Q13 10 0 3Q-14 10-27 3Q-39 9-48 2Z', b.base) +
    line('M5-75Q6-85 16-88', leaf, 4) + dot(4, -72, 10, '#ff4458') + sprinkles +
    face(b, 3, 'odd', 'grin'),

  popcorn: (b: Brush) =>
    [-43, -23, 0, 23, 43].map((x, i) => dot(x, i % 2 ? -64 : -53, 18, butter) + dot(x + 5, -46, 15, '#fff5d5')).join('') +
    path('M-58-46L-43 45H43L58-46Z', b.base) +
    path('M-49-46L-35 45H-23L-35-46ZM49-46L35 45H23L35-46Z', '#fff5d5') +
    line('M-58-46H58', b.light) + face(b, 18, 'pair', 'ooh'),

  berry: (b: Brush) =>
    path('M-56-26C-60-72 60-72 56-26C48 17 15 46 0 46S-48 17-56-26Z', b.base) +
    path('M0-57Q-40-87-50-68L-22-54L-42-41L-12-44L0-33L14-46L48-41L24-58Q43-65 47-79L7-63L16-88L-4-79Z', leaf) +
    line('M-39-15l1 4M38-16l-1 4M-24 9l2 4M22 10l-2 4M0 24v4', '#fff2a1', 4) +
    face(b, 16, 'pair', 'tongue'),
};
