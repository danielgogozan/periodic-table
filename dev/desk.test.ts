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

const open = (password: string) => {
  const answer = desk(file, password, () => new Date(2026, 11, 19, 0, 16));
  return (method: string, path: string, sent: unknown = {}, cookie = '') => answer({ method, path, type: 'application/json', cookie, body: JSON.stringify(sent) });
};
const names = async () => (JSON.parse(await readFile(file, 'utf8')) as { name: string }[]).map((p) => p.name);

it('removes nobody without the password', async () => {
  const ask = open('open sesame');
  expect((await ask('DELETE', 'team', { name: 'Dan' })).status).toBe(401);
  expect((await ask('DELETE', 'team', { name: 'Dan' }, 'admin=made-up')).status).toBe(401);
  const wrong = await ask('POST', 'admin', { password: 'Open Sesame' });
  expect(wrong).toEqual({ status: 401, words: 'That is not the password.' });
  expect(await names()).toEqual(['Ana', 'Dan']);
});

it('removes one person with the password, until you leave', async () => {
  const ask = open('open sesame');
  const { status, cookie } = await ask('POST', 'admin', { password: 'open sesame' });
  expect(status).toBe(200);
  const mine = cookie!.split(';')[0]!;
  expect((await ask('GET', 'admin', {}, mine)).status).toBe(200);
  expect((await ask('DELETE', 'team', { name: 'Dan' }, mine)).status).toBe(200);
  expect((await ask('DELETE', 'team', { name: 'Dan' }, mine)).status).toBe(404);
  expect(await names()).toEqual(['Ana']);
  await ask('DELETE', 'admin', {}, mine);
  expect((await ask('DELETE', 'team', { name: 'Ana' }, mine)).status).toBe(401);
  expect(await names()).toEqual(['Ana']);
});

it('stays locked when no password is set', async () => {
  const ask = open('');
  expect((await ask('POST', 'admin', { password: '' })).status).toBe(403);
  expect((await ask('POST', 'admin', {})).status).toBe(403);
});

it('lets people join with the code of the minute, also two at the same moment', async () => {
  const ask = open('open sesame');
  const ioana = { name: 'Ioana', look: 'long hair', skin: 'tan', hair: 'auburn', shirt: 'teal' };
  const results = await Promise.all([ask('POST', 'team', { name: 'Ștefan', look: 'cat', code: '0016' }), ask('POST', 'team', { ...ioana, code: '0016' })]);
  expect(results.map((r) => r.status)).toEqual([200, 200]);
  expect((await ask('POST', 'team', { name: 'ana', look: 'cat', code: '0016' })).status).toBe(409);
  expect(await names()).toEqual(['Ana', 'Dan', 'Ștefan', 'Ioana']);
  expect(JSON.parse(await readFile(file, 'utf8'))).toContainEqual(ioana);
  expect(await readFile(file, 'utf8')).not.toContain('code');
});

it('adds nobody without the code, unless the admin does it', async () => {
  const ask = open('open sesame');
  const mihai = { name: 'Mihai', look: 'watch', color: 'purple' };
  expect((await ask('POST', 'team', mihai)).status).toBe(401);
  expect((await ask('POST', 'team', { ...mihai, code: '0018' })).status).toBe(401);
  expect(await names()).toEqual(['Ana', 'Dan']);
  const { cookie } = await ask('POST', 'admin', { password: 'open sesame' });
  expect((await ask('POST', 'team', mihai, cookie!.split(';')[0]!)).status).toBe(200);
  expect(await names()).toEqual(['Ana', 'Dan', 'Mihai']);
  expect(JSON.parse(await readFile(file, 'utf8'))).toContainEqual(mihai);
});
