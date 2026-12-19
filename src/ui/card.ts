import { sampleHtml } from '../art/specimen';
import { THING_ART } from '../art/thing-art';
import { leadOf, THINGS } from '../art/things';
import { element, wholeMass } from '../data/elements';
import { captionOf } from '../data/samples';

const CLOSE = `<button type="button" class="close" data-close aria-label="Close"><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;

const count = (n: number, particle: string) => `<span><b>${n}</b> ${particle}${n === 1 ? '' : 's'}</span>`;

/** One element in a few words. Kept short on purpose: the rest is one tap away on Wikipedia. */
export function elementCard(n: number): string {
  const e = element(n);
  const thing = THINGS[e.symbol]!;
  // The whole-number mass on the tile, minus the protons. Real atoms of one element can differ by a few.
  const neutrons = wholeMass(e) - n;
  const caption = captionOf(n);
  const wiki = e.name === 'Mercury' ? 'Mercury_(element)' : e.name;
  return (
    CLOSE +
    `<div class="stages"><figure class="card-sample" data-turn>${sampleHtml(n)}${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>` +
    `<figure class="card-atom" data-turn><svg aria-hidden="true"></svg><figcaption>${count(neutrons, 'neutron')}${count(n, 'electron')}</figcaption></figure></div>` +
    `<header><b>${e.symbol}</b><h2 id="card-title">${e.name}</h2><p>Number ${n}</p></header>` +
    `<div class="known"><svg viewBox="-46 -84 92 92" aria-hidden="true">${THING_ART[e.symbol]!}</svg><p>${leadOf(thing)} <b>${thing.from}</b>.</p></div>` +
    `<footer><dl><div><dt>Normally a</dt><dd>${e.state.toLowerCase()}</dd></div><div><dt>Discovered</dt><dd>${e.discovered}</dd></div></dl>` +
    `<a href="https://en.wikipedia.org/wiki/${wiki}" target="_blank" rel="noopener noreferrer">Read more</a></footer>`
  );
}
