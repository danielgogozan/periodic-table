import { drawAtom } from '../art/atom';
import { PAINT } from '../art/palette';
import { element } from '../data/elements';
import type { Status } from '../lib/schedule';
import { settle, turnable, unturned } from './turn';
import './weekly-atom.css';

const LABEL = {
  before: 'First up',
  studying: 'Element of the week',
  break: 'Up next',
};

const unit = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

export function atomOfTheWeek(root: HTMLElement, status: Status, puzzle: HTMLElement): void {
  if (status.phase === 'done') {
    root.classList.add('completed');
    root.innerHTML = '<h1 id="weekly-atom-title">Everything is complete</h1>';
    root.hidden = false;
    return;
  }

  const choices = status.current.length ? status.current : status.next;
  const first = choices[0];
  if (first === undefined) return;

  root.innerHTML = `
    <header class="weekly-atom-heading">
      <p class="weekly-atom-label">${LABEL[status.phase]}</p>
      <h1 id="weekly-atom-title"></h1>
      <p class="weekly-atom-count"></p>
    </header>
    ${choices.length > 1 ? `<label class="weekly-atom-select">Choose an element
      <select>${choices.map((n) => `<option value="${n}">${element(n).name}</option>`).join('')}</select>
    </label>` : ''}
    <div class="weekly-atom-model">
      <button type="button" class="weekly-atom-trigger" data-turn><svg aria-hidden="true"></svg></button>
    </div>`;
  root.hidden = false;

  const heading = root.querySelector<HTMLElement>('.weekly-atom-heading')!;
  const select = root.querySelector<HTMLElement>('.weekly-atom-select');
  const title = root.querySelector('h1')!;
  const count = root.querySelector('.weekly-atom-count')!;
  const svg = root.querySelector('svg')!;
  const model = root.querySelector<HTMLElement>('.weekly-atom-model')!;
  const trigger = root.querySelector<HTMLButtonElement>('.weekly-atom-trigger')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let draw: ReturnType<typeof drawAtom>;
  const turn = unturned();
  let time = 0;
  let previous: number | undefined;
  let frame: number | undefined;
  let inView = false;
  let progress = 0;
  let place: ReturnType<typeof measure>;
  let tile: SVGElement | null = null;
  let panStart = 0;
  let lastPan: number | undefined;

  function show(n: number): void {
    const active = element(n);
    const electrons = `${n} ${n === 1 ? 'electron' : 'electrons'}`;
    title.textContent = active.name;
    count.textContent = `Atomic number ${n} · ${electrons}`;
    trigger.dataset.n = String(n);
    trigger.setAttribute('aria-label', `Open ${active.name} details. Electron shell model with ${electrons}.`);
    tile?.classList.remove('atom-landed');
    tile = puzzle.querySelector<SVGElement>(`.tile.current[data-n="${n}"]`);
    root.style.setProperty('--atom-accent', PAINT[active.family].light);
    draw = drawAtom(svg, active);
    time = 0;
    Object.assign(turn, unturned());
    draw(time, turn);
  }

  /** Everything the flight needs to know about the layout. Read once per layout, because reading it on every frame is slow. */
  function measure() {
    const page = root.parentElement!.getBoundingClientRect();
    const top = page.top + scrollY;
    const height = root.offsetHeight;
    const table = { left: puzzle.offsetLeft, top: top + puzzle.offsetTop - root.parentElement!.offsetTop };
    const viewBox = svg.viewBox.baseVal;
    const atom = {
      x: root.offsetLeft + model.offsetLeft + model.offsetWidth / 2,
      y: model.offsetTop + model.offsetHeight / 2,
      width: Math.min(svg.clientWidth, svg.clientHeight * viewBox.width / viewBox.height),
      height: svg.clientHeight,
    };
    let goal: { x: number; y: number; scale: number } | undefined;
    if (tile) {
      // The styles give the tile's resting place, without its bounce.
      const style = getComputedStyle(tile);
      const [x, y, w, h] = [style.left, style.top, style.width, style.height].map(parseFloat) as [number, number, number, number];
      goal = { x: x + w / 2, y: y + h / 2, scale: Math.min(w / atom.width, h / atom.height) };
    }
    // Let lower tiles rise into view before the atom completes its journey.
    const landing = goal ? Math.min(height * 0.2, innerHeight - 40 - goal.y) : height * 0.2;
    return { top, height, table, atom, goal, landing, width: puzzle.clientWidth, maxPan: puzzle.scrollWidth - puzzle.clientWidth };
  }

  /** How far the atom should be on its way, for the current scroll position. */
  const wanted = () => (reduce.matches ? 0 : unit((place.height - (place.table.top - scrollY)) / (place.height - place.landing)));

  /** Moves the atom to a point on its way from the top of the page to its tile. */
  function fly(next: number): void {
    const before = progress;
    progress = next;
    const { top, height, table, atom, goal, width, maxPan } = place;
    const flying = !!goal && progress > 0 && progress < 1;
    root.classList.toggle('is-docking', flying);
    root.classList.toggle('is-docked', progress === 1);
    tile?.classList.toggle('atom-landed', progress === 1);
    if (progress === 1 && before < 1 && document.activeElement === trigger) tile?.focus({ preventScroll: true });

    let scale = 1 - 0.72 * progress;
    let opacity = 1 - progress ** 3;
    let x = 0;
    let y = 0;
    if (goal && (flying || progress !== before)) {
      let pan = puzzle.scrollLeft;
      if (before === 0 && progress > 0) panStart = lastPan = pan;
      // When someone swipes the table themselves, leave its horizontal position in their hands.
      if (lastPan !== undefined && Math.abs(lastPan - pan) > 2) lastPan = undefined;
      if (maxPan > 1 && lastPan !== undefined) {
        const destination = Math.max(0, Math.min(maxPan, goal.x - width / 2));
        const to = Math.round(panStart + (destination - panStart) * ease(unit(progress / 0.84)));
        if (to !== pan) puzzle.scrollLeft = to;
        lastPan = pan = to;
      }

      const travel = ease(progress);
      const stuck = Math.max(0, top - scrollY);
      x = (table.left + goal.x - pan - atom.x) * travel;
      y = (table.top - scrollY + goal.y - stuck - atom.y) * travel - Math.sin(Math.PI * travel) * Math.min(height * 0.09, 52);
      scale = 1 + (goal.scale - 1) * (1 - (1 - progress) ** 1.5);
      opacity = 1 - unit((progress - 0.93) / 0.07);
    }
    model.style.transform = progress ? `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})` : '';
    model.style.opacity = String(opacity);
    heading.style.opacity = String(Math.max(0, 1 - 1.65 * progress));
    if (select) select.style.opacity = heading.style.opacity;
  }

  function step(now: number): void {
    frame = undefined;
    const passed = previous === undefined ? 16 : Math.min(100, now - previous);
    previous = now;
    const goal = wanted();
    // Glide towards the scroll position, so a quick swipe still shows a flight instead of a jump.
    const next = progress + (goal - progress) * (1 - Math.exp(-passed / 60));
    if (progress !== goal || progress > 0) fly(Math.abs(goal - next) < 0.002 ? goal : next);
    if (inView && progress < 1) {
      time += passed / 1000;
      settle(turn, passed / 1000);
      draw(time, turn);
    }
    updateMotion();
  }

  function updateMotion(): void {
    const running = !document.hidden && !reduce.matches && ((inView && progress < 1) || progress !== wanted());
    if (running) frame ??= requestAnimationFrame(step);
    else {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = previous = undefined;
    }
  }

  function updateLayout(): void {
    place = measure();
    fly(wanted());
    updateMotion();
  }

  show(first);
  // Without motion, the atom is only drawn when someone turns it, and goes back at once.
  turnable(trigger, svg, turn, () => {
    if (frame !== undefined) return;
    if (!turn.held) Object.assign(turn, unturned());
    draw(time, turn);
  });
  updateLayout();
  root.querySelector('select')?.addEventListener('change', (event) => {
    show(Number((event.currentTarget as HTMLSelectElement).value));
    updateLayout();
  });
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || reduce.matches || progress > 0 || turn.held) return;
    const box = root.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    trigger.style.transform = `translate(${x * 28}px, ${y * 22}px) rotateX(${-y * 30}deg) rotateY(${x * 36}deg)`;
  });
  root.addEventListener('pointerleave', () => { trigger.style.transform = ''; });
  new IntersectionObserver(([entry]) => {
    inView = entry!.isIntersecting;
    updateMotion();
  }).observe(svg);
  window.addEventListener('scroll', updateMotion, { passive: true });
  const resized = new ResizeObserver(updateLayout);
  resized.observe(root);
  resized.observe(puzzle);
  reduce.addEventListener('change', updateLayout);
  document.addEventListener('visibilitychange', updateMotion);
}
