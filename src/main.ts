import '@fontsource/londrina-solid/latin-400.css';
import '@fontsource/londrina-solid/latin-900.css';
import './styles.css';
import config from './config/schedule.json';
import { loadClass } from './data/class-list';
import { DEMO_CLASS } from './data/demo';
import { PICKER_LOOKS, type Pupil, problemWith } from './data/team';
import { localIso, planWeeks, statusOn, toDay, toIso } from './lib/schedule';
import { admin, askToRemove } from './ui/admin';
import { atomOfTheWeek } from './ui/weekly-atom';
import { classSection } from './ui/class';
import { details } from './ui/details';
import { lab } from './ui/lab';
import { FOCUS, poster } from './ui/poster';
import { shelves } from './ui/shelves';

const params = new URLSearchParams(location.search);

/** ?date=2027-06-07 shows the page on another day. */
function previewDate(): string | null {
  const wanted = params.get('date');
  if (!wanted) return null;
  try {
    toDay(wanted);
    return wanted;
  } catch (error) {
    console.warn(error);
    return null;
  }
}

const route = location.pathname.replace(/\/(index\.html)?$/, '');
const isAdmin = route === `${import.meta.env.BASE_URL}admin`;
const isDemo = route === `${import.meta.env.BASE_URL}demo`;
// The Monday after the final lesson stays correct when the schedule changes.
const preview = isDemo ? toIso(planWeeks(config).at(-1)!.monday + 7) : previewDate();
const today = preview ?? localIso(new Date());
const status = statusOn(today, config);
document.body.classList.toggle('admin', isAdmin);
const localTeams = import.meta.env.DEV
  ? import.meta.glob<Pupil[]>('./config/team.local.json', { eager: true, import: 'default' })
  : {};
const board = document.querySelector<HTMLElement>('#app')!;
board.innerHTML = poster(status);
document.querySelector('#shelves')!.innerHTML = shelves(status);
const classroom = document.querySelector<HTMLElement>('#class')!;
const lectureAtom = status.current[0] ?? status.next[0];
const canRemove = isAdmin && import.meta.env.DEV;

function showClass(roster: Pupil[]): void {
  const people = roster.filter((p) => {
    const problem = problemWith(p);
    if (problem) console.warn(`Class list: ${problem}`);
    return !problem;
  });
  classSection(classroom, people, status.current, lectureAtom, {
    allowJoin: !isDemo,
    onTap: canRemove ? (person, desk) => askToRemove(classroom, person, desk) : undefined,
  });
  if (isAdmin) void admin(classroom);
}

if (isDemo) showClass(DEMO_CLASS);
// ?class=demo fills the room, to see what a full class looks like.
else if (!isAdmin && params.get('class') === 'demo') showClass(PICKER_LOOKS.map((look) => ({ name: look[0]!.toUpperCase() + look.slice(1), look })));
else if (import.meta.env.DEV) showClass(localTeams['./config/team.local.json'] ?? []);
else {
  classroom.innerHTML = '<p class="waiting" role="status">The class is walking in…</p>';
  void loadClass().then(showClass);
}
if (!isAdmin) lab(document.querySelector<HTMLElement>('#lab')!, status, config);
details();

// On a phone the table is wider than the screen, so open it on this week's text.
board.scrollLeft = FOCUS * board.querySelector('svg')!.getBoundingClientRect().width - board.clientWidth / 2;
if (!isAdmin) atomOfTheWeek(document.querySelector<HTMLElement>('#weekly-atom')!, status, board);

// A page left open over the weekend moves on by itself.
if (!preview) {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && localIso(new Date()) !== today) location.reload();
  });
}
