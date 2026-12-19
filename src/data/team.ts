/** Everybody in the class is one entry in src/config/team.json. Only "name" and "look" are needed. */
export interface Pupil {
  name: string;
  look: string;
  skin?: string;
  hair?: string;
  shirt?: string;
  color?: string;
}

export const LOOK_GROUPS = {
  Characters: ['scientist', 'astronaut', 'detective', 'rockstar', 'wizard', 'viking'],
  Aliens: ['alien', 'robot', 'ghost', 'zombie', 'skeleton'],
  Animals: ['bear', 'cat', 'octopus', 'panda', 'koala', 'dog', 'raccoon', 'tiger'],
} as const;

export const PICKER_LOOKS = Object.values(LOOK_GROUPS).flat();
export type PickerLook = (typeof PICKER_LOOKS)[number];

// Keep previously saved classmates renderable even when their look leaves the picker.
const CLASSICS = [
  ...PICKER_LOOKS,
  'short hair', 'long hair', 'curls', 'bun', 'beard', 'shaved', 'headscarf', 'grey bob',
  'bunny', 'badger', 'otter',
] as const;
export type ClassicLook = (typeof CLASSICS)[number];
export const isClassicLook = (look: string): look is ClassicLook => (CLASSICS as readonly string[]).includes(look);

const EXTRA_GROUPS = {
  Animals: ['teal bear', 'orange cat', 'purple octopus', 'owl', 'frog', 'penguin', 'fox', 'crab'],
  Space: ['space alien', 'space robot', 'space ghost', 'planet', 'comet', 'ufo', 'star', 'cyclops'],
  Gadgets: ['watch', 'laptop', 'battery', 'camera', 'rocket', 'magnet', 'flask', 'mug'],
  Snacks: ['donut', 'toast', 'pizza', 'popsicle', 'avocado', 'cupcake', 'popcorn', 'berry'],
} as const;
export type ExtraLook = (typeof EXTRA_GROUPS)[keyof typeof EXTRA_GROUPS][number];
export type Look = ClassicLook | ExtraLook;
export const LOOKS: readonly Look[] = [...CLASSICS, ...Object.values(EXTRA_GROUPS).flat()];

export const COLORS = {
  red: '#ff5967', orange: '#f8931f', yellow: '#fdc51b', green: '#a6d026',
  teal: '#4cbb98', blue: '#78bcf4', purple: '#af8aff', pink: '#ff83c5',
};

export const SKINS: Record<string, string> = { light: '#ffdcc0', fair: '#f2c294', tan: '#d59b69', brown: '#a56b40', dark: '#6d4529' };
export const HAIRS: Record<string, string> = { black: '#26212e', brown: '#6b4128', auburn: '#a8431f', blond: '#e8bc55', grey: '#b4b1bd', pink: '#ee6bb0', blue: '#4a86e0' };
export const SHIRTS: Record<string, string> = { red: '#d93a4e', orange: '#f08a24', yellow: '#f2c230', green: '#5b9c34', teal: '#2f8f8a', blue: '#3b74c9', purple: '#7450bb', black: '#2d2a3a' };

export const NAME_LIMIT = 16;

export const hasSkin = (look: PickerLook) => (LOOK_GROUPS.Characters as readonly PickerLook[]).includes(look);
export const hasHair = (look: PickerLook) => hasSkin(look) && look !== 'astronaut' && look !== 'detective';

export const isLook = (look: string): look is Look => (LOOKS as readonly string[]).includes(look);

/** What is wrong with an entry, in words, or null when it is fine. */
export function problemWith(entry: unknown): string | null {
  if (typeof entry !== 'object' || entry === null) return 'Each person must look like { "name": "...", "look": "..." }.';
  const { name, look, skin, hair, shirt, color } = entry as Record<string, unknown>;
  if (typeof name !== 'string' || !name.trim()) return 'A name is missing.';
  if (name.trim().length > NAME_LIMIT) return `"${name}" is longer than ${NAME_LIMIT} letters.`;
  if (typeof look !== 'string' || !isLook(look)) return `${name}: there is no look called "${String(look)}".`;
  const options: [string, unknown, Record<string, string>][] = [['skin', skin, SKINS], ['hair', hair, HAIRS], ['shirt', shirt, SHIRTS], ['color', color, COLORS]];
  for (const [label, value, allowed] of options) {
    if (value !== undefined && !(typeof value === 'string' && Object.hasOwn(allowed, value))) return `${name}: there is no ${label} called "${String(value)}".`;
  }
  return null;
}
