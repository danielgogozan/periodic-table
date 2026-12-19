import { drawAtom } from '../art/atom';
import { portrait } from '../art/classics';
import { element } from '../data/elements';
import { HAIRS, hasHair, hasSkin, LOOK_GROUPS, NAME_LIMIT, PICKER_LOOKS, type PickerLook, type Pupil, problemWith, SHIRTS, SKINS } from '../data/team';
import { isCodeNow } from '../lib/code';
import { animateClass, classThought } from './class-life';
import { room, seat, updateClock } from './room';
import './room.css';

/** Where the team list lives online. Only people with access to the repository can change it. */
export const TEAM_FILE = 'https://github.com/danielgogozan/periodic-table/edit/main/src/config/team.json';

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!;

function swatches(name: string, label: string, colors: Record<string, string>): string {
  const options = Object.entries(colors).map(([key, color]) =>
    `<label title="${key}"><input type="radio" name="${name}" value="${key}" aria-label="${key}"><span style="background:${color}"></span></label>`
  ).join('');
  return `<fieldset data-part="${name}"><legend>${label}</legend><div class="swatches">${options}</div></fieldset>`;
}

function form(): string {
  const groups = Object.entries(LOOK_GROUPS)
    .map(
      ([group, looks]) =>
        `<h3>${group}</h3><div class="looks">${looks
          .map((look) => `<label title="${look}"><input type="radio" name="look" value="${look}" aria-label="${look}"><span data-look="${look}">${portrait({ name: '', look })}</span></label>`)
          .join('')}</div>`,
    )
    .join('');
  return (
    `<form method="dialog"><header><h2 id="join-title">Join the class</h2><button type="button" class="close" data-cancel aria-label="Close"><svg viewBox="0 0 12 12" width="13" height="13" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></header>` +
    `<div class="columns"><div class="preview"><div class="mini" data-preview></div><label class="name">Name or nickname<input name="name" maxlength="${NAME_LIMIT}" autocomplete="off" placeholder="Anyone with the link sees it"></label>` +
    swatches('skin', 'Skin', SKINS) + swatches('hair', 'Hair', HAIRS) + swatches('shirt', 'Shirt', SHIRTS) + '</div>' +
    `<fieldset class="pick"><legend>Pick a character</legend>${groups}</fieldset></div>` +
    `<footer><p data-note role="status"></p><label class="code">Password<input name="code" inputmode="numeric" maxlength="5" autocomplete="off"></label><button type="submit" class="main"></button></footer></form>`
  );
}

function lectureModel(atomNumber: number) {
  const atom = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  atom.setAttribute('aria-hidden', 'true');
  const draw = drawAtom(atom, element(atomNumber));
  draw(0);
  return { atom, draw };
}

function animateLectureAtom({ atom, draw }: ReturnType<typeof lectureModel>, reducedMotion: MediaQueryList): void {
  let visible = false;
  let frame: number | undefined;
  function spin(now: number): void {
    draw(now / 1000);
    frame = requestAnimationFrame(spin);
  }
  function updateMotion(): void {
    const running = visible && !document.hidden && !reducedMotion.matches;
    if (running && frame === undefined) frame = requestAnimationFrame(spin);
    if (!running && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    updateMotion();
  }).observe(atom);
  reducedMotion.addEventListener('change', updateMotion);
  document.addEventListener('visibilitychange', updateMotion);
}

/** The classroom has a desk for each person and a free one to join. Tapping a classmate shows a thought, unless onTap is given. */
export function classSection(root: HTMLElement, people: Pupil[], guests: number[], atomNumber: number | undefined, options: {
  allowJoin: boolean;
  onTap?: (person: Pupil, desk: number) => void;
}): void {
  const { allowJoin, onTap } = options;
  const joinDialog = allowJoin ? `<dialog aria-labelledby="join-title">${form()}</dialog>` : '';
  root.innerHTML = `<div class="room"><div class="scene"></div></div>${joinDialog}`;

  const view = root.querySelector<HTMLElement>('.room')!;
  const scene = root.querySelector<HTMLElement>('.scene')!;
  const publicClass = people.length > 0 && !document.body.classList.contains('admin');
  const nextThought = classThought();
  let roomVisible = false;
  let previousSpeaker: HTMLElement | undefined;
  let thought: {
    bubble: HTMLElement;
    speaker: HTMLElement;
    tapped: boolean;
    timeout: number;
  } | undefined;
  let nextThoughtTimer: number | undefined;

  function scheduleThought(): void {
    clearTimeout(nextThoughtTimer);
    if (roomVisible && !document.hidden && !thought) {
      nextThoughtTimer = window.setTimeout(showAutomaticThought, 3000);
    }
  }

  function dismissThought(): void {
    if (!thought) return;
    const { bubble, speaker, timeout } = thought;
    thought = undefined;
    clearTimeout(timeout);
    if (bubble.contains(document.activeElement)) {
      speaker.querySelector<HTMLButtonElement>('.hit')?.focus({ preventScroll: true });
    }
    bubble.remove();
    scheduleThought();
  }

  const model = atomNumber === undefined ? undefined : lectureModel(atomNumber);
  let drawn: { small: boolean; width: number; height: number } | null = null;

  /** Draws the room once per layout, then only scales it. */
  function fit(): void {
    dismissThought();
    const available = view.clientWidth;
    const small = available < 700;
    if (drawn?.small !== small) {
      const { html, width, height } = room(people, guests, 'Lecture hall', atomNumber, small, allowJoin);
      drawn = { small, width, height };
      scene.innerHTML = html;
      updateClock(scene);
      if (model) scene.querySelector('.lecture-atom')!.append(model.atom);
      scene.style.width = `${width}px`;
      scene.style.height = `${height}px`;
      view.classList.toggle('small', small);
    }
    const scale = available / drawn.width;
    scene.style.scale = String(scale);
    view.style.height = `${drawn.height * scale}px`;
  }
  fit();
  new ResizeObserver(fit).observe(view);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (publicClass) animateClass(view, reducedMotion);
  let clockTimer: number | undefined;
  function tick(): void {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    updateClock(scene);
    clockTimer = window.setTimeout(tick, 60000 - Date.now() % 60000);
  }
  document.addEventListener('visibilitychange', tick);
  tick();
  if (model) animateLectureAtom(model, reducedMotion);

  // A subtle shift in perspective on the back wall.
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const turn = (x: number, y: number) => {
      view.style.setProperty('--turn', `${x}deg`);
      view.style.setProperty('--tilt', `${y}deg`);
    };
    view.addEventListener('pointermove', (event) => {
      const box = view.getBoundingClientRect();
      turn(((event.clientX - box.left) / box.width - 0.5) * -4, ((event.clientY - box.top) / box.height - 0.5) * 2);
    });
    view.addEventListener('pointerleave', () => turn(0, 0));
  }

  function positionBubble(bubble: HTMLElement, at: HTMLElement): void {
    // Keep the text at reading size even for the back row, and inside the room at either edge.
    const bounds = view.getBoundingClientRect();
    const head = at.querySelector('.person')!.getBoundingClientRect();
    const center = head.left + head.width / 2 - bounds.left;
    const left = Math.max(10, Math.min(center - bubble.offsetWidth / 2, bounds.width - bubble.offsetWidth - 10));
    bubble.style.left = `${left}px`;
    if (head.top < bubble.offsetHeight + 20) {
      bubble.classList.add('below');
      bubble.style.top = `${head.bottom - bounds.top + 6}px`;
    } else {
      bubble.style.bottom = `${bounds.bottom - head.top + 4}px`;
    }
    bubble.style.setProperty('--tail', `${center - left}px`);
  }

  function showAutomaticThought(): void {
    if (!roomVisible || document.hidden || thought) return;
    const seats = [...scene.querySelectorAll<HTMLElement>('.seat:not(.free)')].filter(seat => {
      const { top, bottom } = seat.querySelector('.person')!.getBoundingClientRect();
      return top > 80 && bottom < innerHeight - 80 && seat.dataset.action !== 'nap';
    });
    if (!seats.length || document.querySelector('dialog[open], .card:not([hidden])')) {
      nextThoughtTimer = window.setTimeout(showAutomaticThought, 1200);
      return;
    }

    const speaker = pick(seats.length > 1 ? seats.filter(seat => seat !== previousSpeaker) : seats);
    showThought(speaker, false);
  }

  function showThought(speaker: HTMLElement, tapped: boolean): void {
    dismissThought();
    previousSpeaker = speaker;
    const bubble = document.createElement('span');
    bubble.className = 'thought';
    const text = document.createElement('span');
    text.lang = 'ro';
    text.textContent = nextThought();
    if (tapped) {
      text.setAttribute('role', 'status');
      bubble.classList.add('tapped');
      if (speaker.dataset.action === 'nap') delete speaker.dataset.action;
    }
    bubble.append(text);
    if (tapped) {
      const close = document.createElement('button');
      close.type = 'button';
      close.setAttribute('aria-label', 'Dismiss thought');
      close.textContent = '×';
      bubble.append(close);
      bubble.addEventListener('click', dismissThought);
    }
    view.append(bubble);
    positionBubble(bubble, speaker);
    thought = { bubble, speaker, tapped, timeout: window.setTimeout(dismissThought, 4800) };
    scheduleThought();
  }

  if (publicClass) {
    function updateThoughts(): void {
      dismissThought();
      scheduleThought();
    }

    new IntersectionObserver(([entry]) => {
      roomVisible = entry!.isIntersecting;
      updateThoughts();
    }).observe(view);
    document.addEventListener('visibilitychange', updateThoughts);
  }

  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (!target.closest('.seat') || !scene.contains(target)) {
      dismissThought();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      dismissThought();
    }
  });

  scene.addEventListener('click', (event) => {
    const at = (event.target as Element).closest('.hit, .front')?.closest<HTMLElement>('.seat');
    if (!at) return;
    const desk = Number(at.dataset.desk);
    if (at.classList.contains('free')) {
      dismissThought();
      join();
    }
    else if (onTap) onTap(people[desk]!, desk);
    else if (thought?.tapped && thought.speaker === at) dismissThought();
    else showThought(at, true);
  });
  if (!allowJoin) return;

  const dialog = root.querySelector('dialog')!;
  const fields = dialog.querySelector('form')!;
  const note = dialog.querySelector<HTMLElement>('[data-note]')!;
  const submit = dialog.querySelector<HTMLButtonElement>('.main')!;
  const code = dialog.querySelector<HTMLInputElement>('input[name="code"]')!;
  const value = (name: string) => String(new FormData(fields).get(name) ?? '');
  function entry(): Pupil {
    const look = value('look') as PickerLook;
    const person: Pupil = { name: value('name').trim(), look, shirt: value('shirt') };
    if (hasSkin(look)) person.skin = value('skin');
    if (hasHair(look)) person.hair = value('hair');
    return person;
  }

  function refresh(): void {
    const person = entry();
    dialog.querySelector('[data-preview]')!.innerHTML = `<div class="space">${seat({ ...person, name: person.name || 'Your name' }, people.length, 'div')}</div>`;
    for (const part of ['skin', 'hair'] as const) {
      dialog.querySelector<HTMLElement>(`[data-part="${part}"]`)!.hidden = !person[part];
    }
    const colors = { skin: value('skin'), hair: value('hair'), shirt: value('shirt') };
    dialog.querySelectorAll<HTMLElement>('[data-look]').forEach((el) => {
      el.innerHTML = portrait({ name: person.name, look: el.dataset.look!, ...colors });
    });
  }

  function join(): void {
    fields.reset();
    const choose = (name: string, options: readonly string[]) => {
      fields.querySelector<HTMLInputElement>(`input[name="${name}"][value="${pick(options)}"]`)!.checked = true;
    };
    choose('look', PICKER_LOOKS);
    choose('skin', Object.keys(SKINS));
    choose('hair', Object.keys(HAIRS));
    choose('shirt', Object.keys(SHIRTS));
    submit.textContent = import.meta.env.DEV ? 'Save to the class' : 'Copy my details';
    note.textContent = import.meta.env.DEV ? 'Saves to the local roster on this machine.' : 'Copy your details and send them to whoever runs this page.';
    code.parentElement!.hidden = root.classList.contains('unlocked'); // the admin has shown a password already
    refresh();
    dialog.showModal();
    dialog.scrollTop = 0;
    fields.querySelector<HTMLInputElement>('input[name="name"]')!.focus();
  }

  fields.addEventListener('input', refresh);
  dialog.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target === dialog || target.closest('[data-cancel]')) dialog.close();
  });

  fields.addEventListener('submit', async (event) => {
    event.preventDefault();
    const person = entry();
    const problem = person.name ? problemWith(person) : 'Type a name first.';
    if (problem) {
      note.textContent = problem;
      fields.querySelector<HTMLInputElement>('input[name="name"]')!.focus();
      return;
    }
    const wrongCode = (words: string) => {
      note.textContent = words;
      code.select();
    };
    if (import.meta.env.DEV) {
      // On your own computer the dev server writes the file, and the page reloads by itself.
      const response = await fetch(`${import.meta.env.BASE_URL}__team`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...person, code: code.value }) });
      if (response.ok) dialog.close();
      else if (response.status === 401) wrongCode(await response.text());
      else note.textContent = await response.text();
      return;
    }
    if (!isCodeNow(code.value)) return wrongCode('That is not the password.');
    const details = JSON.stringify(person);
    try {
      await navigator.clipboard.writeText(details);
      note.innerHTML = `Copied. Send it to whoever runs this page. Is that you? <a href="${TEAM_FILE}" target="_blank" rel="noopener noreferrer">Paste it into the team list</a>.`;
    } catch {
      note.textContent = `Copy this and send it to whoever runs the page: ${details}`;
    }
  });
}
