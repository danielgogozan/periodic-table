interface Source {
  name: string;
  url: string;
}

const from = (name: string, url: string): Source => ({ name, url });

/** Where every number and equation behind the atoms comes from. The page shows this list, and the README explains it. */
export const SOURCES = {
  electrons: {
    Equations: [
      from('Čertík and others, 2024', 'https://arxiv.org/abs/2307.05856'),
    ],
    Arrangement: [
      from('NIST database', 'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html'),
      from('Heaviest elements, 2023', 'https://arxiv.org/abs/2301.02553'),
    ],
    Orbitals: [
      from('Spherical harmonics, NIST', 'https://dlmf.nist.gov/14.30'),
      from('Hund’s rule, MIT', 'https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/fd7227ce4514c7f92cf8e93f93d770eb_up3zP2z81SE.pdf#page=4'),
    ],
    Constants: [
      from('CODATA 2022', 'https://physics.nist.gov/cuu/Constants/'),
    ],
  },
  nucleus: {
    Sizes: [
      from('IAEA table', 'https://www-nds.iaea.org/radii/'),
      from('Ohayon, 2025', 'https://arxiv.org/abs/2409.08193'),
      from('Lead, 2025', 'https://arxiv.org/abs/2504.19977'),
      from('Neutron, PDG', 'https://pdglive.lbl.gov/view/S017MCR'),
    ],
    Shapes: [
      from('BSkG4 model, 2025', 'https://doi.org/10.1140/epja/s10050-025-01503-x'),
      from('Pear shape, CERN, 2013', 'https://www.nature.com/articles/nature12073'),
    ],
    'Extra neutrons': [
      from('CERN, 2001', 'https://doi.org/10.1103/PhysRevLett.87.082501'),
      from('LHC data, 2023', 'https://arxiv.org/abs/2305.00015'),
    ],
    Packing: [
      from('GLISSANDO 2, 2013', 'https://arxiv.org/abs/1310.5475'),
      from('GLISSANDO 3, 2019', 'https://arxiv.org/abs/1901.04484'),
    ],
  },
  numbers: {
    Weights: [
      from('CIAAW, 2024', 'https://www.ciaaw.org/abridged-atomic-weights.htm'),
    ],
    Isotopes: [
      from('Most common, CIAAW', 'https://www.ciaaw.org/isotopic-abundances.htm'),
      from('Longest-lived, Nubase2026', 'https://doi.org/10.1088/1674-1137/aebced'),
    ],
  },
} satisfies Record<string, Record<string, Source[]>>;

/** The README on GitHub, with every equation written out. */
export const FULL_STORY = 'https://github.com/danielgogozan/periodic-table#where-the-atoms-come-from';
