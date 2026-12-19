import { drawAtom } from '../art/atom';
import { PAINT } from '../art/palette';
import { element } from '../data/elements';
import type { Status } from '../lib/schedule';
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
      <button type="button" class="weekly-atom-trigger"><svg aria-hidden="true"></svg></button>
    </div>`;
  root.hidden = false;

  const title = root.querySelector('h1')!;
  const count = root.querySelector('.weekly-atom-count')!;
  const svg = root.querySelector('svg')!;
  const model = root.querySelector<HTMLElement>('.weekly-atom-model')!;
  const trigger = root.querySelector<HTMLButtonElement>('.weekly-atom-trigger')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let draw: (seconds: number) => void;
  let time = 0;
  let previous: number | undefined;
  let frame: number | undefined;
  let inView = false;
  let scrollFrame: number | undefined;
  let progress = 0;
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
    draw(time);
  }

  function step(now: number): void {
    if (previous !== undefined) time += (now - previous) / 1000;
    previous = now;
    draw(time);
    frame = requestAnimationFrame(step);
  }

  function updateMotion(): void {
    const running = inView && progress < 1 && !document.hidden && !reduce.matches;
    if (running && frame === undefined) frame = requestAnimationFrame(step);
    if (!running && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = previous = undefined;
    }
  }

  function updateScroll(): void {
    scrollFrame = undefined;
    const height = root.offsetHeight;
    const table = puzzle.getBoundingClientRect();
    let box = tile?.getBoundingClientRect();
    // Let lower tiles rise into view before the atom completes its journey.
    const landingTop = box ? Math.min(height * 0.2, innerHeight - 40 - (box.top + box.height / 2 - table.top)) : height * 0.2;
    const previousProgress = progress;
    progress = reduce.matches ? 0 : unit((height - table.top) / (height - landingTop));
    const flying = !!tile && progress > 0 && progress < 1;
    root.classList.toggle('is-docking', flying);
    root.classList.toggle('is-docked', progress === 1);
    tile?.classList.toggle('atom-landed', progress === 1);
    if (progress === 1 && previousProgress < 1 && document.activeElement === trigger) {
      tile?.focus({ preventScroll: true });
    }

    let scale = 1 - 0.72 * progress;
    let opacity = 1 - progress ** 3;
    let x = 0;
    let y = 0;

    if (tile && box && (flying || progress !== previousProgress)) {
      const maxPan = puzzle.scrollWidth - puzzle.clientWidth;
      if (previousProgress === 0 && progress > 0 && table.bottom > 0) panStart = lastPan = puzzle.scrollLeft;
      // When someone swipes the table themselves, leave its horizontal position in their hands.
      if (lastPan !== undefined && Math.abs(lastPan - puzzle.scrollLeft) > 2) lastPan = undefined;
      if (!reduce.matches && maxPan > 1 && lastPan !== undefined) {
        const contentX = box.left + box.width / 2 - table.left + puzzle.scrollLeft;
        const destination = Math.max(0, Math.min(maxPan, contentX - puzzle.clientWidth / 2));
        const pan = Math.round(panStart + (destination - panStart) * ease(unit(progress / 0.84)));
        if (puzzle.scrollLeft !== pan) {
          puzzle.scrollLeft = pan;
          box = tile.getBoundingClientRect();
        }
        lastPan = puzzle.scrollLeft;
      }

      const origin = root.getBoundingClientRect();
      const originX = origin.left + model.offsetLeft + model.offsetWidth / 2;
      const originY = origin.top + model.offsetTop + model.offsetHeight / 2;
      const travel = ease(progress);
      x = (box.left + box.width / 2 - originX) * travel;
      y = (box.top + box.height / 2 - originY) * travel - Math.sin(Math.PI * travel) * Math.min(height * 0.09, 52);
      const viewBox = svg.viewBox.baseVal;
      const renderedWidth = Math.min(svg.clientWidth, svg.clientHeight * viewBox.width / viewBox.height);
      const tileScale = Math.min(box.width / renderedWidth, box.height / svg.clientHeight);
      scale = 1 + (tileScale - 1) * (1 - (1 - progress) ** 1.5);
      opacity = 1 - unit((progress - 0.93) / 0.07);
    }

    model.style.setProperty('--atom-scroll-x', `${x}px`);
    model.style.setProperty('--atom-scroll-y', `${y}px`);
    model.style.setProperty('--atom-scroll-scale', String(scale));
    model.style.setProperty('--atom-scroll-opacity', String(opacity));
    root.style.setProperty('--atom-heading-opacity', String(Math.max(0, 1 - 1.65 * progress)));
    updateMotion();
  }

  function queueScroll(): void {
    if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScroll);
  }

  show(first);
  root.querySelector('select')?.addEventListener('change', (event) => {
    show(Number((event.currentTarget as HTMLSelectElement).value));
    queueScroll();
  });
  root.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || reduce.matches || progress > 0) return;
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
  window.addEventListener('scroll', queueScroll, { passive: true });
  puzzle.addEventListener('scroll', queueScroll, { passive: true });
  new ResizeObserver(queueScroll).observe(root);
  reduce.addEventListener('change', queueScroll);
  document.addEventListener('visibilitychange', updateMotion);
  queueScroll();
}
