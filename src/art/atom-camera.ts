export type View = 'electrons' | 'atom' | 'nucleus';

/** The three views lie on one line, from the outside of the atom to its centre. */
export const STOPS: Record<View, number> = { electrons: -1, atom: 0, nucleus: 1 };
export const VIEWS = Object.keys(STOPS) as View[];

export const nearestView = (place: number): View => (place < -0.5 ? 'electrons' : place > 0.5 ? 'nucleus' : 'atom');

// How tightly the camera follows: softly towards a view, closely behind a finger.
const GLIDE = 9.5;
const FINGER = 32;

export function atomCamera() {
  let position = 0;
  let speed = 0;
  let target = 0;
  let pull = GLIDE;

  function aim(place: number, animate: boolean, strength: number) {
    target = Math.max(-1, Math.min(1, place));
    pull = strength;
    if (!animate) finish();
  }

  function finish() {
    position = target;
    speed = 0;
  }

  /** A spring that never bounces. It keeps its speed when the target changes, so a new direction is never a jolt. */
  function advance(seconds: number) {
    if (position !== target) {
      const off = position - target;
      const rush = speed + pull * off;
      const fade = Math.exp(-pull * seconds);
      position = Math.max(-1, Math.min(1, target + (off + rush * seconds) * fade));
      speed = (speed - pull * rush * seconds) * fade;
      if (Math.abs(position - target) < 0.0008 && Math.abs(speed) < 0.02) finish();
    }
    return { nucleus: Math.max(0, position), electrons: Math.max(0, -position) };
  }

  return {
    advance,
    focus: (view: View, animate: boolean) => aim(STOPS[view], animate, GLIDE),
    follow: (place: number, animate: boolean) => aim(place, animate, FINGER),
    get position() { return position; },
    get moving() { return position !== target; },
  };
}
