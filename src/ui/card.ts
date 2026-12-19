import { PAINT } from '../art/palette';
import { leadOf, THINGS } from '../art/things';
import { element, wholeMass } from '../data/elements';

const CLOSE = `<button type="button" class="close" data-close aria-label="Close"><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;

const count = (n: number, particle: string) => `<span><b>${n}</b> ${particle}${n === 1 ? '' : 's'}</span>`;

/** One element in a few words. Kept short on purpose: the rest is one tap away on Wikipedia. */
export function elementCard(n: number): string {
  const e = element(n);
  const thing = THINGS[e.symbol]!;
  // The whole-number mass on the tile, minus the protons. Real atoms of one element can differ by a few.
  const neutrons = wholeMass(e) - n;
  const wiki = e.name === 'Mercury' ? 'Mercury_(element)' : e.name;
  return (
    CLOSE +
    `<header style="--base:${PAINT[e.family].base};--ink:${PAINT[e.family].ink}"><b>${e.symbol}</b><div><h2 id="card-title">${e.name}</h2><p>Number ${n}</p></div></header>` +
    `<figure class="card-atom"><svg aria-hidden="true"></svg><figcaption>${count(neutrons, 'neutron')}${count(n, 'electron')}</figcaption></figure>` +
    `<div class="known"><svg viewBox="-44 -84 88 90" aria-hidden="true">${thing.art}</svg><p>${leadOf(thing)} <b>${thing.from}</b>.</p></div>` +
    `<dl><div><dt>Normally a</dt><dd>${e.state.toLowerCase()}</dd></div><div><dt>Discovered</dt><dd>${e.discovered}</dd></div></dl>` +
    `<a href="https://en.wikipedia.org/wiki/${wiki}" target="_blank" rel="noopener noreferrer">Read more</a>`
  );
}
