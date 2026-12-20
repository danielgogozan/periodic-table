import type { Element } from '../data/elements';
import { orbitals } from '../lib/orbitals';
import { atomCamera, type View } from './atom-camera';
import { cloud, drawCloud, drawSection } from './cloud';
import { drawNucleus, nucleus } from './nucleus';
import type { Pose } from './specimen';

export type { View } from './atom-camera';

/** A slow change of viewpoint across one stationary sample. Time is camera
 * time only. Neither the electron density nor the nucleus evolves on a loop. */
export function drawAtom(canvas: HTMLCanvasElement, element: Element, small = false) {
  const size = small ? 440 : 880;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(size / 2, size / 2);
  const model = nucleus(element);
  const states = orbitals(element.number);
  const all = cloud(states);
  const paintNucleus = drawNucleus(ctx, model);
  const paintCloud = drawCloud(ctx);
  // Bring the whole atom closer without changing the measured views.
  const atomZoom = 1.3;
  const inset = 0.235 * atomZoom * size / (2 * model.reach);
  const zoom = 0.91 * size / (2 * model.reach);
  const camera = atomCamera();
  let field = all;
  let species = '';
  let section: HTMLCanvasElement | undefined;
  let buffer: CanvasRenderingContext2D | undefined;
  let last: (Pose & { seconds: number }) | undefined;

  function layer() {
    const surface = document.createElement('canvas');
    surface.width = surface.height = size;
    const context = surface.getContext('2d')!;
    context.translate(size / 2, size / 2);
    return context;
  }

  function focus(view: View, label = '', slice = false, animate = false) {
    last = undefined;
    // Keep the outgoing filters until their layers have faded away.
    if (view === 'nucleus') species = label;
    if (view === 'electrons') {
      const selected = states.find(s => s.label === label);
      if (!selected) field = all;
      else if (field.selected !== selected) field = cloud(states, selected);
      if (slice) {
        const plane = layer();
        drawSection(plane, field);
        section = plane.canvas;
      } else section = undefined;
    }
    camera.focus(view, animate);
  }

  /** The camera goes where someone holds it, also between two views. */
  function follow(place: number, animate: boolean) {
    last = undefined;
    camera.follow(place, animate);
  }

  /** How much fits in the picture when the camera has arrived. */
  function measure(view: View) {
    return {
      width: view === 'nucleus' ? size / zoom : view === 'atom' ? 2 * all.radiusPm / atomZoom : 2 * field.radiusPm,
      unit: view === 'nucleus' ? 'fm' : 'pm',
      orbitalCount: view === 'electrons' && field.selected ? field.layers.length : 0,
    };
  }

  // putImageData ignores globalAlpha. Composite only the moving frames
  // through a buffer, keeping the idle renderer on the visible canvas.
  function blend(image: HTMLCanvasElement, opacity: number) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, -size / 2, -size / 2);
    ctx.restore();
  }

  function draw(seconds: number, turn: Pose, elapsed = 0) {
    // Limit idle camera updates to about 30 fps. Dragging and zooming follow the display.
    if (!camera.moving && last && last.yaw === turn.yaw && last.pitch === turn.pitch && seconds - last.seconds < 0.032) return;
    last = { yaw: turn.yaw, pitch: turn.pitch, seconds };
    const pose = {
      yaw: turn.yaw + 0.65 * Math.sin(seconds * 0.23),
      pitch: turn.pitch + 0.24 * Math.sin(seconds * 0.32),
    };
    const { nucleus: close, electrons } = camera.advance(elapsed);
    const whole = Math.max(0, 1 - close - electrons);
    // Interpolate magnification logarithmically so each part of the trip
    // covers the same relative change of scale for both layers.
    const magnification = (zoom / inset) ** close;
    const cloudZoom = magnification * atomZoom ** (1 - electrons);
    if (!electrons) section = undefined;
    const separate = field !== all || !!section;

    if (close === 0 && (electrons === 0 || (electrons === 1 && !section))) {
      paintCloud(pose, electrons ? field : all, cloudZoom);
    } else {
      ctx.clearRect(-size / 2, -size / 2, size, size);
      const alpha = separate ? whole : 1 - close;
      if (alpha > 0) {
        buffer ??= layer();
        paintCloud(pose, all, cloudZoom, buffer);
        blend(buffer.canvas, alpha);
      }
      if (separate && electrons > 0) {
        if (section) blend(section, electrons);
        else {
          buffer ??= layer();
          paintCloud(pose, field, cloudZoom, buffer);
          blend(buffer.canvas, electrons);
        }
      }
    }
    if (electrons < 1) {
      const protons = species === 'neutrons' ? whole : 1 - electrons;
      const neutrons = species === 'protons' ? whole : 1 - electrons;
      paintNucleus(pose, inset * magnification, protons, neutrons);
    }
  }
  return { draw, focus, follow, measure, states, camera };
}
