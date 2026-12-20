import { describe, expect, it } from 'vitest';
import README from '../../README.md?raw';
import { configuration } from '../data/electron-shells';
import { FULL_STORY, SOURCES } from '../data/sources';
import { LOOK_GROUPS, LOOKS, PICKER_LOOKS } from '../data/team';
import { statusOn } from '../lib/schedule';
import { elementCard } from './card';
import { infoContent } from './info';
import { cloudOptions } from './particles';
import { poster } from './poster';
import { room, rowsFor, seat } from './room';
import { shelves } from './shelves';

const on = (date: string, perWeek = 1, breaks: string[] = []) => statusOn(date, { start: '2026-12-14', pace: [{ from: '2026-12-14', perWeek }], breaks });
const count = (html: string, part: string) => html.split(part).length - 1;

describe('the page', () => {
  it.each([
    ['before the start', on('2026-12-01'), 0, 0, 'STARTS SOON'],
    ['in the first week', on('2026-12-18'), 0, 1, '>Hydrogen</text>'],
    ['in April', on('2027-04-12'), 17, 1, 'Argon'],
    ['with two a week', on('2026-12-21', 2), 2, 2, 'Lithium & Beryllium'],
    ['with three a week', on('2026-12-21', 3), 3, 3, 'Beryllium & Boron & Carbon'],
    ['on a break', on('2026-12-21', 1, ['2026-12-21']), 1, 0, 'ON A BREAK'],
    ['when finished', on('2029-03-26'), 118, 0, 'All 118!'],
  ])('draws %s', (_, status, done, now, words) => {
    const puzzle = poster(status);
    const below = shelves(status);
    expect(puzzle + below).not.toMatch(/undefined|NaN/);
    expect(puzzle).toContain(words);
    expect(puzzle).not.toMatch(/Tap for details|THIS WEEK/);
    expect(count(puzzle, 'class="tile')).toBe(118 + 118); // each tile and its face
    expect(count(puzzle, 'class="tile current"')).toBe(now);
    expect(count(below, 'class="spot"')).toBe(done);
    expect(count(below, 'class="chip')).toBe(118 - done);
  });
});

describe('electron cloud options', () => {
  it('lists every occupied subshell with its electron count, outermost first', () => {
    const tin = cloudOptions(configuration(50));
    expect(count(tin, '<option')).toBe(configuration(50).length + 1);
    expect(tin).toMatch(/^<option value="">All electrons<\/option><option value="5p">5p subshell · 2 e⁻/);
    expect(tin).toContain('value="4d">4d subshell · 10 e⁻');
    expect(tin).toContain('value="1s">1s subshell · 2 e⁻');
    expect(cloudOptions(configuration(92))).toContain('value="5f">5f subshell · 3 e⁻');
  });
});

describe('the card', () => {
  it('opens the full atom for the element on each card', () => {
    for (let n = 1; n <= 118; n++) {
      expect(elementCard(n)).toContain(`data-explore="${n}" aria-haspopup="dialog"`);
    }
  });
  it('distinguishes the isotope from the standard atomic weight on the puzzle', () => {
    expect(poster(on('2027-10-06'))).toContain('>118.71</text>');
    expect(elementCard(50)).toContain('aria-label="Tin-120"');
    expect(elementCard(50)).not.toMatch(/enlarged|class="isotope"/i);
    expect(elementCard(50)).toContain('<b>70</b> neutrons');
  });
  it('stays short: what you know it from, its state and who found it', () => {
    const card = elementCard(3);
    for (const words of ['Lithium', 'Number 3', 'You know it from <b>your phone battery</b>.', 'solid', '1817', 'Read more']) expect(card).toContain(words);
    expect(card).not.toContain('Mass');
    expect(count(card, '<dt>')).toBe(2);
  });
  it.each([
    [1, '<b>0</b> neutrons<', '<b>1</b> electron<'],
    [2, '<b>2</b> neutrons<', '<b>2</b> electrons<'],
    [27, '<b>32</b> neutrons<', '<b>27</b> electrons<'],
    [92, '<b>146</b> neutrons<', '<b>92</b> electrons<'],
  ])('counts the particles of element %i', (n, ...counts) => {
    for (const words of counts) expect(elementCard(n)).toContain(words);
  });
  it('says something else for elements that nobody has at home', () => {
    expect(elementCard(99)).toContain('You know its name from <b>Albert Einstein</b>.');
  });
});

describe('the classroom', () => {
  it('offers up to eight distinct choices in each of the three avatar groups', () => {
    expect(Object.keys(LOOK_GROUPS)).toEqual(['Characters', 'Aliens', 'Animals']);
    for (const group of Object.values(LOOK_GROUPS)) {
      expect(group.length).toBeGreaterThan(0);
      expect(group.length).toBeLessThanOrEqual(8);
    }
    expect(new Set(PICKER_LOOKS).size).toBe(PICKER_LOOKS.length);
    expect(LOOK_GROUPS.Aliens).toContain('skeleton');
    expect(LOOK_GROUPS.Animals).toContain('bear');
  });

  it.each(LOOKS)('draws the look "%s"', (look) => {
    const html = seat({ name: '<Zoë & co>', look }, 0);
    expect(html).not.toMatch(/undefined|NaN/);
    expect(html).toContain('&lt;Zoë &amp; co&gt;');
  });
  it('sews the first letter of the name onto a college jacket', () => {
    expect(seat({ name: 'ștefan', look: 'dog' }, 0)).toContain('>Ș</text>');
    expect(seat({ name: '<42>', look: 'dog' }, 0)).toContain('></text>');
  });
  it('only asks a question while there is something left to learn', () => {
    expect(room([], 'The class', 1, false).html).toContain('class="question"');
    expect(room([], 'The class', 0, false).html).not.toContain('class="question"');
  });
  it('fills the front rows first', () => {
    expect(rowsFor(1, 6)).toEqual([1]);
    expect(rowsFor(7, 6)).toEqual([4, 3]);
    expect(rowsFor(23, 6)).toEqual([6, 6, 6, 5]);
  });
  it.each([0, 1, 5, 6, 12, 30])('seats %i people, each once, plus the free desk', (size) => {
    const people = Array.from({ length: size }, (_, i) => ({ name: `Person ${i}`, look: LOOKS[i % LOOKS.length]! }));
    for (const small of [true, false]) {
      const { html } = room(people, 'The class', 1, small);
      expect(html).not.toMatch(/undefined|NaN/);
      expect(count(html, 'class="seat')).toBe(size + 1);
      expect(count(html, 'class="seat free"')).toBe(1);
      for (const { name } of people) expect(count(html, `aria-label="${name}"`)).toBe(1);
    }
  });
});

describe('where the atoms come from', () => {
  it('lists the same sources on the page and in the README', () => {
    const links = Object.values(SOURCES).flatMap((part) => Object.values(part).flat()).map(({ url }) => url);
    expect(new Set(links).size).toBe(links.length);
    for (const url of links) {
      expect(infoContent()).toContain(`href="${url}"`);
      expect(README).toContain(`(${url})`);
    }
  });
  it('links to a heading that exists', () => {
    const headings = [...README.matchAll(/^#+ (.+)$/gm)].map(([, text]) => text!.toLowerCase().replace(/ /g, '-'));
    expect(headings).toContain(FULL_STORY.split('#')[1]);
  });
});
