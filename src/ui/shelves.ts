import { PAINT } from '../art/palette';
import { sampleHtml } from '../art/specimen';
import { THING_ART } from '../art/thing-art';
import { THINGS } from '../art/things';
import type { Element } from '../data/elements';
import { type Group, GROUPS, membersOf } from '../data/groups';
import type { Status } from '../lib/schedule';

/** A finished element on its shelf, next to the thing we know it from. */
function spot(e: Element): string {
  const thing = THINGS[e.symbol]!;
  return (
    `<li><button type="button" class="spot" data-n="${e.number}" data-turn aria-label="${e.name}, ${thing.label}. Open details.">` +
    `<span class="pair">${sampleHtml(e.number)}<svg viewBox="-40 -80 80 82" aria-hidden="true">${THING_ART[e.symbol]!}</svg></span><b>${e.name}</b><span>${thing.label}</span></button></li>`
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
  // The small groups get larger samples, so that their cabinet is as full as the one next to it.
  const size = members.length > 20 ? ' wide' : members.length > 12 ? ' half' : members.length < 8 ? ' roomy' : '';
  return (
    `<article class="cabinet${size}${missing.length ? '' : ' complete'}" style="--base:${paint.base};--ink:${paint.ink};--light:${paint.light}">` +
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
