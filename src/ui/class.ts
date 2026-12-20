import { portrait } from '../art/classics';
import { joinClass } from '../data/class-list';
import { element } from '../data/elements';
import { questionAbout } from '../data/questions';
import { HAIRS, hasHair, hasSkin, LOOK_GROUPS, NAME_LIMIT, PICKER_LOOKS, type PickerLook, type Pupil, problemWith, SHIRTS, SKINS } from '../data/team';
import { animateClass, classThought } from './class-life';
import { room, seat, updateClock } from './room';
import './room.css';

/** On your own computer the dev server writes the list to a file. Returns what went wrong, or null when it worked. */
async function saveLocally(person: Pupil, code: string): Promise<string | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}__team`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...person, code }) });
    return response.ok ? null : await response.text();
  } catch {
    return 'The server does not answer. Is it still running?';
  }
}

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

/**
 * The classroom has a desk for each person and a free one to join. Tapping a classmate shows a thought.
 * The blackboard asks one question about each of the given elements.
 */
export function classSection(root: HTMLElement, people: Pupil[], topics: number[], allowJoin: boolean): void {
  const joinDialog = allowJoin ? `<dialog aria-labelledby="join-title">${form()}</dialog>` : '';
  root.innerHTML = `<div class="room"><div class="scene"></div></div>${joinDialog}`;

  const view = root.querySelector<HTMLElement>('.room')!;
  const scene = root.querySelector<HTMLElement>('.scene')!;
  const hasClass = people.length > 0;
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
      nextThoughtTimer = window.setTimeout(showAutomaticThought, 5000);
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

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let topic = 0;
  let told = false;

  function showQuestion(): void {
    const at = scene.querySelector('.question');
    if (!at) return;
    const { ask, answer } = questionAbout(element(topics[topic]!));
    const more = topic + 1 < topics.length;
    at.innerHTML =
      `<p>${ask}</p>` +
      (told ? `<div><p class="answer" tabindex="-1">${answer}</p>${more ? '<button type="button">Next question</button>' : ''}</div>` : '<div><button type="button">Show the answer</button></div>');
  }

  let drawn: { small: boolean; width: number; height: number } | null = null;

  /** Draws the room once per layout, then only scales it. */
  function fit(): void {
    dismissThought();
    const available = view.clientWidth;
    const small = available < 700;
    if (drawn?.small !== small) {
      const { html, width, height } = room(people, 'Lecture hall', topics.length, small, allowJoin);
      drawn = { small, width, height };
      scene.innerHTML = html;
      updateClock(scene);
      showQuestion();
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

  if (hasClass) animateClass(view, reducedMotion);
  let clockTimer: number | undefined;
  function tick(): void {
    clearTimeout(clockTimer);
    if (document.hidden) return;
    updateClock(scene);
    clockTimer = window.setTimeout(tick, 60000 - Date.now() % 60000);
  }
  document.addEventListener('visibilitychange', tick);
  tick();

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

  if (hasClass) {
    // The Romanian letters are in a file of their own. Load it before a bubble is measured.
    void document.fonts.load("16px 'Bricolage Grotesque Variable'", 'ăâîșț');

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
    if ((event.target as Element).closest('.question button')) {
      if (told) topic++;
      told = !told;
      showQuestion();
      // The button is gone, so the keyboard continues from here.
      scene.querySelector<HTMLElement>('.answer, .question button')!.focus({ preventScroll: true });
      return;
    }
    const at = (event.target as Element).closest('.hit, .front')?.closest<HTMLElement>('.seat');
    if (!at) return;
    if (at.classList.contains('free')) {
      dismissThought();
      join();
    }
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
    submit.textContent = 'Join the class';
    note.textContent = import.meta.env.DEV ? 'Saves to the local roster on this machine. No password needed here.' : 'Everybody who opens the page will see you.';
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
    submit.disabled = true;
    note.textContent = 'Saving…';
    const refused = import.meta.env.DEV ? await saveLocally(person, code.value) : await joinClass(person, code.value);
    submit.disabled = false;
    if (refused) {
      note.textContent = refused;
      code.select();
      return;
    }
    dialog.close();
    // The dev server reloads the page by itself.
    if (!import.meta.env.DEV) location.reload();
  });
}
