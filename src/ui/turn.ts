import type { Pose } from '../art/specimen';

/** How something is turned, and how fast it still moves after someone let go of it. */
export interface Turn extends Pose {
  speed: number;
  lift: number;
  held: boolean;
}

export const unturned = (): Turn => ({ yaw: 0, pitch: 0, speed: 0, lift: 0, held: false });

interface Grip {
  holder: HTMLElement;
  body: Element;
  turn: Turn;
  changed: () => void;
}

const FASTEST = 9;
const within = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
/** Almost straight up or down, but never over the top. */
const tip = (pitch: number) => within(pitch, 1.45);

const grips = new WeakMap<Element, Grip>();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let hand: { grip: Grip; pointer: number; x: number; y: number; at: number; moved: number } | undefined;
let wasDragged = false;

/** Lets people turn the body by dragging its holder, which needs data-turn. Calls changed when they grab it, move it and let go. */
export function turnable(holder: HTMLElement, body: Element, turn: Turn, changed: () => void): void {
  grips.set(holder, { holder, body, turn, changed });
}

const CIRCLE = 2 * Math.PI;
/** A soft spring that does not bounce. */
const PULL = 5;
const BRAKE = 2 * Math.sqrt(PULL);

/** After someone lets go, it glides back to how it was at the start, the shortest way round. */
export function settle(turn: Turn, seconds: number): void {
  if (turn.held) return;
  const off = turn.yaw - CIRCLE * Math.round(turn.yaw / CIRCLE);
  turn.speed -= (PULL * off + BRAKE * turn.speed) * seconds;
  turn.lift -= (PULL * turn.pitch + BRAKE * turn.lift) * seconds;
  turn.yaw += turn.speed * seconds;
  turn.pitch = tip(turn.pitch + turn.lift * seconds);
}

document.addEventListener('pointerdown', (event) => {
  wasDragged = false;
  const holder = (event.target as Element).closest('[data-turn]');
  const grip = holder && grips.get(holder);
  if (!grip || event.button !== 0 || hand) return;
  grip.holder.setPointerCapture(event.pointerId);
  grip.holder.classList.add('held');
  Object.assign(grip.turn, { speed: 0, lift: 0, held: true });
  hand = { grip, pointer: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp, moved: 0 };
  grip.changed();
});

document.addEventListener('pointermove', (event) => {
  if (!hand || event.pointerId !== hand.pointer) return;
  const { body, turn, changed } = hand.grip;
  const [dx, dy] = [event.clientX - hand.x, event.clientY - hand.y];
  // From one edge to the other is half a turn.
  const box = body.getBoundingClientRect();
  const reach = Math.PI / Math.max(60, Math.min(box.width, box.height));
  turn.yaw += dx * reach;
  turn.pitch = tip(turn.pitch + dy * reach);
  const time = Math.max(1, event.timeStamp - hand.at) / 1000;
  turn.speed += ((dx * reach) / time - turn.speed) * 0.35;
  turn.lift += ((dy * reach) / time - turn.lift) * 0.35;
  hand = { ...hand, x: event.clientX, y: event.clientY, at: event.timeStamp, moved: hand.moved + Math.abs(dx) + Math.abs(dy) };
  changed();
});

function letGo(event: PointerEvent): void {
  if (!hand || event.pointerId !== hand.pointer) return;
  const { grip: { holder, turn, changed }, moved, at } = hand;
  hand = undefined;
  wasDragged = moved > 6 && event.type === 'pointerup';
  // The click of this same press comes right away. A later one is meant.
  setTimeout(() => { wasDragged = false; }, 60);
  holder.classList.remove('held');
  // Someone who holds still before letting go does not throw it.
  const thrown = event.timeStamp - at < 90 && moved > 6 && !calm.matches;
  Object.assign(turn, { held: false, speed: thrown ? within(turn.speed, FASTEST) : 0, lift: thrown ? within(turn.lift, FASTEST) : 0 });
  changed();
}
document.addEventListener('pointerup', letGo);
document.addEventListener('pointercancel', letGo);

// Turning something must not also open its card.
document.addEventListener('click', (event) => {
  if (!wasDragged) return;
  wasDragged = false;
  event.stopPropagation();
  event.preventDefault();
}, true);
