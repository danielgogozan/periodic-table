import { ATOM_COLORS, molecule } from '../art/molecule';
import { discoveries } from '../data/discoveries';
import type { ScheduleConfig, Status } from '../lib/schedule';
import './lab.css';

const formula = (s: string) => s.replace(/\d+/g, '<sub>$&</sub>');
const lock = '<svg aria-label="Locked" role="img" viewBox="0 0 24 24"><path d="M6 11V8a6 6 0 0 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="10" width="18" height="13" rx="4" fill="currentColor"/><circle cx="12" cy="16" r="2" fill="#241b38"/></svg>';

const dateLabel = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export function lab(root: HTMLElement, status: Status, config: ScheduleConfig): void {
  const collection = discoveries(status.studied, config);
  const items = collection.map(({ model, ingredients, date, unlocked }, i) => {
    const chips = ingredients.map(e => {
      const state = e.collected ? 'finished' : status.current.includes(e.number) ? 'this week' : 'still to come';
      return `<button class="ingredient ${e.collected ? 'collected' : ''}" style="--atom:${ATOM_COLORS[e.number]}" data-n="${e.number}" aria-label="${e.name}, ${state}">${e.symbol}</button>`;
    }).join('');
    return `<article class="discovery ${unlocked ? 'unlocked' : 'locked'}">
      <button type="button" class="specimen" data-model="${i}" ${unlocked ? '' : 'disabled'} aria-label="${unlocked ? 'Explore' : 'Locked'} ${model.name}">
        <canvas aria-hidden="true" width="500" height="410"></canvas>
        <span>${unlocked ? '' : lock}<b>${formula(model.formula)}</b></span>
      </button>
      <h3>${model.name}</h3>
      <p>${unlocked ? 'Unlocked' : 'Expected'} <time datetime="${date}">${dateLabel.format(new Date(date))}</time></p>
      <div class="ingredients">${chips}</div>
    </article>`;
  }).join('');
  root.innerHTML = `<header><h2 id="lab-title">Molecule lab</h2>
    <p>Molecules and crystals unlock when all their elements reach the shelves.</p></header>
    <div class="specimens">${items}</div>
    <dialog aria-labelledby="sample-title"><button type="button" class="close" aria-label="Close">×</button>
    <h3 id="sample-title"></h3><div class="sample-formula"></div>
    <canvas aria-hidden="true" width="900" height="738"></canvas><div class="legend"></div><p></p></dialog>`;

  const dialog = root.querySelector('dialog')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set<HTMLCanvasElement>();
  const models = new Map<HTMLCanvasElement, ReturnType<typeof molecule>>();
  let frame: number | undefined;
  let previous = 0;
  let time = 0;
  function spin(now: number): void {
    if (now - previous >= 32) {
      time += Math.min(now - previous, 80) / 1000;
      previous = now;
      for (const canvas of visible) {
        if (dialog.open === dialog.contains(canvas)) models.get(canvas)?.(time);
      }
    }
    frame = requestAnimationFrame(spin);
  }
  function update(): void {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    if (visible.size && !document.hidden && !reduced.matches) frame = requestAnimationFrame(spin);
    else if (reduced.matches) models.forEach(draw => draw(0));
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const canvas = entry.target as HTMLCanvasElement;
      if (entry.isIntersecting) visible.add(canvas);
      else visible.delete(canvas);
    }
    update();
  });
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);

  root.querySelectorAll<HTMLButtonElement>('.specimen').forEach(button => {
    const { model, ingredients, unlocked } = collection[Number(button.dataset.model)]!;
    const canvas = button.querySelector('canvas')!;
    const draw = molecule(canvas, model);
    draw(0);
    models.set(canvas, draw);
    observer.observe(canvas);
    if (!unlocked) return;
    button.addEventListener('click', () => {
      dialog.querySelector('h3')!.textContent = model.name;
      dialog.querySelector('.sample-formula')!.innerHTML = formula(model.formula) + (model.crystal ? ' · Crystal' : '');
      dialog.querySelector('p')!.textContent = model.caption;
      dialog.querySelector('.legend')!.innerHTML = ingredients.map(e =>
        `<span style="--atom:${ATOM_COLORS[e.number]}">${e.name}</span>`).join('');
      const large = dialog.querySelector('canvas')!;
      const inspect = molecule(large, model);
      inspect(reduced.matches ? 0 : time);
      models.set(large, inspect);
      dialog.showModal();
      observer.observe(large);
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || (event.target as Element).closest('.close')) dialog.close();
  });
}
