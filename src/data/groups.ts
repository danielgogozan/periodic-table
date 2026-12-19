import { type Element, ELEMENTS, type Family } from './elements';

export interface Group {
  /** Plain name, instead of the official one. */
  name: string;
  line: string;
  families: Family[];
}

/** The shelves in display and teaching order. */
export const GROUPS: Group[] = [
  { name: 'Stuff of life', line: 'You, your lunch and the air are mostly made of these.', families: ['nonmetal'] },
  { name: 'The loners', line: 'Gases that almost never react with anything.', families: ['noble'] },
  { name: 'Fizzy metals', line: 'Drop one in water and most will fizz, or explode.', families: ['alkali', 'alkaline'] },
  { name: 'Half metals', line: 'Partly metal, partly not. Computer chips need them.', families: ['metalloid'] },
  { name: 'Germ killers', line: 'Chlorine cleans pools, iodine cleans cuts.', families: ['halogen'] },
  { name: 'Soft metals', line: 'Easy to bend or melt: foil, cans and solder.', families: ['metal'] },
  { name: 'Classic metals', line: 'What you picture when you hear "metal": iron, copper, silver, gold.', families: ['transition'] },
  { name: 'Gadget metals', line: 'They hide in magnets, screens, lasers and headphones.', families: ['lanthanide'] },
  { name: 'Nuclear metals', line: 'All of them are radioactive. Uranium runs power plants.', families: ['actinide'] },
];

export const membersOf = (g: Group): Element[] => ELEMENTS.filter((e) => g.families.includes(e.family));

/** Finish each family in atomic-number order before moving to the next one. */
export const SHELF_ORDER: readonly number[] = GROUPS.flatMap(({ families }) =>
  families.flatMap((family) => ELEMENTS.filter((e) => e.family === family).map((e) => e.number)),
);
