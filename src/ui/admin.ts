import type { Pupil } from '../data/team';
import { TEAM_FILE } from './class';
import { seat } from './room';

const HOME = import.meta.env.BASE_URL;

const ask = (method: string, path: string, body?: object) =>
  fetch(`${HOME}__${path}`, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });

/** A small dialog with one question. "act" returns what went wrong, or nothing when it worked. */
function question(root: HTMLElement, title: string, inner: string, no: string, yes: string, act: (form: FormData) => Promise<string | void>): HTMLDialogElement {
  const dialog = document.createElement('dialog');
  dialog.className = 'ask';
  dialog.setAttribute('aria-labelledby', 'ask-title');
  dialog.innerHTML = `<form method="dialog"><h2 id="ask-title"></h2>${inner}<p data-note role="alert"></p><footer><button type="button" data-no>${no}</button><button type="submit" class="main">${yes}</button></footer></form>`;
  dialog.querySelector('h2')!.textContent = title;
  const form = dialog.querySelector('form')!;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const problem = await act(new FormData(form)).catch(() => 'The server does not answer. Is it still running?');
    if (!problem) return dialog.close('done');
    dialog.querySelector('[data-note]')!.textContent = problem;
    dialog.querySelector('input')?.select();
  });
  dialog.querySelector('[data-no]')!.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => dialog.remove());
  root.append(dialog);
  dialog.showModal();
  return dialog;
}

function bar(root: HTMLElement, words: string, button: string, leave: () => unknown): void {
  const el = document.createElement('div');
  el.className = 'bar';
  el.innerHTML = `<p><b>Admin mode.</b> ${words}</p><button type="button">${button}</button>`;
  el.querySelector('button')!.addEventListener('click', leave);
  root.prepend(el);
}

const goHome = () => location.assign(HOME);

/** /admin: only the classroom, where a tap on somebody removes them. */
export async function admin(root: HTMLElement): Promise<void> {
  if (!import.meta.env.DEV) {
    return bar(root, `This copy of the page cannot change the class. <a href="${TEAM_FILE}">Edit the team list on GitHub</a> instead.`, 'Back', goHome);
  }

  const unlock = () => {
    root.classList.add('unlocked');
    bar(root, 'Tap a person to remove them, or the free desk to add someone.', 'Leave', () => ask('DELETE', 'admin', {}).finally(goHome));
  };
  if ((await ask('GET', 'admin')).ok) return unlock();

  const input = '<label class="name">Password<input name="password" type="password" autocomplete="current-password" required></label>';
  const dialog = question(root, 'Who goes there?', input, 'Back', 'Come in', async (form) => {
    const reply = await ask('POST', 'admin', { password: form.get('password') });
    if (!reply.ok) return reply.text();
  });
  dialog.addEventListener('close', () => (dialog.returnValue === 'done' ? unlock() : goHome()));
}

export function askToRemove(root: HTMLElement, person: Pupil, desk: number): void {
  const preview = `<div class="mini"><div class="space">${seat(person, desk, 'div')}</div></div>`;
  question(root, `Remove ${person.name}?`, preview, 'Keep', 'Remove', async () => {
    const reply = await ask('DELETE', 'team', { name: person.name });
    if (!reply.ok) return reply.text(); // When it worked, the page reloads by itself.
  });
}
