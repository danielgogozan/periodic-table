import type { Family } from '../data/elements';

export interface Paint {
  base: string;
  ink: string;
  light: string;
}

const BLUE: Paint = { base: '#78bcf4', ink: '#1c5a9e', light: '#b4dcff' };

export const PAINT: Record<Family, Paint> = {
  alkali: BLUE,
  alkaline: BLUE,
  transition: { base: '#aeacb2', ink: '#545158', light: '#d4d2d8' },
  metal: { base: '#7450bb', ink: '#26135c', light: '#a98be6' },
  metalloid: { base: '#d72c9d', ink: '#740a52', light: '#f27cc9' },
  nonmetal: { base: '#a6d026', ink: '#47700f', light: '#d0ec74' },
  halogen: { base: '#f8931f', ink: '#a8440a', light: '#ffc27a' },
  noble: { base: '#fdc51b', ink: '#a35d08', light: '#ffe382' },
  lanthanide: { base: '#4cbb98', ink: '#0f6350', light: '#92e0c6' },
  actinide: { base: '#74d4b1', ink: '#16705a', light: '#b4f0da' },
};

export const NIGHT = '#15121f';

export function mix(a: string, b: string, amount: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const part = (i: number) =>
    Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * amount)
      .toString(16)
      .padStart(2, '0');
  return `#${part(0)}${part(1)}${part(2)}`;
}

/** The quiet version of a colour, for what is still to come. */
export const dim = (hex: string, amount = 0.4) => mix(hex, NIGHT, amount);
