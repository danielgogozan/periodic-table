import { drawAtom } from '../art/atom';
import { nearestView, STOPS, type View, VIEWS } from '../art/atom-camera';
import { ELECTRON } from '../art/cloud';
import { NEUTRON, PROTON } from '../art/nucleus';
import { PAINT } from '../art/palette';
import { element, type Element } from '../data/elements';
import { massNumber } from '../data/nuclei';
import { INFO_BUTTON } from './info';
import { cloudOptions, isotope, particles, particleWords } from './particles';
import { settle, turnable, unturned } from './turn';

interface Week {
  label: string;
  choices: number[];
}

const NAMES: Record<View, string> = { electrons: 'Electrons', atom: 'Atom', nucleus: 'Nucleus' };

/** A few choices next to each other, of which one is on. */
const choice = (className: string, label: string, name: string, options: [value: string, text: string, dot?: string][]): string =>
  `<div class="atom-choice ${className}" role="radiogroup" aria-label="${label}" hidden>${options.map(([value, text, dot]) =>
    `<label${dot ? ` style="--dot:${dot}"` : ''}><input type="radio" name="${name}" value="${value}"><span>${text}</span></label>`).join('')}</div>`;

/** Shared by the featured element and the full-size view in each element card. */
export function atomViewer(root: HTMLElement, motionChanged: () => void, week?: Week) {
  const description = week ? 'atom-description' : 'detail-atom-description';
  const choices = week?.choices ?? [];
  root.classList.add('atom-viewer');
  root.innerHTML = `
    <header class="weekly-atom-heading">
      ${week ? `<p class="weekly-atom-label">${week.label}</p><h1 id="weekly-atom-title"></h1>` : '<h2 id="detail-atom-title"></h2>'}
      <p class="weekly-atom-count"></p>
    </header>
    ${INFO_BUTTON}
    ${choices.length > 1 ? `<label class="weekly-atom-select">Choose an element
      <select>${choices.map((n) => `<option value="${n}">${element(n).name}</option>`).join('')}</select>
    </label>` : ''}
    <div class="weekly-atom-model">
      ${week ? '<button type="button"' : '<div role="img"'} class="weekly-atom-trigger" data-turn aria-describedby="${description}">
        <canvas aria-hidden="true"></canvas>
      ${week ? '</button>' : '</div>'}
      <span class="atom-scale" hidden></span>
    </div>
    <div class="atom-controls">
      <div class="atom-path" role="radiogroup" aria-label="Atom view" style="--electron:${ELECTRON};--proton:${PROTON}">
        ${VIEWS.map((view) => `<label style="--stop:${STOPS[view]}"><input type="radio" name="${description}-view" value="${view}"><span>${NAMES[view]}</span></label>`).join('')}
        <i aria-hidden="true"></i>
      </div>
      <div class="atom-options">
        <select class="orbital-select" aria-label="Electron density" hidden></select>
        ${choice('atom-shape', 'Shape of the cloud', `${description}-shape`, [['3d', '3D'], ['2d', '2D']])}
        ${choice('atom-kind', 'Nuclear particles', `${description}-kind`, [['', 'All'], ['protons', 'Protons', PROTON], ['neutrons', 'Neutrons', NEUTRON]])}
      </div>
      <p id="${description}" class="atom-description" aria-live="polite"></p>
    </div>`;
  root.hidden = false;

  const heading = root.querySelector<HTMLElement>('.weekly-atom-heading')!;
  const select = root.querySelector<HTMLElement>('.weekly-atom-select');
  const info = root.querySelector<HTMLElement>('.info-button')!;
  const title = heading.querySelector('h1, h2')!;
  const count = root.querySelector('.weekly-atom-count')!;
  const canvas = root.querySelector('canvas')!;
  const controls = root.querySelector<HTMLElement>('.atom-controls')!;
  const path = controls.querySelector<HTMLElement>('.atom-path')!;
  const orbital = controls.querySelector<HTMLSelectElement>('.orbital-select')!;
  const shape = controls.querySelector<HTMLElement>('.atom-shape')!;
  const kinds = controls.querySelector<HTMLElement>('.atom-kind')!;
  const caption = controls.querySelector('p')!;
  const ruler = root.querySelector<HTMLElement>('.atom-scale')!;
  const model = root.querySelector<HTMLElement>('.weekly-atom-model')!;
  const trigger = root.querySelector<HTMLElement>('.weekly-atom-trigger')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let atom: ReturnType<typeof drawAtom>;
  let active: Element;
  let currentView: View = 'atom';
  let section = false;
  let kind = '';
  let hand: { pointer: number; x: number; place?: number } | undefined;
  const turn = unturned();
  let time = 0;

  /** Glides to a view, or stays in it and shows something else there. */
  function focus(view: View): void {
    atom.focus(view, view === 'electrons' ? orbital.value : kind, section, !reduce.matches);
    describe(view);
    if (!atom.camera.moving) paint();
  }

  function choose(group: HTMLElement, value: string): void {
    for (const input of group.querySelectorAll('input')) input.checked = input.value === value;
  }

  /** The words and the choices that belong to a view. */
  function describe(view: View): void {
    currentView = view;
    const electrons = view === 'electrons';
    shape.hidden = !electrons;
    choose(shape, section ? '2d' : '3d');
    choose(kinds, kind);
    choose(path, view);
    const { width, unit, orbitalCount } = atom.measure(view);
    trigger.toggleAttribute('data-turn', !section);
    orbital.hidden = !electrons || atom.states.length === 1;
    kinds.hidden = view !== 'nucleus' || active.number === 1;
    const distance = [200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2].find(d => d < width * 0.18)!;
    ruler.style.width = `${100 * distance / width}%`;
    ruler.innerHTML = `<span>${distance} ${unit}</span><small>1 ${unit} = 10<sup>−${unit === 'fm' ? 15 : 12}</sup> m</small>`;
    const name = `${active.name}-${massNumber(active)}`;
    const action = week ? `Open ${active.name} details. ` : '';
    trigger.setAttribute('aria-label', `${action}${name} with ${particleWords(active)}.${section ? '' : ' Drag to rotate.'}`);
    caption.hidden = view === 'atom';
    if (view === 'atom') caption.textContent = '';
    else if (view === 'nucleus') {
      if (active.number === 1) caption.textContent = 'This hydrogen atom has just one proton at its centre.';
      else if (kind === 'protons') caption.textContent = 'The number of protons tells you which element this is.';
      else if (kind === 'neutrons') caption.textContent = 'Neutrons add mass without adding electric charge.';
      else caption.textContent = 'Protons and neutrons sit together at the centre of the atom.';
    } else if (section) {
      caption.textContent = 'This is a slice through the centre of the electron cloud.';
    } else if (orbitalCount > 1) {
      caption.textContent = `Each colour shows one of the ${orbitalCount} occupied ${orbital.value} orbitals.`;
    } else {
      caption.textContent = 'You’re more likely to find an electron in the brighter areas.';
    }
  }

  /** Draws the atom from where the camera is now. The light on the line goes there too. */
  function paint(seconds = 0): void {
    atom.draw(time, turn, seconds);
    const { position, moving } = atom.camera;
    if (position >= 0 && section) {
      section = false;
      describe(currentView);
    }
    path.style.setProperty('--at', position.toFixed(4));
    // The ruler only fits a view that has arrived.
    ruler.hidden = moving || !Number.isInteger(position);
  }

  /** Where a finger is on the line. The views are in the middle of its three parts. */
  function placeOf(x: number): number {
    const box = path.getBoundingClientRect();
    return Math.max(-1, Math.min(1, (3 * (x - box.left)) / box.width - 1.5));
  }

  function slide(event: PointerEvent): void {
    if (!hand || event.pointerId !== hand.pointer) return;
    const starts = hand.place === undefined;
    // Someone let go outside the line, before it was a slide.
    if (starts && !event.buttons) hand = undefined;
    if (!hand || starts && Math.abs(event.clientX - hand.x) < 4) return;
    hand.place = placeOf(event.clientX);
    if (starts) {
      path.setPointerCapture(event.pointerId);
      path.classList.add('held');
      motionChanged();
    }
    atom.follow(hand.place, !reduce.matches);
    const view = nearestView(hand.place);
    if (view !== currentView) describe(view);
    if (reduce.matches) paint();
  }

  function letGo(event: PointerEvent): void {
    if (!hand || event.pointerId !== hand.pointer) return;
    const { place } = hand;
    hand = undefined;
    path.classList.remove('held');
    // A press without a move is a click, and the line's labels take care of those.
    if (place === undefined) return;
    focus(nearestView(place));
    motionChanged();
  }

  function show(n: number): void {
    active = element(n);
    title.textContent = active.name;
    count.innerHTML = isotope(active) + particles(active);
    if (week) trigger.dataset.n = String(n);
    root.style.setProperty('--atom-accent', PAINT[active.family].light);
    atom = drawAtom(canvas, active);
    kind = '';
    orbital.innerHTML = cloudOptions(atom.states);
    time = 0;
    Object.assign(turn, unturned());
    focus('atom');
  }

  function step(seconds: number): void {
    if (!turn.held) time += seconds;
    settle(turn, seconds);
    paint(seconds);
  }

  function fade(progress: number): void {
    const opacity = String(Math.max(0, 1 - 1.65 * progress));
    heading.style.opacity = info.style.opacity = controls.style.opacity = ruler.style.opacity = opacity;
    if (select) select.style.opacity = opacity;
    info.inert = controls.inert = progress > 0;
  }

  // Without motion, the atom is only drawn when someone turns it, and goes back at once.
  reduce.addEventListener('change', () => {
    if (reduce.matches && atom?.camera.moving) focus(currentView);
  });
  turnable(trigger, canvas, turn, () => {
    if (!reduce.matches) return;
    if (!turn.held) Object.assign(turn, unturned());
    paint();
  });
  path.addEventListener('change', (event) => {
    focus((event.target as HTMLInputElement).value as View);
    motionChanged();
  });
  path.addEventListener('pointerdown', (event) => {
    if (event.button === 0 && hand?.place === undefined) hand = { pointer: event.pointerId, x: event.clientX };
  });
  path.addEventListener('pointermove', slide);
  path.addEventListener('pointerup', letGo);
  path.addEventListener('pointercancel', letGo);
  shape.addEventListener('change', (event) => {
    section = (event.target as HTMLInputElement).value === '2d';
    focus('electrons');
    motionChanged();
  });
  kinds.addEventListener('change', (event) => {
    kind = (event.target as HTMLInputElement).value;
    focus('nucleus');
  });
  orbital.addEventListener('change', () => focus('electrons'));

  return {
    show, step, fade, trigger, model, canvas, select,
    /** A slice is flat, so there is nothing to animate once it is on screen. */
    get still() { return section && hand?.place === undefined && !atom.camera.moving; },
  };
}
