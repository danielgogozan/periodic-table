import list from '../config/class-list.json';
import team from '../config/team.json';
import type { Pupil } from './team';

/** The public page keeps its class in a Google Sheet. A script there checks the password. */
const LAST_SEEN = 'class-list';

/** Everybody in the class. Without a connection, the class as this browser last saw it. */
export async function loadClass(): Promise<Pupil[]> {
  if (!list.url) return team;
  try {
    const response = await fetch(list.url, { cache: 'no-store', signal: AbortSignal.timeout(12_000) });
    const answer = (await response.json()) as { team: Pupil[] };
    if (!Array.isArray(answer.team)) throw new Error('The class list has no team.');
    try {
      localStorage.setItem(LAST_SEEN, JSON.stringify(answer.team));
    } catch { /* Private windows may not store anything. */ }
    return answer.team;
  } catch (error) {
    console.warn('The class list does not answer.', error);
    try {
      return (JSON.parse(localStorage.getItem(LAST_SEEN) ?? 'null') as Pupil[] | null) ?? team;
    } catch {
      return team;
    }
  }
}

/** Adds one person. Returns what went wrong, or null when it worked. */
export async function joinClass(person: Pupil, code: string): Promise<string | null> {
  if (!list.url) return 'Joining is not set up yet.';
  try {
    // Sent as plain text, because Apps Script cannot answer the extra question browsers ask before sending JSON.
    const response = await fetch(list.url, {
      method: 'POST',
      body: JSON.stringify({ ...person, code, offset: new Date().getTimezoneOffset() }),
      signal: AbortSignal.timeout(25_000),
    });
    const answer = (await response.json()) as { saved?: boolean; problem?: string };
    return answer.saved ? null : answer.problem ?? 'That could not be saved. Try again.';
  } catch {
    return 'The class list does not answer. Try again in a minute.';
  }
}
