import { readFile, writeFile } from 'node:fs/promises';
import { problemWith, type Pupil } from '../src/data/team.ts';
import { isCodeNow } from '../src/lib/code.ts';

export interface Question {
  method: string;
  type?: string;
  body: string;
}

export interface Answer {
  status: number;
  words: string;
}

const say = (status: number, words: string): Answer => ({ status, words });

/** Looks after the local team list. Joining needs the code of the minute. */
export function desk(file: string, now = () => new Date()) {
  let queue: Promise<unknown> = Promise.resolve();

  /** Adds one person at a time. */
  function add(person: Pupil): Promise<Answer> {
    const turn = queue.then(async () => {
      const team = JSON.parse(await readFile(file, 'utf8')) as Pupil[];
      if (team.some((p) => p.name.toLowerCase() === person.name.toLowerCase())) return say(409, `${person.name} already has a desk.`);
      await writeFile(file, `[\n${[...team, person].map((p) => `  ${JSON.stringify(p)}`).join(',\n')}\n]\n`);
      return say(200, 'Saved');
    });
    queue = turn.catch(() => undefined);
    return turn;
  }

  return async function answer({ method, type, body }: Question): Promise<Answer> {
    if (method !== 'POST') return say(405, 'Not possible.');
    // Other websites cannot send this content type here without asking first.
    if (type !== 'application/json') return say(415, 'Send JSON.');
    try {
      const { code, name, look, color, skin, hair, shirt } = JSON.parse(body) as Pupil & { code?: string };
      if (!isCodeNow(String(code ?? ''), now())) return say(401, 'That is not the password.');
      const person: Pupil = { name, look, color, skin, hair, shirt };
      const problem = problemWith(person);
      return problem ? say(400, problem) : await add(person);
    } catch {
      return say(400, 'That could not be saved. Is team.local.json valid?');
    }
  };
}
