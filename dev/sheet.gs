/**
 * Keeps the class list of the public page in a Google Sheet, one person per row.
 * To remove somebody, delete their row.
 *
 * Setup, once:
 * 1. Make an empty Google Sheet and open Extensions > Apps Script.
 * 2. Replace the code there with this file and save.
 * 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 4. Copy the web app URL (it ends in /exec) into src/config/class-list.json.
 */
const NAME_LIMIT = 16;
const CLASS_LIMIT = 60;

/** The page asks for the list. */
function doGet() {
  return reply({ team: readTeam() });
}

/** Somebody joins. They need the code of the minute. */
function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const sent = JSON.parse(event.postData.contents);
    if (!isCodeNow(sent.code, sent.offset)) return reply({ problem: 'That is not the password.' });

    const name = String(sent.name || '').trim();
    if (!name || name.length > NAME_LIMIT) return reply({ problem: `A name has 1 to ${NAME_LIMIT} letters.` });
    const person = { name };
    for (const part of ['look', 'skin', 'hair', 'shirt']) {
      if (sent[part] === undefined) continue;
      if (!/^[a-z ]{1,20}$/.test(sent[part])) return reply({ problem: `That ${part} does not exist.` });
      person[part] = sent[part];
    }
    if (!person.look) return reply({ problem: 'Pick a character first.' });

    // One at a time, so two people cannot take the same name.
    lock.waitLock(10000);
    const team = readTeam();
    if (team.some((p) => p.name.toLowerCase() === name.toLowerCase())) return reply({ problem: `${name} already has a desk.` });
    if (team.length >= CLASS_LIMIT) return reply({ problem: 'The class is full.' });
    // JSON always starts with "{", so a name can never turn into a formula.
    sheet().appendRow([JSON.stringify(person)]);
    SpreadsheetApp.flush();
    return reply({ saved: true });
  } catch (error) {
    console.error(error);
    return reply({ problem: 'That could not be saved. Try again.' });
  } finally {
    lock.releaseLock();
  }
}

/** The code is the time on the visitor's own clock, so it works in every time zone. A slow typer gets two extra minutes. */
function isCodeNow(code, offset) {
  if (typeof code !== 'string' || typeof offset !== 'number') return false;
  const typed = code.replace(/[\s:.]/g, '');
  return [0, 1, 2].some((late) => {
    const at = new Date(Date.now() - (offset + late) * 60000);
    return typed === at.toISOString().slice(11, 16).replace(':', '');
  });
}

function sheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
}

function readTeam() {
  return sheet().getDataRange().getValues().flatMap(([cell]) => {
    try {
      const person = JSON.parse(cell);
      return person && typeof person.name === 'string' ? [person] : [];
    } catch {
      return []; // An empty row, or a note somebody typed.
    }
  });
}

function reply(answer) {
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}
