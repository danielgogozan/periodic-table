import { planWeeks, toIso, type ScheduleConfig } from '../lib/schedule';
import { element } from './elements';

export type Site = [number, number, number, number]; // atomic number, x, y, z
export type Bond = [number, number, 2?]; // site indices, optional double bond
export interface Discovery {
  name: string;
  formula: string;
  caption: string;
  crystal?: boolean;
  sites: Site[];
  bonds: Bond[];
}

const H = 1, C = 6, N = 7, O = 8, Na = 11, Si = 14, Cl = 17, U = 92;

// Two fused rings, two carbonyls and three tetrahedral methyl groups.
// Connectivity from https://pubchem.ncbi.nlm.nih.gov/compound/2519
function caffeine(): Discovery {
  const sites: Site[] = [
    [N, -1.73, 0, 0], [C, -.866, 1.5, 0], [N, .866, 1.5, 0],
    [C, 1.73, 0, 0], [C, .866, -1.5, 0], [C, -.866, -1.5, 0],
    [N, 2.03, -2.79, 0], [C, 3.61, -2.08, 0], [N, 3.42, -.36, 0],
    [O, -1.63, 2.83, 0], [O, -1.63, -2.83, 0], [H, 4.77, -2.75, 0],
  ];
  const bonds: Bond[] = [
    [0,1], [1,2], [2,3], [3,4,2], [4,5], [5,0],
    [4,6], [6,7], [7,8,2], [8,3], [1,9,2], [5,10,2], [7,11],
  ];
  for (const [index, angle] of [[0, 180], [2, 60], [6, -102]] as const) {
    const [, x, y] = sites[index]!;
    const dx = Math.cos(angle * Math.PI / 180), dy = Math.sin(angle * Math.PI / 180);
    const cx = x + 1.78 * dx, cy = y + 1.78 * dy;
    const carbon = sites.length;
    bonds.push([index, carbon]);
    sites.push([C, cx, cy, 0]);
    for (let i = 0; i < 3; i++) {
      const t = i * 2 * Math.PI / 3;
      const side = 1.22 * Math.cos(t);
      bonds.push([carbon, sites.length]);
      sites.push([H, cx + .43 * dx - side * dy, cy + .43 * dy + side * dx, 1.22 * Math.sin(t)]);
    }
  }
  return { name: 'Caffeine', formula: 'C8H10N4O2', caption: 'Four weeks of chemistry for a five-minute coffee break.', sites, bonds };
}

// Table salt forms an ionic lattice. Show a small cube of alternating ions.
function salt(): Discovery {
  const sites: Site[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) {
    sites.push([(x + y + z) % 2 ? Na : Cl, x - 1, y - 1, z - 1]);
  }
  return {
    name: 'Table salt', crystal: true, formula: 'NaCl', sites, bonds: [],
    caption: 'A whole lattice of sodium and chloride ions. Just a pinch for the fries.',
  };
}

// A fragment of the quartz network. Each silicon has four oxygen neighbours,
// one shared between these two tetrahedra and the rest continuing into the crystal.
function quartz(): Discovery {
  const sites: Site[] = [[O, 0, .5, 0]];
  const bonds: Bond[] = [];
  for (const side of [-1, 1]) {
    const center = sites.length;
    const x = side * 1.52;
    sites.push([Si, x, 0, 0]);
    bonds.push([0, center]);
    for (let i = 0; i < 3; i++) {
      const t = i * Math.PI * 2 / 3 + side * .45;
      const r = Math.sqrt(8) / 3;
      bonds.push([center, sites.length]);
      sites.push([O, x * 4/3 + .5 * r * Math.cos(t), -1/6 + x * r * Math.cos(t), 1.51 * Math.sin(t)]);
    }
  }
  return {
    name: 'Quartz', formula: 'SiO2', crystal: true, sites, bonds,
    caption: 'A tiny slice of this crystal vibrates at a steady rate. That’s how a quartz watch keeps time.',
  };
}

// A fluorite unit cell with uranium at corners and face centres.
function uraniumDioxide(): Discovery {
  const sites: Site[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    sites.push([U, 2*x, 2*y, 2*z], [O, x, y, z]);
  }
  for (const side of [-2, 2]) sites.push([U, side, 0, 0], [U, 0, side, 0], [U, 0, 0, side]);
  return {
    name: 'Uranium dioxide', formula: 'UO2', crystal: true, sites, bonds: [],
    caption: 'Tiny ceramic pellets of this crystal fuel nuclear reactors.',
  };
}

export const DISCOVERIES: Discovery[] = [
  {
    name: 'Methane', formula: 'CH4', caption: 'The main ingredient in natural gas. It might have cooked your breakfast.',
    sites: [[C, 0, 0, 0], [H, 1, 1, 1], [H, 1, -1, -1], [H, -1, 1, -1], [H, -1, -1, 1]],
    bonds: [[0,1], [0,2], [0,3], [0,4]],
  },
  {
    name: 'Ammonia', formula: 'NH3', caption: 'Three hydrogens and a nitrogen. One very sharp smell.',
    sites: [[N, 0, -.38, 0], [H, 0, .34, 1.38], [H, 1.2, .34, -.69], [H, -1.2, .34, -.69]],
    bonds: [[0,1], [0,2], [0,3]],
  },
  {
    name: 'Water', formula: 'H2O', caption: 'That hydration reminder has been trying to reach you.',
    sites: [[O, 0, -.44, 0], [H, -1.18, .47, 0], [H, 1.18, .47, 0]], bonds: [[0,1], [0,2]],
  },
  {
    name: 'Carbon dioxide', formula: 'CO2', caption: 'You made some on the way up Cetatuie. Quite a bit, actually.',
    sites: [[O, -1.65, 0, 0], [C, 0, 0, 0], [O, 1.65, 0, 0]], bonds: [[0,1,2], [1,2,2]],
  },
  caffeine(),
  quartz(),
  salt(),
  uraniumDioxide(),
];

export function discoveries(studied: number[], config: ScheduleConfig) {
  // A shelf fills on the Monday after the lesson, even if the next week is a break.
  const finishes = new Map<number, number>();
  for (const week of planWeeks(config)) {
    for (const n of week.elements) finishes.set(n, week.monday + 7);
  }
  return DISCOVERIES.map(model => {
    const numbers = [...new Set(model.sites.map(([n]) => n))];
    const position = (n: number) => model.formula.indexOf(element(n).symbol);
    const ingredients = numbers.sort((a, b) => position(a) - position(b)).map(n => ({
      ...element(n), collected: studied.includes(n),
    }));
    const date = toIso(Math.max(...numbers.map(n => finishes.get(n)!)));
    return { model, ingredients, date, unlocked: ingredients.every(e => e.collected) };
  }).sort((a, b) => a.date.localeCompare(b.date));
}
