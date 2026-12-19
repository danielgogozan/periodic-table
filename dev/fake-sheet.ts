import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

/** Runs sheet.gs outside Google, with a list of rows as the sheet. */
export function fakeSheet(rows: string[][], now = () => Date.now()) {
  class Clock extends Date {
    static override now = now;
  }
  const page = { getDataRange: () => ({ getValues: () => (rows.length ? rows : [['']]) }), appendRow: (row: string[]) => rows.push(row) };
  const google = {
    Date: Clock,
    console: { error: () => undefined },
    LockService: { getScriptLock: () => ({ waitLock: () => undefined, releaseLock: () => undefined }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [page] }), flush: () => undefined },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (text: string) => ({ setMimeType: () => text }) },
  };
  const code = readFileSync(new URL('./sheet.gs', import.meta.url), 'utf8');
  const { doGet, doPost } = runInNewContext(`${code}\n({ doGet, doPost })`, google) as { doGet(): string; doPost(event: object): string };
  return { get: doGet, post: (contents: string) => doPost({ postData: { contents } }) };
}
