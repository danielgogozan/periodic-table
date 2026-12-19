import { type Brush, eyes, line, mouth } from './character';

const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
const disc = (x: number, y: number, r: number, color: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const move = (x: number, y: number, art: string) => `<g transform="translate(${x} ${y})">${art}</g>`;
const dark = '#211c34';
const silver = '#d1e1f3';

/** Everyday objects, with the same expressions as the elements on the poster. */
export const gadgets = {
  watch: (b: Brush) =>
    fill('M-29-87Q0-91 29-87L34 48H-34Z', b.base) +
    line('M-15-78H15', b.ink, 5) +
    line('M-54-35v9M-55-1v9M55-36v14M55 0v9', silver, 10) +
    disc(0, -13, 57, dark) + disc(0, -13, 48, b.base) +
    line('M-35-36Q-24-54-4-55', b.light, 5) +
    line('M0-65v4M-52-13h4M48-13h4M0 35v4', b.white, 3) +
    move(0, 17, eyes('pair', 0.6, b) + mouth('grin', b)) +
    line('M47-38l5-3', '#ff6548', 6),

  laptop: (b: Brush) =>
    `<rect x="-60" y="-62" width="120" height="93" rx="12" fill="${dark}"/>` +
    `<rect x="-53" y="-51" width="106" height="74" rx="6" fill="${b.base}"/>` +
    disc(0, -56.5, 2.7, '#63e5ce') +
    line('M-46-34v41M36-45h9', b.light, 5) +
    move(0, 8, eyes('glasses', -0.5, b) + mouth('tooth', b)) +
    fill('M-60 25H60L75 41Q75 49 65 49H-65Q-75 49-75 41Z', '#8699ba') +
    fill('M-60 25H60L75 41H-75Z', silver) +
    line('M-49 31H49M-12 37H12', '#596889', 4),

  battery: (b: Brush) =>
    line('M-42-1q-15 2-17 16M42-1q19-3 19-25', b.ink, 8) +
    disc(-59, 17, 7, b.ink) + disc(61, -28, 7, b.ink) +
    `<rect x="-17" y="-84" width="34" height="20" rx="6" fill="${silver}"/>` +
    `<rect x="-42" y="-72" width="84" height="122" rx="14" fill="${b.base}"/>` +
    fill('M-42-52V-58Q-42-72-28-72H28Q42-72 42-58V-52Z', dark) +
    line('M-33-19V32', b.light, 5) +
    move(2, 9, eyes('odd', 0.3, b) + mouth('wobble', b)) +
    fill('M3 9H19L6 23H17L-8 46L-3 30H-15Z', b.ink) +
    line('M52-50l6-11M64-44l9-4', '#ffd83a', 5),

  camera: (b: Brush) =>
    fill('M-29-45L-20-65Q-18-70-11-70H11Q18-70 20-65L29-45Z', dark) +
    line('M-10-60H10', silver, 8) +
    line('M-48-51h12', '#ff5966', 12) +
    `<rect x="-61" y="-48" width="122" height="95" rx="14" fill="${b.base}"/>` +
    line('M-50-23V24', b.light, 6) +
    disc(0, -11, 40, dark) + disc(0, -11, 33, silver) + disc(0, -11, 29, b.ink) +
    move(0, 31, eyes('cyclops', -0.7, b)) +
    move(0, 45, mouth('smile', b)) +
    disc(45, -32, 6, '#ff555c') +
    fill('M50-90Q51-72 67-71Q51-70 50-54Q49-70 33-71Q49-72 50-90Z', '#ffe559'),

  rocket: (b: Brush) =>
    fill('M-29-6Q-66 10-65 47L-27 30ZM29-6Q66 10 65 47L27 30Z', '#fa5454') +
    fill('M-30 20H30L35 48H-35Z', dark) +
    fill('M0-89Q-58-47-33 34Q0 41 33 34Q58-47 0-89Z', b.base) +
    fill('M0-89Q-17-76-26-59Q0-51 26-59Q17-76 0-89Z', '#fa5454') +
    line('M-10-74l-5 7', '#ffb9ab', 5) +
    disc(0, -20, 34, b.ink) + disc(0, -20, 29, b.light) +
    move(0, 21, eyes('pair', 0, b)) + move(0, 33, mouth('ooh', b)) +
    line('M-66-34l8 13M57-8l13-27', '#ffd83a', 5),

  magnet: (b: Brush) =>
    line('M-39-55V-9C-39 44 39 44 39-9V-55', b.base, 34) +
    line('M-49-25V-9Q-49 8-40 19', b.light, 5) +
    fill('M-56-77H-22V-48H-56ZM22-77H56V-48H22Z', silver) +
    line('M-49-69h19M30-69h19', b.white, 4) +
    disc(-38, -35, 18, b.ink) + disc(-38, -35, 15, b.white) + disc(-33, -32, 7, dark) +
    disc(38, -35, 18, b.ink) + disc(38, -35, 15, b.white) + disc(33, -32, 7, dark) +
    move(0, 39, mouth('tongue', b)) +
    fill('M2-78H15L4-59H15L-6-32L-2-51H-14Z', '#ffd83a'),

  flask: (b: Brush) =>
    fill('M-19-63H19V-37L59 28Q69 47 47 47H-47Q-69 47-59 28L-19-37Z', '#d2f3ff') +
    line('M-23-61H23', '#85c5dc', 12) +
    fill('M-36 0Q-20-9 0-2T36 0L53 30Q59 41 46 41H-46Q-59 41-53 30Z', b.base) +
    disc(1, -79, 7, b.base) + disc(-17, -85, 4, b.light) + disc(19, -73, 4, b.light) +
    move(0, 27, eyes('odd', 0.9, b)) + move(0, 31, mouth('grin', b)) +
    line('M-42 28l10-17', b.light, 5) + disc(31, 26, 5, b.light) + disc(38, 17, 3, b.light),

  mug: (b: Brush) =>
    line('M32-27Q70-38 67-6Q64 16 31 16', b.ink, 14) +
    fill('M-58-44H42L38 19Q36 47 9 47H-25Q-52 47-54 19Z', b.base) +
    `<ellipse cx="-8" cy="-44" rx="50" ry="12" fill="${b.light}"/><ellipse cx="-8" cy="-43" rx="42" ry="8" fill="#593128"/>` +
    line('M-24-58q7-7 0-13t1-14M-3-60q7-5 0-11t0-14M17-58q7-6 0-13', silver, 5) +
    line('M-46-15l2 27', b.light, 5) +
    move(-7, 26, eyes('pair', -0.8, b) + mouth('smile', b)) +
    line('M-33 25q4 7 11 7', b.light, 4),
};
