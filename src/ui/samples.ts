import { type Job, paintSamples } from '../art/specimen';
import { element } from '../data/elements';
import { type Turn, turnable, unturned } from './turn';

/** One turn takes about twelve seconds. */
const SPEED = 0.52;
const TILT = 0.3;
/** Nobody sees the difference between 30 and 60 pictures a second at this speed. A sample in someone's hand gets every frame. */
const PAUSE = 32;

interface Sample {
  canvas: HTMLCanvasElement;
  target: CanvasRenderingContext2D;
  n: number;
  /** After a throw, the speed calms down to the normal speed. */
  turn: Turn;
  visible: boolean;
}

const samples = new Map<Element, Sample>();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let frame: number | undefined;
let previous = 0;
let painted = 0;
let seconds = 0;
let pause = PAUSE;
let usual = 16;
let stale = false;

const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    const sample = samples.get(target);
    if (!sample) continue;
    sample.visible = isIntersecting;
    if (!target.isConnected) forget(target);
  }
  refresh();
}, { rootMargin: '60px' });

const resized = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    if (!target.isConnected) forget(target);
    // Twice the size on the page keeps the edges smooth on every screen.
    const pixels = Math.min(640, Math.round(contentRect.width * 2));
    const canvas = target as HTMLCanvasElement;
    if (pixels && canvas.width !== pixels) canvas.width = canvas.height = pixels;
  }
  refresh();
});

function forget(canvas: Element): void {
  samples.delete(canvas);
  observer.unobserve(canvas);
  resized.unobserve(canvas);
}

/** A letter instead of a sample, for browsers without 3D graphics. */
function plain({ target, n }: Job): void {
  const size = target.canvas.width;
  target.clearRect(0, 0, size, size);
  target.fillStyle = '#fff';
  target.font = `800 ${size * 0.5}px 'Bricolage Grotesque Variable', sans-serif`;
  target.textAlign = 'center';
  target.textBaseline = 'middle';
  target.fillText(element(n).symbol, size / 2, size / 2);
}

function move(turn: Turn, passed: number): void {
  if (turn.held || calm.matches) return;
  const ease = 1 - Math.exp(-passed * 1.6);
  turn.speed += ((turn.speed < 0 ? -SPEED : SPEED) - turn.speed) * ease;
  turn.yaw += turn.speed * passed;
  turn.pitch += (TILT - turn.pitch) * ease * 0.6;
}

function step(now: number): void {
  frame = undefined;
  const gap = now - previous;
  previous = now;
  // A slow computer gets fewer pictures, so that scrolling stays smooth.
  if (gap < 250) usual += (gap - usual) * 0.08;
  if (usual > 42 && pause < 250) {
    pause *= 1.6;
    usual = 16;
  }
  const passed = now - painted;
  const everyone = stale || passed >= pause - 4;
  const shown = [...samples.values()].filter((s) => s.visible && s.canvas.width > 2 && (everyone || s.turn.held));
  if (everyone) {
    const time = Math.min(0.1, passed / 1000);
    painted = now;
    stale = false;
    if (!calm.matches) seconds += time;
    for (const { turn } of shown) move(turn, time);
  }
  const jobs = shown.map(({ target, n, turn }) => ({ target, n, pose: turn, seconds }));
  if (jobs.length && !paintSamples(jobs)) {
    jobs.forEach(plain);
    return;
  }
  run();
}

function run(): void {
  const visible = [...samples.values()].filter((s) => s.visible);
  const needed = !document.hidden && visible.some((s) => stale || !calm.matches || s.turn.held);
  if (needed) frame ??= requestAnimationFrame(step);
  else if (frame !== undefined) {
    cancelAnimationFrame(frame);
    frame = undefined;
  }
}

function refresh(): void {
  stale = true;
  run();
}

/** Starts every new sample inside root. Each one turns by itself, and people can turn it by hand. */
export function showSamples(root: ParentNode): void {
  root.querySelectorAll<HTMLCanvasElement>('canvas.sample').forEach((canvas) => {
    const target = canvas.getContext('2d');
    if (!target || samples.has(canvas)) return;
    const n = Number(canvas.dataset.sample);
    // Neighbours do not turn in step.
    const turn = { ...unturned(), yaw: -0.36 + n * 0.7, pitch: TILT, speed: SPEED };
    samples.set(canvas, { canvas, target, n, turn, visible: false });
    // In someone's hand it is drawn on every frame. The last picture comes after they let go.
    turnable(canvas.closest<HTMLElement>('[data-turn]')!, canvas, turn, () => turn.held ? run() : refresh());
    observer.observe(canvas);
    resized.observe(canvas);
  });
}

document.addEventListener('visibilitychange', refresh);
calm.addEventListener('change', refresh);
