import { ELECTRON_SHELLS } from '../data/electron-shells';
import type { Element } from '../data/elements';
import { type Direction, fillPath, linePath, printed, RADIUS, RINGS, turned } from './ball';
import { mix, NIGHT, PAINT } from './palette';
import type { Pose } from './specimen';

const TURN = 2 * Math.PI;
const NS = 'http://www.w3.org/2000/svg';
let nextAtomId = 0;

interface Point {
  x: number;
  y: number;
  z: number;
  scale: number;
}

const UNTURNED: Pose = { yaw: 0, pitch: 0 };

/** A tilted circle around the nucleus. Two directions in space describe it, and turning the atom turns both. */
export function orbit(radius: number, tilt: number, roll: number) {
  const across: Direction = [radius * Math.cos(roll), radius * Math.sin(roll), 0];
  const along: Direction = [-radius * Math.cos(tilt) * Math.sin(roll), radius * Math.cos(tilt) * Math.cos(roll), radius * Math.sin(tilt)];
  let a = across;
  let b = along;
  /** Its place in the SVG view box, with everything nearer a little larger. */
  function at(angle: number): Point {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const z = a[2] * cos + b[2] * sin;
    const scale = 650 / (650 - z);
    return { x: (a[0] * cos + b[0] * sin) * scale, y: (a[1] * cos + b[1] * sin) * scale, z, scale };
  }
  return {
    at,
    turn(pose: Pose): void {
      a = turned(across, pose);
      b = turned(along, pose);
    },
    /** The angle at which the half in front of the nucleus begins. */
    front: (): number => Math.atan2(-a[2], b[2]),
    /** How far it reaches above or below the nucleus. */
    reach: (): number => Math.max(...Array.from({ length: 40 }, (_, i) => Math.abs(at(i * TURN / 40).y))),
  };
}

type Orbit = ReturnType<typeof orbit>;

/** The nucleus sways a little from side to side, so its symbol stays in front. */
const sway = (seconds: number) => 0.32 * Math.sin(0.8 * seconds);

function arc(ring: Orbit, start: number): string {
  return Array.from({ length: 41 }, (_, i) => {
    const { x, y } = ring.at(start + i * Math.PI / 40);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
}

/** The electrons always move, passing behind and in front of the nucleus, which sways slowly. The rings only change when someone turns the atom. */
export function drawAtom(svg: SVGSVGElement, element: Element): (seconds: number, pose?: Pose) => void {
  const id = `atom-${nextAtomId++}`;
  svg.setAttribute('viewBox', element.number <= 2 ? '-237 -138 474 276' : '-237 -207 474 414');
  const shells = ELECTRON_SHELLS[element.number - 1]!;
  const paint = PAINT[element.family];
  const nucleus = mix(paint.base, '#39234e', 0.19);
  const orbits = shells.map((count, i) => {
    const radius = shells.length === 1 ? 177 : 75 + 102 * i / (shells.length - 1);
    const tilt = shells.length === 1 ? 1.34 : 1.16 + 0.10 * Math.sin(i * 1.7);
    const ring = orbit(radius, tilt, -0.48 + 0.38 * i);
    const color = i % 2 === 0 ? paint.light : '#ffae95';
    const speed = 0.86 * (177 / radius) ** 0.5;
    return { ring, count, color, speed };
  });
  svg.innerHTML = `
    <defs>
      <radialGradient id="${id}-halo"><stop stop-color="${paint.base}" stop-opacity=".24"/><stop offset="1" stop-color="${paint.base}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-core" cx="30%" cy="24%" r="77%">
        <stop stop-color="${paint.light}"/><stop offset=".62" stop-color="${nucleus}"/><stop offset="1" stop-color="${paint.ink}"/>
      </radialGradient>
      <radialGradient id="${id}-electron" cx="34%" cy="28%" r="73%">
        <stop stop-color="#fff"/><stop offset=".3" stop-color="#fff3de" stop-opacity=".9"/><stop offset="1" stop-color="#fff3de" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g data-fit>
    <ellipse rx="228" ry="180" fill="url(#${id}-halo)"/>
    <g fill="none" data-rings-back>${orbits.map(({ color }) => `<path stroke="${color}" stroke-width="1.25" opacity=".34"/>`).join('')}</g>
    <g data-back></g>
    <circle cy="4" r="59" fill="#130e22"/>
    <circle r="${RADIUS}" fill="url(#${id}-core)" stroke="${paint.light}" stroke-width="1.4"/>
    <path data-disc fill="${paint.light}" opacity=".35"/>
    <path data-engraved fill="none" stroke="${paint.light}" stroke-width="1.3" opacity=".6"/>
    <path data-symbol fill="${NIGHT}"/>
    <path d="M-43-23A49 49 0 0 1-12-47" fill="none" stroke="#fff" opacity=".54" stroke-width="3.5" stroke-linecap="round"/>
    <g fill="none" data-rings-front>${orbits.map(({ color }) =>
      `<g stroke="${color}"><path stroke-width="7" opacity=".11"/><path stroke-width="1.7" opacity=".8"/></g>`).join('')}</g>
    <g data-front></g></g>`;

  const back = svg.querySelector('[data-back]')!;
  const front = svg.querySelector('[data-front]')!;
  const fit = svg.querySelector('[data-fit]')!;
  const disc = svg.querySelector('[data-disc]')!;
  const engraved = svg.querySelector('[data-engraved]')!;
  const symbol = svg.querySelector('[data-symbol]')!;
  const letters = printed(element.symbol);
  const backRings = svg.querySelectorAll('[data-rings-back] path');
  const frontRings = svg.querySelectorAll('[data-rings-front] g');
  const size = element.number <= 2 ? 11 : element.number <= 18 ? 7 : 4;
  const electrons = orbits.flatMap(({ ring, count, color, speed }, shell) =>
    Array.from({ length: count }, (_, i) => {
      const dot = document.createElementNS(NS, 'g');
      dot.setAttribute('class', 'electron');
      dot.style.color = color;
      dot.innerHTML = `<circle r="${size * 1.75}" fill="currentColor" opacity=".16"/><circle r="${size}" fill="currentColor"/><circle r="${size}" fill="url(#${id}-electron)"/>`;
      return { dot, ring, speed, phase: 0.65 + shell * 0.54 + i * TURN / count };
    })
  );
  let drawn: Pose | undefined;
  return (seconds, pose = UNTURNED) => {
    if (drawn?.yaw !== pose.yaw || drawn.pitch !== pose.pitch) {
      drawn = { yaw: pose.yaw, pitch: pose.pitch };
      orbits.forEach(({ ring }, i) => {
        ring.turn(pose);
        const front = ring.front();
        backRings[i]!.setAttribute('d', arc(ring, front + Math.PI));
        const path = arc(ring, front);
        for (const half of frontRings[i]!.children) half.setAttribute('d', path);
      });
      // Hydrogen and helium have a flat stage. Step back a little when someone turns their ring upright.
      const room = svg.viewBox.baseVal.height / 2 - 6;
      const zoom = Math.min(1, room / Math.max(...orbits.map(({ ring }) => ring.reach())));
      fit.setAttribute('transform', `scale(${zoom.toFixed(3)})`);
    }
    const facing = { yaw: pose.yaw + sway(seconds), pitch: pose.pitch };
    disc.setAttribute('d', fillPath(RINGS.slice(0, 1), facing));
    engraved.setAttribute('d', linePath(RINGS, facing));
    symbol.setAttribute('d', fillPath(letters, facing));
    for (const { dot, ring, speed, phase } of electrons) {
      const { x, y, z, scale } = ring.at(phase + seconds * speed);
      dot.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`);
      dot.setAttribute('opacity', z < 0 ? '0.72' : '1');
      const layer = z < 0 ? back : front;
      if (dot.parentElement !== layer) layer.append(dot);
    }
  };
}
