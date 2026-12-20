import { sampleHtml } from '../art/specimen';
import { THING_ART } from '../art/thing-art';
import { leadOf, THINGS } from '../art/things';
import { element } from '../data/elements';
import { massNumber } from '../data/nuclei';
import { insideOf } from '../data/samples';
import { particles } from './particles';

const CLOSE = `<button type="button" class="close" data-close aria-label="Close"><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;

const fact = (name: string, value: string) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;

/** One element in a few words, from its name to what you can do next. The rest is one tap away on Wikipedia. */
export function elementCard(n: number): string {
  const e = element(n);
  const thing = THINGS[e.symbol]!;
  const inside = insideOf(n);
  const wiki = e.name === 'Mercury' ? 'Mercury_(element)' : e.name;
  return (
    CLOSE +
    `<header><p class="card-tile"><span aria-label="Number ${n}">${n}</span><b>${e.symbol}</b></p>` +
    `<h2 id="card-title">${e.name}</h2><p class="card-count">${particles(e)}</p></header>` +
    `<div class="stages"><div class="card-sample" data-turn>${sampleHtml(n)}</div>` +
    `<div class="card-atom" role="img" aria-label="${e.name}-${massNumber(e)}"><canvas data-turn aria-hidden="true"></canvas></div></div>` +
    `<div class="known"><svg viewBox="-46 -84 92 92" aria-hidden="true">${THING_ART[e.symbol]!}</svg><p>${leadOf(thing)} <b>${thing.from}</b>.</p></div>` +
    `<dl>${fact('Normally a', e.state.toLowerCase())}${fact('Discovered', e.discovered)}${inside ? fact('In the cube', inside) : ''}</dl>` +
    `<footer><button type="button" data-explore="${n}" aria-haspopup="dialog">Explore atom</button>` +
    `<a href="https://en.wikipedia.org/wiki/${wiki}" target="_blank" rel="noopener noreferrer">Read more</a></footer>`
  );
}
