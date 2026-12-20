import type { Element } from './elements';

/** The isotope that stands for each element: its mass number, its rms charge radius in fm,
 * and its shape as the deformations β20, β22 and β30. Zeros at the end are left out.
 *
 * Isotopes: the most abundant one, https://www.ciaaw.org/isotopic-abundances.htm
 * Without a stable one, the ground state that lives longest in Nubase2026, https://doi.org/10.1088/1674-1137/aebced
 * Two entries there are not used: Mc-286, whose 80 s should be 80 ms (https://doi.org/10.1103/PhysRevC.106.064306),
 * and Og-295, which may not have been seen at all.
 *
 * Radii: H and He from CODATA 2022. Li to Ge from the 2025 review of Ohayon, https://arxiv.org/abs/2409.08193
 * (its reference isotope, plus the difference between isotopes in the IAEA table). Pb from the 2025 analysis of
 * muonic lead, https://arxiv.org/abs/2504.19977. The others from the IAEA table, https://www-nds.iaea.org/radii/
 * Nobody has measured Tc, Pm, At, Ac, Pa, Np and these isotopes from Cm on. Their radii are calculated.
 *
 * Shapes and calculated radii: the BSkG4 model (2025), https://doi.org/10.1140/epja/s10050-025-01503-x
 * Og-294 is the average of Og-293 and Og-295, because its own entry is a second, very stretched solution. */
const NUCLEI: Record<string, readonly [mass: number, radius: number, ...shape: number[]]> = {
  H: [1, 0.84075], He: [4, 1.6785], Li: [7, 2.449], Be: [9, 2.519], B: [11, 2.411], C: [12, 2.483],
  N: [14, 2.556], O: [16, 2.701], F: [19, 2.902, 0.275, 0.065], Ne: [20, 3.001, 0.259, 0.09],
  Na: [23, 2.992, 0.485, 0.044], Mg: [24, 3.056, 0.395, 0.085], Al: [27, 3.061, 0.31, 0.1],
  Si: [28, 3.123, 0.27, 0.12], P: [31, 3.19, 0.21, 0.09], S: [32, 3.262, 0.19, 0.09],
  Cl: [35, 3.388, 0.1, 0.09], Ar: [40, 3.427, 0.165, 0.046], K: [39, 3.435, 0.09, 0.05], Ca: [40, 3.481],
  Sc: [45, 3.548, 0.15, 0.01], Ti: [48, 3.595, 0.179, 0.05], V: [51, 3.598, 0.17, 0.05],
  Cr: [52, 3.644, 0.169, 0.06], Mn: [55, 3.705, 0.24, 0.04], Fe: [56, 3.733, 0.18, 0.06],
  Co: [59, 3.786, 0.19, 0.06], Ni: [58, 3.773, 0.16, 0.07], Cu: [63, 3.8821, 0.19, 0.06],
  Zn: [64, 3.9265, 0.19, 0.08], Ga: [69, 3.9995, 0.255, 0.078], Ge: [74, 4.0756, 0.245, 0.075],
  As: [75, 4.0968, 0.24, 0.09], Se: [80, 4.14, 0.21, 0.06], Br: [79, 4.1629, 0.221, 0.09],
  Kr: [84, 4.1884, 0.13, 0.03], Rb: [85, 4.2036, 0.125, 0.013], Sr: [88, 4.224, 0.044, 0.053],
  Y: [89, 4.243], Zr: [90, 4.2694, 0.045, 0.053], Nb: [93, 4.324, 0.08, 0.06],
  Mo: [98, 4.4091, 0.195, 0.075], Tc: [97, 4.394, 0.165, 0.053], Ru: [102, 4.4809, 0.23, 0.07],
  Rh: [103, 4.4945, 0.23, 0.06], Pd: [106, 4.5318, 0.23, 0.06], Ag: [107, 4.5454, 0.2],
  Cd: [114, 4.6087, 0.22, 0.06], In: [115, 4.6156, 0.145, 0.045], Sn: [120, 4.6519, 0.055, 0.066],
  Sb: [121, 4.6802, 0.14, 0.06], Te: [130, 4.7423, 0.09], I: [127, 4.75, 0.16, 0.06],
  Xe: [132, 4.7859, 0.115, 0.035], Cs: [133, 4.8041, 0.13, 0.04], Ba: [138, 4.8378, 0.01], La: [139, 4.855],
  Ce: [140, 4.8771], Pr: [141, 4.8919], Nd: [142, 4.9123], Pm: [145, 4.9485, 0.1, 0.04, 0.043],
  Sm: [152, 5.0819, 0.3], Eu: [153, 5.1115, 0.305], Gd: [158, 5.1569, 0.34, 0.02], Tb: [159, 5.06, 0.34],
  Dy: [164, 5.2218, 0.355, 0.025], Ho: [165, 5.2022, 0.35, 0.03], Er: [166, 5.2516, 0.34, 0.03],
  Tm: [169, 5.2256, 0.35], Yb: [174, 5.3108, 0.34], Lu: [175, 5.37, 0.36], Hf: [180, 5.347, 0.29],
  Ta: [181, 5.3507, 0.278, 0.02], W: [184, 5.3658, 0.255, 0.025], Re: [187, 5.3698, 0.205, 0.045],
  Os: [192, 5.4126, 0.15, 0.067], Ir: [193, 5.4032, 0.135, 0.067], Pt: [195, 5.427, 0.115, 0.063],
  Au: [197, 5.4371, 0.089, 0.065], Hg: [202, 5.4648, 0.042, 0.05], Tl: [205, 5.4759, 0.025, 0.026],
  Pb: [208, 5.5062], Bi: [209, 5.5211, 0.01, 0.01], Po: [209, 5.5628], At: [210, 5.5416, 0.01, 0.01],
  Rn: [222, 5.6915, 0.165, 0, 0.115], Fr: [223, 5.6951, 0.175, 0.005, 0.136],
  Ra: [226, 5.7211, 0.2, 0, 0.13], Ac: [227, 5.7476, 0.215, 0.005, 0.148], Th: [232, 5.7848, 0.26],
  Pa: [231, 5.7936, 0.26], U: [238, 5.8571, 0.28], Np: [237, 5.8572, 0.29], Pu: [244, 5.8948, 0.29],
  Am: [243, 5.9048, 0.3], Cm: [247, 5.9312, 0.29], Bk: [247, 5.9441, 0.3], Cf: [251, 5.9711, 0.295, 0.005],
  Es: [252, 5.9857, 0.3, 0.01], Fm: [257, 6.017, 0.29], Md: [258, 6.0283, 0.29], No: [259, 6.0344, 0.28],
  Lr: [266, 6.0722, 0.25], Rf: [267, 6.0899, 0.26], Db: [268, 6.0999, 0.259, 0.002],
  Sg: [269, 6.1051, 0.25], Bh: [270, 6.1236, 0.26], Hs: [271, 6.1346, 0.26], Mt: [278, 6.1615, 0.22, 0.02],
  Ds: [282, 6.1558, 0.14, 0.03], Rg: [282, 6.1693, 0.157, 0.04], Cn: [286, 6.181, 0.12, 0.04],
  Nh: [286, 6.1878, 0.13, 0.03], Fl: [291, 6.2042, 0.06, 0.061], Mc: [290, 6.21, 0.11],
  Lv: [293, 6.2254, 0.057, 0.07], Ts: [294, 6.2344, 0.057, 0.069], Og: [294, 6.2386, 0.079, 0.035],
};

export const massNumber = (e: Element): number => NUCLEI[e.symbol]![0];
export const chargeRadius = (e: Element): number => NUCLEI[e.symbol]![1];
export const neutronsOf = (e: Element): number => massNumber(e) - e.number;

export function shapeOf(e: Element) {
  const [, , long = 0, flat = 0, pear = 0] = NUCLEI[e.symbol]!;
  return { long, flat, pear };
}
