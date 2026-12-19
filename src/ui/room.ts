import { character } from '../art/character';
import { deskTop, sitter } from '../art/classics';
import { colorOf, portrait } from '../art/people';
import { element } from '../data/elements';
import { isClassicLook, type Pupil } from '../data/team';
import { jigsawCuts } from '../lib/jigsaw';

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** The same seat is used at the bench and in the join/remove previews. */
export function seat(person: Pupil | null, i: number, tag: 'li' | 'div' = 'li'): string {
  const name = person ? escape(person.name) : 'Join class';
  const classic = person && isClassicLook(person.look);
  const size = Math.min(28, 278 / Math.max((person?.name ?? name).length, 1));
  const idle = person && tag === 'li'
    ? `;--idle-delay:-${(i * .71 % 5).toFixed(2)}s;--idle-duration:${4 + i % 5 * .5}s;--blink-duration:${5 + i % 6 * .9}s`
    : '';
  return (
    `<${tag} class="seat${person ? '' : ' free'}" data-desk="${i}" style="--accent:${person ? colorOf(person) : '#ffd83a'}${idle}">` +
    '<div class="chair"></div>' +
    `<div class="person${classic ? ' classic' : ''}">${!person ? '<span aria-hidden="true">+</span>' : classic ? sitter(person) : portrait(person)}</div>` +
    (classic ? `<div class="arms">${deskTop(person, i)}</div>` : '') +
    `<div class="front"><span style="font-size:${size}px">${name}</span></div>` +
    (tag === 'li' ? `<button type="button" class="hit" aria-label="${person ? name : 'Add someone to the class'}"></button>` : '') +
    `</${tag}>`
  );
}

/** How many sit in each row, front first. Front rows get the extra ones. */
export function rowsFor(seats: number, perRow: number): number[] {
  const rows = Math.ceil(seats / perRow);
  return Array.from({ length: rows }, (_, i) => Math.floor(seats / rows) + (i < seats % rows ? 1 : 0));
}

/** This week's element is the guest lecturer. */
function blackboard(title: string, count: number, guests: number[], atomNumber: number | undefined): string {
  const tiles = guests.slice(0, 3).map((n) => {
    const e = element(n);
    return `<button type="button" data-n="${n}" aria-label="Details about ${e.name}"><svg aria-hidden="true" viewBox="-116 -158 232 276">${character(e)}</svg></button>`;
  }).join('');
  return (
    `<div class="board"><div class="slate${atomNumber === undefined ? ' no-guest' : ''}">` +
    `<div class="lecture-tiles">${tiles}</div>` +
    `<div class="lecture"><h2 id="class-title">${escape(title)}</h2>` +
    '<svg viewBox="0 0 320 12" aria-hidden="true"><path d="M1 9Q124 -1 318 5M24 10Q186 1 270 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>' +
    `<p>${count} ${count === 1 ? 'person' : 'people'} studying</p></div>` +
    (atomNumber === undefined ? '' : `<button type="button" class="lecture-atom" data-n="${atomNumber}" aria-label="About the ${element(atomNumber).name} atom"></button>`) +
    '</div>' +
    '<div class="chalk-tray" aria-hidden="true"></div></div>'
  );
}

const clujTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Bucharest', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function clockHands(now: Date) {
  const time = clujTime.format(now);
  const hour = Number(time.slice(0, 2)) % 12;
  const minute = Number(time.slice(3));
  return { label: `Cluj · ${time}`, hour: hour * 30 + minute / 2, minute: minute * 6 };
}

export function updateClock(scene: HTMLElement): void {
  const clock = scene.querySelector('.clock')!;
  const hands = clockHands(new Date());
  clock.setAttribute('aria-label', hands.label);
  clock.querySelector('title')!.textContent = hands.label;
  clock.querySelector('.hour')!.setAttribute('transform', `rotate(${hands.hour})`);
  clock.querySelector('.minute')!.setAttribute('transform', `rotate(${hands.minute})`);
}

function clock(): string {
  return `<svg class="clock" role="img" viewBox="-50 -50 100 100"><title></title>
    <circle r="46" stroke="#78bcf4" stroke-width="8" fill="#fff"/>
    <g stroke="#15121f" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M0-35v4" stroke-width="3" transform="rotate(${i * 30})"/>`).join('')}
    <path class="hour" d="M0 5V-23" stroke-width="5"/>
    <path class="minute" d="M0 6V-29" stroke-width="4"/></g><circle r="5" fill="#ff5967"/></svg>`;
}

export interface Room {
  html: string;
  width: number;
  height: number;
}

/** One continuous writing surface per tier. Keep the free place in the front row. */
export function room(people: Pupil[], guests: number[], title: string, atomNumber: number | undefined, small: boolean, allowJoin = true): Room {
  const width = small ? 640 : 1360;
  const rows = rowsFor(people.length + Number(allowJoin), small ? 3 : 6);
  const tierHeight = 245;
  const height = 600 + (rows.length - 1) * tierHeight;
  let next = 0;
  const benches = rows.map((count, row) => {
    const seats = Array.from({ length: count }, (_, i) => {
      if (allowJoin && row === 0 && i === count - 1) return seat(null, people.length);
      const index = next++;
      return seat(people[index]!, index);
    });
    const depth = Math.min(row, 4);
    const benchWidth = small ? width - 36 - depth * 6 : Math.min(width - 148 - depth * 20, Math.max(820, count * 250));
    return `<ul class="bench" style="bottom:${26 + row * tierHeight}px;width:${benchWidth}px">${seats.join('')}</ul>`;
  });
  const html =
    '<div class="space"><div class="paneling">' +
    `<svg class="seams" aria-hidden="true" viewBox="0 0 ${width} 390"><path d="${jigsawCuts(width, 390, small ? 5 : 11, 3)}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2"/></svg>` +
    clock() + (small ? '' : '<div class="speaker" aria-hidden="true"></div>') +
    blackboard(title, people.length, guests, atomNumber) +
    `</div><div class="tiers" style="--tier:${tierHeight}px">${benches.join('')}</div></div>`;
  return { html, width, height };
}
