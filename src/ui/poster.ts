import { dim, mix, NIGHT, PAINT } from '../art/palette';
import { sampleHtml } from '../art/specimen';
import { THING_ART } from '../art/thing-art';
import { leadOf, THINGS } from '../art/things';
import { element, ELEMENTS, type Element, wholeMass } from '../data/elements';
import { jigsawCuts } from '../lib/jigsaw';
import { seeded } from '../lib/random';
import type { Status } from '../lib/schedule';

const WIDTH = 1940;
const HEIGHT = 1160;
/** Tiles are drawn at 66 x 74, then enlarged. */
const SCALE = 1.5;
const CELL = 66 * SCALE;
const ROW = 74 * SCALE;
const LEFT = (WIDTH - 18 * CELL) / 2;
const TOP = 60;
/** The two rows below the main table. */
const LOWER = TOP + 7 * ROW + 40;
/** Middle of this week's text. On a phone the poster opens here. */
const TEXT_X = 985;
export const FOCUS = TEXT_X / WIDTH;

const corner = (col: number, row: number) => ({ x: LEFT + (col - 1) * CELL, y: row > 7 ? LOWER + (row - 8) * ROW : TOP + (row - 1) * ROW });

function stars(): string {
  const rand = seeded(5);
  return Array.from(
    { length: 600 },
    () => `<circle cx="${rand.between(0, WIDTH).toFixed(0)}" cy="${rand.between(0, HEIGHT).toFixed(0)}" r="${rand.between(0.8, 2.4).toFixed(1)}" fill="#fff" opacity="${rand.between(0.3, 0.9).toFixed(1)}"/>`,
  ).join('');
}

/** This week's tile is drawn a little larger than its neighbours. */
const CURRENT = 1.12;

/** Places a small drawing over the poster, in the poster's own units. */
const over = (x: number, y: number, width: number, height: number) => {
  const percent = (part: number, whole: number) => `${((100 * part) / whole).toFixed(3)}%`;
  return `style="left:${percent(x, WIDTH)};top:${percent(y, HEIGHT)};width:${percent(width, WIDTH)};height:${percent(height, HEIGHT)}"`;
};

function tile(e: Element, status: Status): string {
  const now = status.current.includes(e.number);
  const bright = now || status.studied.includes(e.number);
  const { base, ink, light } = PAINT[e.family];
  // Finished tiles are bright with dark letters. The others are dark with light letters, so both are easy to read.
  const paint = bright
    ? { face: base, symbol: ink, words: NIGHT }
    : { face: dim(base, 0.62), symbol: light, words: mix(light, '#ffffff', 0.35) };
  const { x, y } = corner(e.col, e.row);
  const about = `data-n="${e.number}" role="button" tabindex="0" aria-label="${e.number} ${e.name}, ${now ? 'this week' : bright ? 'finished' : 'still to come'}"`;
  const face =
    `<g class="tile-face"${now ? ' filter="url(#glow)"' : ''}>` +
    `<rect width="66" height="74" fill="${paint.face}" stroke="#0b0910" stroke-width="2"/>` +
    `<g fill="${paint.symbol}"><text x="4" y="13" font-size="12">${e.number}</text><text x="33" y="43" font-size="35" font-weight="800" text-anchor="middle">${e.symbol}</text></g>` +
    `<g fill="${paint.words}" text-anchor="middle"><text x="33" y="56" font-size="${e.name.length > 11 ? 9.6 : 11.5}">${e.name.toUpperCase()}</text><text x="33" y="69" font-size="11.5">${wholeMass(e)}</text></g></g>`;
  if (!now) return `<g class="tile" ${about} transform="translate(${x} ${y}) scale(${SCALE})">${face}</g>`;
  const extra = (CURRENT - 1) / 2;
  return `<svg class="tile current" ${about} viewBox="0 0 66 74" ${over(x - CELL * extra, y - ROW * extra, CELL * CURRENT, ROW * CURRENT)}>${face}</svg>`;
}

/** The two cells in the main table that stand for the rows below it. */
function standIn(row: number, range: string, family: 'lanthanide' | 'actinide'): string {
  const { x, y } = corner(3, row);
  return (
    `<g transform="translate(${x} ${y}) scale(${SCALE})" aria-hidden="true"><rect width="66" height="74" fill="${dim(PAINT[family].base, 0.72)}" stroke="#0b0910" stroke-width="2"/>` +
    `<text x="33" y="36" font-size="15" text-anchor="middle" fill="${PAINT[family].base}">${range}</text><path d="M33 44v14m-6-6l6 7l6-7" fill="none" stroke="${PAINT[family].base}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`
  );
}

const days = (count: number) => `${count} ${count === 1 ? 'day' : 'days'}`;
const names = (numbers: number[]) => numbers.map((n) => element(n).name).join(' & ');

/** Splits a long sentence near its middle. */
function twoLines(words: string): string[] {
  if (words.length <= 44) return [words];
  const spaces = [...words.matchAll(/ /g)].map((m) => m.index);
  const middle = spaces.sort((a, b) => Math.abs(a - words.length / 2) - Math.abs(b - words.length / 2))[0]!;
  return [words.slice(0, middle), words.slice(middle + 1)];
}

/** This week, in the gap above the metals. The samples turn, so they come apart from the rest. */
function thisWeek(status: Status): { still: string; samples: string } {
  const guests = (status.current.length ? status.current : status.next).slice(0, 3);
  const then = status.next.length ? `, then ${names(status.next)}` : ', and it is the very last one';
  const { small, big, under } = {
    before: { small: 'STARTS SOON', big: names(status.next), under: `in ${days(status.daysLeft)}` },
    studying: { small: '', big: names(status.current), under: `${days(status.daysLeft)} left${then}` },
    break: { small: 'ON A BREAK', big: 'Back soon', under: `in ${days(status.daysLeft)}${then}` },
    done: { small: 'WE DID IT', big: 'All 118!', under: 'The puzzle is complete.' },
  }[status.phase];

  const things = guests.map((n) => THINGS[element(n).symbol]!);
  let known = '';
  if (status.phase === 'before' || status.phase === 'studying') {
    known = things.length === 1 ? `${leadOf(things[0]!)} ${things[0]!.from}` : `Think of ${things.map((t) => t.label).join(' and ')}`;
  }
  const lines = twoLines(known);
  const solo = guests.length === 1;
  const spots = guests.map((n, i) => ({ n, x: solo ? 424 : 470 + (i - (guests.length - 1) / 2) * 124 }));
  const size = solo ? 296 : 132;
  const samples = spots.map(({ n, x }) =>
    `<div class="weekly-sample" data-n="${n}" data-turn role="button" tabindex="0" aria-label="About ${element(n).name}" ${over(x - size / 2, solo ? 74 : 92, size, size)}>${sampleHtml(n)}</div>`
  ).join('');
  const icons = spots.map(({ n, x }) =>
    `<g class="weekly-thing" data-n="${n}" transform="translate(${x + (solo ? 190 : 0)} ${solo ? 334 : 326}) scale(${solo ? 1.5 : 1.15})" aria-hidden="true">${THING_ART[element(n).symbol]!}</g>`
  ).join('');
  const phaseLabel = small ? `<text x="${TEXT_X}" y="106" font-size="36" fill="#ffd83a" letter-spacing="3">${small}</text>` : '';
  const still =
    icons +
    `<g text-anchor="middle" fill="#fff">${phaseLabel}` +
    `<text x="${TEXT_X}" y="202" font-size="${Math.min(108, 970 / big.length)}" font-weight="800">${big}</text>` +
    lines.map((words, i) => `<text x="${TEXT_X}" y="${lines.length > 1 ? 242 + i * 32 : 256}" font-size="${Math.min(lines.length > 1 ? 30 : 34, 1165 / Math.max(words.length, 1))}">${words}</text>`).join('') +
    `<text x="${TEXT_X}" y="306" font-size="${Math.min(29, 1150 / under.length)}" fill="#b5b0c6">${under}</text></g>`;
  return { still, samples };
}

function progress(status: Status): string {
  const done = status.studied.length;
  const width = 250;
  return (
    `<g transform="translate(${LEFT} ${LOWER})"><text x="0" y="98" font-size="112" font-weight="800" fill="#fff">${done}<tspan dx="14" font-size="44" font-weight="400" fill="#b5b0c6">of 118</tspan></text>` +
    `<rect x="0" y="126" width="${width}" height="26" rx="13" fill="#2d2a3a"/>${done ? `<rect x="0" y="126" width="${Math.max(26, (width * done) / 118)}" height="26" rx="13" fill="#a6d026"/>` : ''}` +
    `<text x="0" y="190" font-size="29" fill="#b5b0c6">elements finished</text></g>`
  );
}

/** A filter inside the drawing, because Safari ignores CSS shadows there. */
const GLOW = `<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="#fff"/><feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#ffe98a"/></filter>`;

/**
 * The puzzle: the whole table, with this week's element in the gap.
 * Safari repaints a whole drawing when one part of it moves, which is far too slow for one this size.
 * So the table itself never changes, and every part that moves is a small drawing on top of it.
 */
export function poster(status: Status): string {
  const cuts = jigsawCuts(WIDTH, HEIGHT, 18, 11);
  const isCurrent = (e: Element) => status.current.includes(e.number);
  const draw = (elements: Element[]) => elements.map((e) => tile(e, status)).join('');
  const { still, samples } = thisWeek(status);
  const viewBox = `viewBox="0 0 ${WIDTH} ${HEIGHT}"`;
  return (
    `<div class="poster" role="group" aria-label="Periodic table puzzle">` +
    `<svg class="table" ${viewBox}><clipPath id="round"><rect width="${WIDTH}" height="${HEIGHT}" rx="54"/></clipPath>${GLOW}<g clip-path="url(#round)">` +
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="#0b0910"/>${stars()}${still}${progress(status)}${standIn(6, '57-71', 'lanthanide')}${standIn(7, '89-103', 'actinide')}` +
    draw(ELEMENTS.filter((e) => !isCurrent(e))) +
    `</g></svg>${samples}${draw(ELEMENTS.filter(isCurrent))}` +
    `<svg class="cuts" ${viewBox} fill="none" aria-hidden="true"><g clip-path="url(#round)"><path d="${cuts}" stroke="#fff" stroke-opacity=".22" stroke-width="2" transform="translate(1.6 1.6)"/><path d="${cuts}" stroke="#000" stroke-opacity=".5" stroke-width="2"/></g></svg></div>`
  );
}
