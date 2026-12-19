import { type Brush, eyes, line, mouth } from './character';

const cream = '#fff2ca';
const dark = '#1c1729';
const pink = '#ff8992';
const gold = '#ffb52e';

const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const dot = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const both = (art: string) => art + `<g transform="scale(-1 1)">${art}</g>`;
const at = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})">${art}</g>`;

const paws = (b: Brush) => both(
  fill('M22 46Q16 23 35 23Q53 23 50 46Z', b.ink) +
  fill('M22 46Q19 27 35 27Q50 27 50 46Z', b.light) +
  line('M31 39v6M40 39v6', b.ink, 3),
);

/** Sitting behind the bench, with paws and fins resting along its upper edge. */
export const animals = {
  bear: (b: Brush) =>
    both(dot(39, -55, 22, b.base) + dot(39, -55, 13, b.ink) + dot(39, -54, 9, pink)) +
    fill('M-50 47Q-54 21-45 8Q-61-4-55-29Q-49-69 0-69Q49-69 55-29Q61-4 45 8Q54 21 50 47Z', b.base) +
    line('M-46-27Q-42-49-24-54', b.light, 5) +
    fill('M-26 1Q-26-23 0-23Q26-23 26 1Q26 18 0 18Q-26 18-26 1Z', cream) +
    at(0, 7, eyes('pair', 0.35, b)) +
    fill('M-10-12Q-10-17 0-17T10-12Q9-6 0-4Q-9-6-10-12Z', dark) +
    line('M0-5V1M-12 1Q-5 12 0 1Q5 12 12 1', dark, 3.5) +
    both(dot(35, -8, 5, pink)) + paws(b),

  cat: (b: Brush) =>
    line('M35 41Q67 37 63 18T68 0', b.ink, 13) +
    fill('M-43 47Q-46 27-39 14Q-58 0-50-31L-51-75Q-52-84-44-78L-17-59Q0-63 17-59L44-78Q52-84 51-75L50-31Q58 0 39 14Q46 27 43 47Z', b.base) +
    both(fill('M44-67L43-46L28-55Z', pink)) +
    fill('M-8-61L-3-47L3-47L8-61Z', b.ink) +
    at(0, 13, eyes('odd', -0.5, b)) +
    both(line('M32-7L65-13M33-1L67 5', dark, 3.5)) +
    fill('M-8-10Q0-13 8-10L0-2Z', pink) +
    line('M-14 3Q-7 11 0-2Q7 11 14 3', dark, 3.5) + paws(b),

  octopus: (b: Brush) =>
    both(line('M30 7Q56 28 66-5', b.base, 16) + dot(66, -4, 4, b.light) + dot(61, 8, 3, b.light)) +
    fill('M-38 17Q-63-70 0-70Q63-70 38 17Z', b.base) +
    both(line('M32 10Q25 37 57 35M17 11Q10 35 29 40M6 4Q13 23 5 38', b.base, 15)) +
    line('M-33-38Q-28-55-11-59', b.light, 5) +
    dot(21, -54, 5, b.light) + dot(30, -45, 3, b.light) +
    at(0, 16, eyes('pair', 0.8, b) + mouth('ooh', b)),

  owl: (b: Brush) =>
    fill('M-50 46Q-60 12-47-27L-55-72L-23-56Q0-65 23-56L55-72L47-27Q60 12 50 46Z', b.base) +
    both(fill('M47-9Q68 7 56 41Q32 26 36 7Z', b.ink) + dot(20, -27, 24, cream)) +
    at(0, 9, eyes('glasses', -0.45, b)) +
    fill('M-11-8L0-14L11-8L0 7Z', gold) +
    line('M-22 13l7 6l7-6M8 13l7 6l7-6M-7 25l7 6l7-6', b.light, 4) +
    both(line('M15 44l2-5M23 44l2-5M31 44l2-5', gold, 6)),

  frog: (b: Brush) =>
    both(dot(25, -44, 25, b.base)) +
    fill('M-43 46Q-50 34-40 12Q-63 0-54-24Q-43-48 0-48Q43-48 54-24Q63 0 40 12Q50 34 43 46Z', b.base) +
    fill('M-31 45Q-32 19 0 19Q32 19 31 45Z', cream) +
    `<g transform="translate(0 -3) scale(1.48 1)">${eyes('pair', 0.2, b)}</g>` +
    both(dot(6, -23, 2.5, b.ink) + dot(41, -11, 6, pink)) +
    line('M-31-9Q0 15 31-9', b.ink, 5) +
    fill('M5 0Q20 0 24-5Q26 16 15 15Q6 14 5 0Z', pink) +
    both(line('M34 22Q24 35 39 41M39 41L32 46M39 41L47 45M39 41L51 39', b.ink, 7)),

  penguin: (b: Brush) =>
    both(fill('M39-1Q56 0 69 35Q51 38 37 19Z', b.ink)) +
    fill('M-46 46Q-56-71 0-71Q56-71 46 46Z', b.base) +
    fill('M-35 46Q-47-69 0-42Q47-69 35 46Z', cream) +
    line('M-24-53Q-14-63 1-63', b.light, 4) +
    at(0, 16, eyes('pair', -0.3, b)) +
    fill('M-15-5Q0-16 15-5L0 9Z', gold) +
    fill('M-15-5Q0 0 15-5L0 9Z', '#ef7629') +
    both(dot(27, -5, 4, pink)),

  fox: (b: Brush) =>
    fill('M-35 45Q-45 9-22-9H22Q45 9 35 45Z', b.base) +
    both(fill('M11-54L48-85L45-28Z', b.base) + fill('M27-50L41-68L39-38Z', b.ink)) +
    fill('M-63-8L-49-18Q-46-58 0-58Q46-58 49-18L63-8L0 31Z', b.base) +
    both(fill('M0 29L63-8Q18-14 0 6Z', cream)) +
    at(0, 15, eyes('pair', 0.75, b)) +
    fill('M-10-1Q0-5 10-1Q8 8 0 9Q-8 8-10-1Z', dark) +
    line('M-8 11Q0 20 8 11', dark, 3) + paws(b),

  crab: (b: Brush) =>
    both(line('M33 8Q57 17 61-23M29 22L57 31L61 43M25 29L44 39L45 46', b.ink, 8) +
      fill('M61-10Q33-20 49-53L61-36L70-54Q83-29 61-10Z', b.base) +
      line('M49-32Q48-25 55-22', b.light, 4) +
      line('M16-12L16-43', b.ink, 7)) +
    fill('M-45 13Q-48-20 0-20Q48-20 45 13Q42 41 0 41Q-42 41-45 13Z', b.base) +
    line('M-33-1Q-29-8-17-9', b.light, 4) +
    eyes('pair', -0.75, b) + at(0, 19, mouth('grin', b)),
};
