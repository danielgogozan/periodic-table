import '@fontsource-variable/bricolage-grotesque/standard.css';
import './styles.css';
import config from './config/schedule.json';
import { loadClass } from './data/class-list';
import { DEMO_CLASS } from './data/demo';
import { PICKER_LOOKS, type Pupil, problemWith } from './data/team';
import { localIso, planWeeks, statusOn, toDay, toIso } from './lib/schedule';
import { atomOfTheWeek } from './ui/weekly-atom';
import { classSection } from './ui/class';
import { details } from './ui/details';
import { info } from './ui/info';
import { FOCUS, poster } from './ui/poster';
import { showSamples } from './ui/samples';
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
const isDemo = route === `${import.meta.env.BASE_URL}demo`;
// The Monday after the final lesson stays correct when the schedule changes.
const preview = isDemo ? toIso(planWeeks(config).at(-1)!.monday + 7) : previewDate();
const today = preview ?? localIso(new Date());
const status = statusOn(today, config);
const localTeams = import.meta.env.DEV
  ? import.meta.glob<Pupil[]>('./config/team.local.json', { eager: true, import: 'default' })
  : {};
const board = document.querySelector<HTMLElement>('#app')!;
board.innerHTML = poster(status);
document.querySelector('#shelves')!.innerHTML = shelves(status);
showSamples(document);
const classroom = document.querySelector<HTMLElement>('#class')!;
// During a break, the blackboard already asks about the next element.
const topics = status.current.length ? status.current : status.next;

function showClass(roster: Pupil[]): void {
  const people = roster.filter((p) => {
    const problem = problemWith(p);
    if (problem) console.warn(`Class list: ${problem}`);
    return !problem;
  });
  classSection(classroom, people, topics, !isDemo);
}

if (isDemo) showClass(DEMO_CLASS);
// ?class=demo fills the room, to see what a full class looks like.
else if (params.get('class') === 'demo') showClass(PICKER_LOOKS.map((look) => ({ name: look[0]!.toUpperCase() + look.slice(1), look })));
else if (import.meta.env.DEV) showClass(localTeams['./config/team.local.json'] ?? []);
else {
  classroom.innerHTML = '<p class="waiting" role="status">The class is walking in…</p>';
  void loadClass().then(showClass);
}
details();
info();

// On a phone the table is wider than the screen, so open it on this week's text.
board.scrollLeft = FOCUS * board.querySelector('svg')!.getBoundingClientRect().width - board.clientWidth / 2;
atomOfTheWeek(document.querySelector<HTMLElement>('#weekly-atom')!, status, board);

// A page left open over the weekend moves on by itself.
if (!preview) {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && localIso(new Date()) !== today) location.reload();
  });
}
