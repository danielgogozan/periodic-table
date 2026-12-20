import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { desk } from './desk.ts';

const ANA = { name: 'Ana', look: 'wizard' };
const DAN = { name: 'Dan', look: 'robot' };
let folder: string;
let file: string;

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'class-'));
  file = join(folder, 'team.json');
  await writeFile(file, JSON.stringify([ANA, DAN]));
});
afterEach(() => rm(folder, { recursive: true }));

const names = async () => (JSON.parse(await readFile(file, 'utf8')) as { name: string }[]).map((p) => p.name);

it('lets people join, also two at the same moment, and never stores the password', async () => {
  const ask = desk(file);
  const join = (sent: object) => ask({ method: 'POST', type: 'application/json', body: JSON.stringify({ code: 'anything', ...sent }) });
  const ioana = { name: 'Ioana', look: 'long hair', skin: 'tan', hair: 'auburn', shirt: 'teal' };
  const results = await Promise.all([join({ name: 'Ștefan', look: 'cat' }), join(ioana)]);
  expect(results.map((r) => r.status)).toEqual([200, 200]);
  expect((await join({ name: 'ana', look: 'cat' })).status).toBe(409);
  expect(await names()).toEqual(['Ana', 'Dan', 'Ștefan', 'Ioana']);
  expect(JSON.parse(await readFile(file, 'utf8'))).toContainEqual(ioana);
  expect(await readFile(file, 'utf8')).not.toMatch(/code|anything/);
});

it('adds nothing that is not a person', async () => {
  const ask = desk(file);
  const mihai = { name: 'Mihai', look: 'watch', color: 'purple' };
  const send = (sent: object, method = 'POST', type = 'application/json') => ask({ method, type, body: JSON.stringify(sent) });
  expect((await send({ ...mihai, look: 'nothing' })).status).toBe(400);
  expect((await send(mihai, 'POST', 'text/plain')).status).toBe(415);
  expect((await send({ name: 'Dan' }, 'DELETE')).status).toBe(405);
  expect(await names()).toEqual(['Ana', 'Dan']);
});
