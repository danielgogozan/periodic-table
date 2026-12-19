import type { Discovery } from '../data/discoveries';
import { mix } from './palette';

// Molecular model colours, independent of the family colours on the puzzle.
export const ATOM_COLORS: Record<number, string> = {
  1: '#f6f5ff', 6: '#717388', 7: '#418eff', 8: '#ff475f', 11: '#be80ff', 14: '#ffc064', 17: '#a6d026', 92: '#43d8aa',
};

const radii: Record<number, number> = { 1: .44, 11: .38, 17: .62 };

/** Rotate in three dimensions and paint from back to front with a fixed light source. */
export function molecule(canvas: HTMLCanvasElement, model: Discovery) {
  const ctx = canvas.getContext('2d')!;
  const { sites, bonds } = model;
  const radius = (n: number) => model.formula === 'UO2' ? (n === 92 ? .76 : .98) : radii[n] ?? .68;
  const span = Math.max(...sites.map(([n, x, y, z]) => Math.hypot(x, y, z) + radius(n)));
  const unit = canvas.width * (model.crystal || model.formula === 'CH4' ? .4 : .45) / span;
  const crystal = model.crystal;
  const complex = !crystal && sites.length > 10;
  const colors = sites.map(([n]) => {
    const base = ATOM_COLORS[n]!;
    return {
      base, light: mix(base, '#ffffff', .82), dark: mix(base, '#130a2a', .62),
      edge: mix(base, '#ffffff', .27), bond: mix(base, '#e3dcff', .62),
    };
  });
  return (time: number) => {
    // Keep the fused rings legible throughout the turn.
    const yaw = complex ? .72 * Math.sin(time * .52 + .26) : time * .46 + (crystal ? .52 : .26);
    const tilt = (crystal ? -.38 : .42) + .21 * Math.sin(time * .62);
    const roll = complex ? .25 * Math.sin(time * .35) : crystal ? .08 : -.22;
    const points = sites.map(([n, x, y, z], i) => {
      const u = x * Math.cos(yaw) - z * Math.sin(yaw);
      const depth = z * Math.cos(yaw) + x * Math.sin(yaw);
      const v = y * Math.cos(tilt) + depth * Math.sin(tilt);
      const w = depth * Math.cos(tilt) - y * Math.sin(tilt);
      const scale = unit / (1 - .13 * w / span);
      return {
        x: canvas.width / 2 + scale * (u * Math.cos(roll) - v * Math.sin(roll)),
        y: canvas.height / 2 + scale * (v * Math.cos(roll) + u * Math.sin(roll)),
        z: w, r: radius(n) * scale, color: colors[i]!,
      };
    });

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const layers = points.map(({ x, y, z, r, color }) => ({ z, paint() {
      const gradient = ctx.createRadialGradient(x - .38 * r, y - .46 * r, 0, x, y, r);
      gradient.addColorStop(0, color.light);
      gradient.addColorStop(.38, color.base);
      gradient.addColorStop(.91, color.dark);
      gradient.addColorStop(1, color.edge);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }}));
    for (const [a, b, order] of bonds) {
      const from = points[a]!, to = points[b]!;
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const [, ax, ay, az] = sites[a]!, [, bx, by, bz] = sites[b]!;
      const length = Math.hypot(ax - bx, ay - by, az - bz);
      // Split sticks at their midpoint so the near end hides the far side of the model.
      for (const end of [from, to]) {
        layers.push({ z: (from.z + to.z + 2 * end.z) / 4 - .005, paint() {
          ctx.lineWidth = unit * (order ? .115 : .2);
          ctx.lineCap = 'round';
          ctx.strokeStyle = end.color.bond;
          const other = end === from ? to : from;
          const trim = end.r / unit / length * .96;
          for (const shift of order ? [-.13, .13] : [0]) {
            const dx = shift * unit * Math.sin(angle), dy = -shift * unit * Math.cos(angle);
            ctx.beginPath();
            ctx.moveTo(end.x + (other.x - end.x) * trim + dx, end.y + (other.y - end.y) * trim + dy);
            ctx.lineTo((from.x + to.x) / 2 + dx, (from.y + to.y) / 2 + dy);
            ctx.stroke();
          }
        }});
      }
    }
    layers.sort((a,b) => a.z - b.z).forEach(layer => layer.paint());
  };
}
