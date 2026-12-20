import { SAMPLES } from '../art/cloud';
import { FULL_STORY, SOURCES } from '../data/sources';
import './info.css';

/** Opens the window that says where the atoms come from. */
export const INFO_BUTTON = '<button type="button" class="info-button" data-info aria-haspopup="dialog">Is this real?</button>';

// The Dirac equation and the Woods–Saxon density.
const DIRAC =
  '<div class="equation"><math display="block"><mrow><mo>(</mo><mi>c</mi><mi class="vector">α</mi><mo>·</mo><mi class="vector">p</mi><mo>+</mo>' +
  '<mi>β</mi><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup><mo>+</mo><mi>V</mi><mo>)</mo></mrow><mi>ψ</mi><mo>=</mo><mi>E</mi><mi>ψ</mi></math></div>';
const WOODS_SAXON =
  '<div class="equation"><math display="block"><mi>ρ</mi><mo>(</mo><mi>r</mi><mo>)</mo><mo>=</mo><mfrac><msub><mi>ρ</mi><mn>0</mn></msub>' +
  '<mrow><mn>1</mn><mo>+</mo><msup><mi>e</mi><mrow><mo>(</mo><mi>r</mi><mo>−</mo><mi>R</mi><mo>)</mo><mo>/</mo><mi>a</mi></mrow></msup></mrow></mfrac></math></div>';

const link = (name: string, url: string, className = '') =>
  `<a${className} href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`;

const sources = (part: keyof typeof SOURCES) =>
  `<dl>${Object.entries(SOURCES[part]).map(([what, list]) =>
    `<div><dt>${what}</dt><dd>${list.map(({ name, url }) => link(name, url)).join('')}</dd></div>`).join('')}</dl>`;

export const infoContent = (): string => `
  <header>
    <h2 id="info-title">Yes, it’s real.</h2>
    <button type="button" class="close" data-close aria-label="Close"><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
  </header>
  <div class="info-text" tabindex="-1">
  <p class="info-lead">Every atom here is calculated in your browser, with equations and measurements that physicists use. None of them is a stored picture.</p>
  <section>
    <h3>The electrons</h3>
    ${DIRAC}
    <p>This is the Dirac equation. It joins quantum mechanics with relativity, and tells where an electron can be. V is the pull of the nucleus plus the push of all the other electrons.</p>
    <p>Hydrogen is simple enough for an exact formula. For every other element, your browser solves this equation again and again until the answer stops changing. The cloud is ${SAMPLES.toLocaleString('en')} points drawn from that answer. For uranium, all 29 energy levels match a benchmark published by physicists.</p>
    <p>Nobody has measured yet how the electrons are arranged in the heaviest elements. That part is a prediction.</p>
    ${sources('electrons')}
  </section>
  <section>
    <h3>The nucleus</h3>
    ${WOODS_SAXON}
    <p>This is the Woods–Saxon formula. It tells how closely protons and neutrons are packed at a distance r from the centre: evenly inside, then thinner towards the edge. R is the size, and a is how soft the edge is.</p>
    <p>The size is measured, or calculated where nobody has measured it yet. The shape comes from a model made in 2025: lead is round, uranium is long and radium is a pear. The lightest nuclei are too small for this formula and use simpler rules.</p>
    ${sources('nucleus')}
  </section>
  <section>
    <h3>The numbers</h3>
    <p>The weights on the tiles come from CIAAW, the commission that sets them for the whole world. Each atom shows the most common isotope of its element, or the one that lives longest when none is stable.</p>
    ${sources('numbers')}
  </section>
  <section>
    <h3>Where we cheated</h3>
    <ul>
      <li>The nucleus is thousands of times too big. At its real size you would not see it.</li>
      <li>The colours are ours. A real proton has no colour.</li>
      <li>Nobody can photograph where every proton and neutron is. You see one arrangement that fits the data.</li>
      <li>Only your view turns. Electrons do not circle like planets.</li>
      <li>The pieces in the glass cubes are drawings. Only the atoms are calculated.</li>
    </ul>
  </section>
  ${link('See every equation and the code', FULL_STORY, ' class="full-story"')}
  </div>`;

/** Lets every info button on the page open the same window. */
export function info(): void {
  const dialog = document.createElement('dialog');
  dialog.className = 'info';
  dialog.setAttribute('aria-labelledby', 'info-title');
  dialog.innerHTML = infoContent();
  const text = dialog.querySelector('.info-text')!;
  document.querySelector('main')!.append(dialog);
  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('[data-info]')) {
      dialog.showModal();
      text.scrollTop = 0;
    } else if (target === dialog || dialog.contains(target) && target.closest('[data-close]')) dialog.close();
  });
}
