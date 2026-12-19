import { character } from '../art/character';
import { PAINT } from '../art/palette';
import { THINGS } from '../art/things';
import type { Element } from '../data/elements';
import { type Group, GROUPS, membersOf } from '../data/groups';
import type { Status } from '../lib/schedule';

/** A finished element on its shelf, next to the thing we know it from. */
function spot(e: Element): string {
  const thing = THINGS[e.symbol]!;
  return (
    `<li><button type="button" class="spot" data-n="${e.number}" aria-label="${e.name}, ${thing.label}. Open details.">` +
    `<svg viewBox="-76 -116 156 118" aria-hidden="true"><g transform="translate(-34 -55) scale(.6)">${character(e)}</g>` +
    `<g transform="translate(46 0) scale(.82)">${thing.art}</g></svg><b>${e.name}</b><span>${thing.label}</span></button></li>`
  );
}

function cabinet(group: Group, status: Status): string {
  const members = membersOf(group);
  const done = members.filter((e) => status.studied.includes(e.number));
  const missing = members.filter((e) => !status.studied.includes(e.number));
  const paint = PAINT[group.families[0]!];
  const chips = missing
    .map((e) => {
      const now = status.current.includes(e.number);
      return `<button type="button" class="chip${now ? ' now' : ''}" data-n="${e.number}" aria-label="${e.name}${now ? ', this week' : ', still to come'}">${e.symbol}</button>`;
    })
    .join('');
  return (
    `<article class="cabinet${members.length > 20 ? ' wide' : members.length > 12 ? ' half' : ''}" style="--base:${paint.base};--ink:${paint.ink};--light:${paint.light}">` +
    `<header><h3>${group.name}</h3><b aria-label="${done.length} of ${members.length} finished">${done.length}/${members.length}</b><p>${group.line}</p></header>` +
    (done.length ? `<ul class="shelf">${done.map(spot).join('')}</ul>` : '') +
    (missing.length ? `<div class="missing">${done.length ? '<span>Still to come</span>' : ''}${chips}</div>` : '<p class="full">All in!</p>') +
    `</article>`
  );
}

/** The finished elements, below the table, sorted into groups. */
export function shelves(status: Status): string {
  return (
    `<header><h2 id="shelves-title">Finished elements</h2><p>When its week is over, an element moves onto its group's shelf.</p></header>` +
    `<div class="cabinets">${GROUPS.map(g => cabinet(g, status)).join('')}</div>`
  );
}
