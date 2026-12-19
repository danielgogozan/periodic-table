import { ELECTRON_SHELLS } from '../data/electron-shells';
import type { Element } from '../data/elements';
import { mix, PAINT } from './palette';

const TURN = 2 * Math.PI;
const NS = 'http://www.w3.org/2000/svg';
let nextAtomId = 0;

interface Point {
  x: number;
  y: number;
  z: number;
  scale: number;
}

/** Project a tilted circle from three dimensions into the SVG view box. */
function orbit(radius: number, tilt: number, roll: number) {
  const tiltCos = Math.cos(tilt);
  const tiltSin = Math.sin(tilt);
  const rollCos = Math.cos(roll);
  const rollSin = Math.sin(roll);
  return (angle: number): Point => {
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle) * tiltCos;
    const z = radius * Math.sin(angle) * tiltSin;
    const scale = 650 / (650 - z);
    return { x: (x * rollCos - y * rollSin) * scale, y: (x * rollSin + y * rollCos) * scale, z, scale };
  };
}

function arc(project: (angle: number) => Point, start: number): string {
  return Array.from({ length: 41 }, (_, i) => {
    const { x, y } = project(start + i * Math.PI / 40);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
}

/** The ring paths stay fixed. Only the electrons move, passing behind and in front of the nucleus. */
export function drawAtom(svg: SVGSVGElement, element: Element): (seconds: number) => void {
  const id = `atom-${nextAtomId++}`;
  svg.setAttribute('viewBox', element.number <= 2 ? '-237 -138 474 276' : '-237 -207 474 414');
  const shells = ELECTRON_SHELLS[element.number - 1]!;
  const paint = PAINT[element.family];
  const nucleus = mix(paint.base, '#39234e', 0.19);
  const orbits = shells.map((count, i) => {
    const radius = shells.length === 1 ? 177 : 75 + 102 * i / (shells.length - 1);
    const tilt = shells.length === 1 ? 1.34 : 1.16 + 0.10 * Math.sin(i * 1.7);
    const project = orbit(radius, tilt, -0.48 + 0.38 * i);
    const color = i % 2 === 0 ? paint.light : '#ffae95';
    const speed = 0.86 * (177 / radius) ** 0.5;
    return { project, count, color, speed };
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
    <ellipse rx="228" ry="180" fill="url(#${id}-halo)"/>
    <g fill="none">${orbits.map(({ project, color }) =>
      `<path d="${arc(project, Math.PI)}" stroke="${color}" stroke-width="1.25" opacity=".34"/>`).join('')}</g>
    <g data-back></g>
    <circle cy="4" r="59" fill="#130e22"/>
    <circle r="57" fill="url(#${id}-core)" stroke="${paint.light}" stroke-width="1.4"/>
    <path d="M-43-23A49 49 0 0 1-12-47" fill="none" stroke="#fff" opacity=".54" stroke-width="3.5" stroke-linecap="round"/>
    <text y="20" text-anchor="middle" fill="#15121f" font-size="${element.symbol.length === 1 ? 65 : 56}" font-weight="900">${element.symbol}</text>
    <g fill="none">${orbits.map(({ project, color }) => {
      const path = arc(project, 0);
      return `<path d="${path}" stroke="${color}" stroke-width="7" opacity=".11"/><path d="${path}" stroke="${color}" stroke-width="1.7" opacity=".8"/>`;
    }).join('')}</g>
    <g data-front></g>`;

  const back = svg.querySelector('[data-back]')!;
  const front = svg.querySelector('[data-front]')!;
  const size = element.number <= 2 ? 11 : element.number <= 18 ? 7 : 4;
  const electrons = orbits.flatMap(({ project, count, color, speed }, shell) =>
    Array.from({ length: count }, (_, i) => {
      const dot = document.createElementNS(NS, 'g');
      dot.setAttribute('class', 'electron');
      dot.style.color = color;
      dot.innerHTML = `<circle r="${size * 1.75}" fill="currentColor" opacity=".16"/><circle r="${size}" fill="currentColor"/><circle r="${size}" fill="url(#${id}-electron)"/>`;
      return { dot, project, speed, phase: 0.65 + shell * 0.54 + i * TURN / count };
    })
  );
  return (seconds) => {
    for (const { dot, project, speed, phase } of electrons) {
      const { x, y, z, scale } = project(phase + seconds * speed);
      dot.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`);
      dot.setAttribute('opacity', z < 0 ? '0.72' : '1');
      const layer = z < 0 ? back : front;
      if (dot.parentElement !== layer) layer.append(dot);
    }
  };
}
