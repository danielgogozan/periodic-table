import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { problemWith, type Pupil } from '../src/data/team.ts';
import { isCodeNow } from '../src/lib/code.ts';

export interface Question {
  method: string;
  path: string;
  type?: string;
  cookie?: string;
  body: string;
}

export interface Answer {
  status: number;
  words: string;
  cookie?: string;
}

const say = (status: number, words: string): Answer => ({ status, words });

/** Looks after the team list. Joining needs the code of the minute, removing somebody needs the admin password. */
export function desk(file: string, password: string, now = () => new Date()) {
  const sessions = new Set<string>();
  let queue: Promise<unknown> = Promise.resolve();

  /** Changes the list, one change at a time. The change returns the new list, or why it cannot be done. */
  function change(how: (team: Pupil[]) => Pupil[] | Answer): Promise<Answer> {
    const turn = queue.then(async () => {
      const result = how(JSON.parse(await readFile(file, 'utf8')) as Pupil[]);
      if (!Array.isArray(result)) return result;
      await writeFile(file, result.length ? `[\n${result.map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n` : '[]\n');
      return say(200, 'Saved');
    });
    queue = turn.catch(() => undefined);
    return turn;
  }

  return async function answer({ method, path, type, cookie = '', body }: Question): Promise<Answer> {
    const token = /(?:^|;\s*)admin=([\w-]+)/.exec(cookie)?.[1] ?? '';
    const signedIn = sessions.has(token);
    if (path === 'admin' && method === 'GET') return signedIn ? say(200, 'Signed in') : say(401, 'Locked');
    // Other websites cannot send this content type here without asking first.
    if (type !== 'application/json') return say(415, 'Send JSON.');
    try {
      const sent = JSON.parse(body) as Record<string, unknown>;
      switch (`${method} ${path}`) {
        case 'POST admin': {
          if (!password) return say(403, 'There is no password yet. Set ADMIN_PASSWORD in .env.local.');
          if (sent.password !== password) return say(401, 'That is not the password.');
          const fresh = randomUUID();
          sessions.add(fresh);
          return { ...say(200, 'Signed in'), cookie: `admin=${fresh}; HttpOnly; SameSite=Strict; Path=/` };
        }
        case 'DELETE admin':
          sessions.delete(token);
          return say(200, 'Signed out');
        case 'POST team': {
          if (!signedIn && !isCodeNow(String(sent.code ?? ''), now())) return say(401, 'That is not the password.');
          const { name, look, color, skin, hair, shirt } = sent as unknown as Pupil;
          const person: Pupil = { name, look, color, skin, hair, shirt };
          const problem = problemWith(person);
          if (problem) return say(400, problem);
          return await change((team) => (team.some((p) => p.name.toLowerCase() === name.toLowerCase()) ? say(409, `${name} already has a desk.`) : [...team, person]));
        }
        case 'DELETE team': {
          if (!signedIn) return say(401, 'Type the password first.');
          return await change((team) => {
            const at = team.findIndex((p) => p.name === sent.name);
            return at < 0 ? say(404, 'That person has already left.') : team.toSpliced(at, 1);
          });
        }
        default:
          return say(405, 'Not possible.');
      }
    } catch {
      return say(400, 'That could not be saved. Is team.json valid?');
    }
  };
}
