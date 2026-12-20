import { drawAtom } from '../art/atom';
import { PAINT } from '../art/palette';
import { element } from '../data/elements';
import { atomViewer } from './atom-viewer';
import { elementCard } from './card';
import { showSamples } from './samples';
import { settle, turnable, unturned } from './turn';

/** Opens the card for anything on the page that carries data-n. */
export function details(): void {
  const card = document.createElement('aside');
  card.className = 'card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'card-title');
  card.hidden = true;
  const dialog = document.createElement('dialog');
  dialog.className = 'atom-dialog';
  dialog.setAttribute('aria-labelledby', 'detail-atom-title');
  dialog.innerHTML = `<button type="button" class="atom-back" autofocus>
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3 2 9l6 6M2 9h14"/></svg>
    Back to details
  </button><div></div>`;
  document.querySelector('main')!.append(card, dialog);
  const viewer = atomViewer(dialog.querySelector('div')!, updateMotion);
  let opener: HTMLElement | SVGElement | null = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let draw: ((passed: number) => void) | undefined;
  let frame: number | undefined;
  let previous: number | undefined;
  let byHand = false;

  function spin(now: number): void {
    const seconds = Math.min(0.1, (now - (previous ?? now)) / 1000);
    if (dialog.open) viewer.step(seconds);
    else draw?.(seconds);
    previous = now;
    if (dialog.open && viewer.still) updateMotion();
    else frame = requestAnimationFrame(spin);
  }

  function updateMotion(): void {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = previous = undefined;
    const animate = dialog.open ? !viewer.still : draw && !card.hidden;
    if (animate && !reduce.matches && !document.hidden) frame = requestAnimationFrame(spin);
  }

  function close(): void {
    card.hidden = true;
    draw = undefined;
    updateMotion();
    document.querySelectorAll('.linked').forEach((el) => el.classList.remove('linked'));
  }

  function open(at: HTMLElement | SVGElement): void {
    close();
    opener = at;
    const n = Number(at.dataset.n);
    const overAtom = at.classList.contains('weekly-atom-trigger');
    card.classList.toggle('over-atom', overAtom);
    for (const [name, color] of Object.entries(PAINT[element(n).family])) card.style.setProperty(`--${name}`, color);
    card.innerHTML = elementCard(n);
    card.hidden = false;
    showSamples(card);
    const atom = card.querySelector<HTMLCanvasElement>('.card-atom canvas')!;
    const { draw: paint } = drawAtom(atom, element(n), true);
    const turn = unturned();
    let time = 0;
    draw = (passed) => {
      time += passed;
      settle(turn, passed);
      paint(time, turn);
    };
    // Without motion, the atom is only drawn when someone turns it, and goes back at once.
    turnable(atom, atom, turn, () => {
      if (frame !== undefined) return;
      if (!turn.held) Object.assign(turn, unturned());
      draw?.(0);
    });
    draw(0);
    updateMotion();
    card.scrollTop = 0;
    document.querySelectorAll(`[data-n="${n}"]`).forEach((el) => el.classList.add('linked'));
    const box = at.getBoundingClientRect();
    const size = card.getBoundingClientRect();
    const clamp = (v: number, max: number) => Math.max(8, Math.min(v, max - 8));
    const left = overAtom
      ? box.left + (box.width - size.width) / 2
      : box.right + 14 + size.width < innerWidth ? box.right + 14 : box.left - size.width - 14;
    card.style.left = `${clamp(left, innerWidth - size.width)}px`;
    const top = clamp(box.top + (box.height - size.height) / 2, innerHeight - size.height);
    card.style.top = `${top + (overAtom ? 0 : scrollY)}px`;
  }

  dialog.querySelector('button')!.addEventListener('click', (event) => {
    byHand = event.detail > 0;
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    // Only someone who uses the keyboard needs to see where they are.
    const back: FocusOptions & { focusVisible?: boolean } = { preventScroll: true };
    if (byHand) back.focusVisible = false;
    byHand = false;
    card.querySelector<HTMLElement>('[data-explore]')?.focus(back);
    updateMotion();
  });
  window.addEventListener('scroll', () => {
    if (!dialog.open && !card.hidden && card.classList.contains('over-atom')) close();
  }, { passive: true });
  reduce.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);

  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (dialog.open || dialog.contains(target)) return;
    const explore = target.closest<HTMLElement>('[data-explore]');
    if (explore) {
      viewer.show(Number(explore.dataset.explore));
      dialog.showModal();
      dialog.scrollTop = 0;
      updateMotion();
      return;
    }
    const about = target.closest<HTMLElement | SVGElement>('[data-n]');
    if (about) open(about);
    else if (!card.contains(target) || target.closest('[data-close]')) close();
  });

  document.addEventListener('keydown', (event) => {
    if (dialog.open) return;
    if (event.key === 'Escape' && !card.hidden) {
      close();
      opener?.focus({ preventScroll: true });
      return;
    }
    const about = (event.target as Element).closest<HTMLElement | SVGElement>('[data-n]');
    if (!about || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    open(about);
    card.querySelector<HTMLElement>('[data-close]')!.focus({ preventScroll: true });
  });
}
