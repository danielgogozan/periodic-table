import type { PickerLook, Pupil } from './team';

/** Fictional classmates, independent of the team's saved roster. */
export const DEMO_CLASS: Pupil[] = [
  { name: 'Bear Metal', look: 'bear' },
  { name: 'Space Cadet', look: 'astronaut' },
  { name: 'Reboot', look: 'robot' },
  { name: 'Purr Request', look: 'cat' },
  { name: 'Cache Wizard', look: 'wizard' },
  { name: 'No Signal', look: 'alien' },
  { name: 'Mad Scientist', look: 'scientist' },
  { name: 'Eight Threads', look: 'octopus' },
  { name: 'DJ Debug', look: 'rockstar' },
  { name: 'Dead Battery', look: 'skeleton' },
  { name: 'Bamboo Bandit', look: 'panda' },
  { name: 'Bug Hunter', look: 'detective' },
  { name: 'Ghost Mode', look: 'ghost' },
  { name: 'Sprint Beast', look: 'tiger' },
  { name: 'Ctrl Alt Nap', look: 'koala' },
] satisfies { name: string; look: PickerLook }[];
