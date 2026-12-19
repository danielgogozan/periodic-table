import { element } from './elements';

type Rgb = [number, number, number];

/** How a sample is drawn inside its cube. The numbers are the ones the shader knows. */
export const FORMS = { none: 0, gas: 1, tint: 2, nugget: 3, chunk: 4, crystal: 5, bar: 6, bead: 7, powder: 8, liquid: 9, drops: 10, steps: 11 } as const;
export type Form = keyof typeof FORMS;

export interface Sample {
  form: Form;
  /** Colour of the surface, or of the gas. Linear light. */
  base: Rgb;
  /** 0 is a mirror, 1 is chalk. */
  rough: number;
  metal: boolean;
  /** Light the sample gives off by itself, from radioactivity or a current. */
  glow: Rgb;
  seed: number;
}

// The colours of the gases come from the light they give off with a current through them (NIST spectral lines).
// symbol, form, colour, roughness, then "soft" for what is not a metal, or the colour of its own glow.
const RAW = `
H gas db60cf|He gas f46065|Li bar a9a7a3 .5|Be chunk 8d9196 .34|B chunk 231d1b .3 soft|C chunk 2a2c2f .36 soft|N gas b09803|O gas fc5951|F tint e3dd86|Ne gas d3798c
Na bar b9b6ad .45|Mg crystal b9bbbb .34|Al bar c9cccf .22|Si chunk 566072 .14|P powder 7c1d1c .9 soft|S crystal e6cf2a .42 soft|Cl tint b4c94a|Ar gas b96ff6|K nugget a2a6ad .5|Ca nugget b5b1a4 .5
Sc chunk b9b5ab .4|Ti crystal a3a19e .3|V crystal a4abb3 .26|Cr crystal b4bac0 .1|Mn chunk 8a8480 .5|Fe chunk 8f8f90 .4|Co nugget 8d9299 .34|Ni bead b5ae9f .2|Cu nugget d27a4c .24|Zn chunk a7b1ba .3
Ga bead b9c3ce .07|Ge chunk 8b8f94 .14|As chunk 6c6f74 .45|Se bead 2c2c33 .18 soft|Br liquid 6b1508 .1 soft|Kr gas ca6fd4|Rb nugget b0aca6 .3|Sr chunk b8b09a .46|Y crystal b2b1ad .34|Zr crystal a8a6a2 .28
Nb crystal a3a6ab .26|Mo bar a2a5a8 .3|Tc nugget 9a9a98 .4|Ru chunk a5aab0 .2|Rh bead c2c4c6 .1|Pd bead c4c1bb .18|Ag crystal dcdcd8 .12|Cd bar b3bac2 .25|In bar c3c6cc .2|Sn nugget c5c5c1 .24
Sb crystal b8bdc4 .18|Te crystal b7b5b1 .2|I crystal 30263d .2 soft|Xe gas d6768f|Cs nugget dfba70 .16|Ba nugget a9a696 .5|La nugget a8a7a0 .4|Ce bar a4a39c .42|Pr nugget b0ae98 .4|Nd bar a9a9a4 .4
Pm powder 8fa79a .8 2bd58e|Sm crystal aeada7 .36|Eu crystal c0b88f .42|Gd nugget b0b0ab .34|Tb chunk adada9 .34|Dy crystal b3b3b0 .28|Ho nugget b1b0aa .34|Er bar b2b2ae .3|Tm crystal b5b5b1 .26|Yb nugget bab8ab .34
Lu chunk b2b2b0 .28|Hf crystal a7a8aa .22|Ta bead 8f949e .24|W bar 8c8d90 .26|Re bead a0a2a6 .2|Os crystal 8fa0b4 .1|Ir bead cfcfcb .14|Pt nugget cfccc4 .18|Au nugget ebb444 .18|Hg drops c9ced4 .03
Tl bar 8e9296 .42|Pb bar 6f757d .4|Bi steps b8a6a8 .14|Po bead 8d9099 .3 2f6dff|At none|Rn gas 8a86fe|Fr none|Ra nugget a3a7a4 .5 3fd9c8|Ac nugget a7a9ad .45 3f8cff|Th bar 8b8a86 .36
Pa nugget 9c9c99 .34|U nugget 5c574e .46|Np nugget 8b8a87 .42|Pu nugget 625d5a .46|Am nugget a9a9a6 .38|Cm nugget a0a0a4 .4 a04dff|Bk bead a5a5a3 .36|Cf bead a7a7a5 .36|Es bead a5a6ab .4 4d7dff`;

const SAMPLES = new Map(RAW.trim().split(/[|\n]/).map((entry) => {
  const [symbol, form, colour, rough, extra] = entry.split(' ') as [string, Form, string?, string?, string?];
  return [symbol, { form, colour, rough: Number(rough ?? 0.3), extra }] as const;
}));

const BLACK: Rgb = [0, 0, 0];
/** The faint sparkle in the cubes of elements that nobody has ever seen. */
const GREY = '989898';

const linear = (colour: string) => [0, 2, 4].map((i) => {
  const part = parseInt(colour.slice(i, i + 2), 16) / 255;
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
}) as Rgb;

export function sampleOf(n: number): Sample {
  const { form, colour, rough, extra } = SAMPLES.get(element(n).symbol) ?? { form: 'none' as const, colour: undefined, rough: 0.3, extra: undefined };
  const base = linear(colour ?? GREY);
  return {
    form, rough, base, seed: n,
    metal: form !== 'gas' && form !== 'tint' && extra !== 'soft',
    glow: form === 'gas' || form === 'none' ? base : extra && extra !== 'soft' ? linear(extra) : BLACK,
  };
}

/** Explains a glow or an empty cube. Most samples need no words. */
export function captionOf(n: number): string | null {
  const { form, glow } = sampleOf(n);
  if (form === 'none') return 'Nobody has ever seen a piece of it, so the cube is empty.';
  if (form === 'gas') return 'You cannot see this gas. A current makes it glow.';
  if (glow !== BLACK) return 'It is radioactive enough to glow.';
  return null;
}
