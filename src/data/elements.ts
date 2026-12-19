export type Family =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'metal'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble'
  | 'lanthanide'
  | 'actinide';

export interface Element {
  number: number;
  symbol: string;
  name: string;
  /** Standard atomic weight, or the mass number of a long-lived isotope in [brackets]. */
  mass: string;
  family: Family;
  /** State at room temperature. */
  state: string;
  discovered: string;
  /** Column 1-18 and row 1-7 in the main table. Rows 8 and 9 are the two rows below it. */
  col: number;
  row: number;
}

// symbol | name | mass | discovery, in order of atomic number.
const RAW = `
H|Hydrogen|1.008|1766, Henry Cavendish
He|Helium|4.0026|1868, spotted in sunlight by Janssen and Lockyer
Li|Lithium|6.94|1817, Johan August Arfwedson
Be|Beryllium|9.0122|1798, Louis-Nicolas Vauquelin
B|Boron|10.81|1808, Gay-Lussac, Thénard and Davy
C|Carbon|12.011|Known since prehistory
N|Nitrogen|14.007|1772, Daniel Rutherford
O|Oxygen|15.999|1770s, Scheele and Priestley
F|Fluorine|18.998|1886, Henri Moissan
Ne|Neon|20.180|1898, Ramsay and Travers
Na|Sodium|22.990|1807, Humphry Davy
Mg|Magnesium|24.305|1755, Joseph Black
Al|Aluminium|26.982|1825, Hans Christian Ørsted
Si|Silicon|28.085|1824, Jöns Jacob Berzelius
P|Phosphorus|30.974|1669, Hennig Brand
S|Sulfur|32.06|Known since antiquity
Cl|Chlorine|35.45|1774, Carl Wilhelm Scheele
Ar|Argon|39.95|1894, Rayleigh and Ramsay
K|Potassium|39.098|1807, Humphry Davy
Ca|Calcium|40.078|1808, Humphry Davy
Sc|Scandium|44.956|1879, Lars Fredrik Nilson
Ti|Titanium|47.867|1791, William Gregor
V|Vanadium|50.942|1801, Andrés Manuel del Río
Cr|Chromium|51.996|1797, Louis-Nicolas Vauquelin
Mn|Manganese|54.938|1774, Johan Gottlieb Gahn
Fe|Iron|55.845|Known since antiquity
Co|Cobalt|58.933|1735, Georg Brandt
Ni|Nickel|58.693|1751, Axel Fredrik Cronstedt
Cu|Copper|63.546|Known since prehistory
Zn|Zinc|65.38|1746, Andreas Marggraf, but used long before
Ga|Gallium|69.723|1875, Paul-Émile Lecoq de Boisbaudran
Ge|Germanium|72.630|1886, Clemens Winkler
As|Arsenic|74.922|Around 1250, credited to Albertus Magnus
Se|Selenium|78.971|1817, Jöns Jacob Berzelius
Br|Bromine|79.904|1826, Antoine-Jérôme Balard
Kr|Krypton|83.798|1898, Ramsay and Travers
Rb|Rubidium|85.468|1861, Bunsen and Kirchhoff
Sr|Strontium|87.62|1790, Adair Crawford
Y|Yttrium|88.906|1794, Johan Gadolin
Zr|Zirconium|91.222|1789, Martin Heinrich Klaproth
Nb|Niobium|92.906|1801, Charles Hatchett
Mo|Molybdenum|95.95|1778, Carl Wilhelm Scheele
Tc|Technetium|[97]|1937, Perrier and Segrè
Ru|Ruthenium|101.07|1844, Karl Ernst Claus
Rh|Rhodium|102.91|1804, William Hyde Wollaston
Pd|Palladium|106.42|1803, William Hyde Wollaston
Ag|Silver|107.87|Known since antiquity
Cd|Cadmium|112.41|1817, Friedrich Stromeyer
In|Indium|114.82|1863, Reich and Richter
Sn|Tin|118.71|Known since antiquity
Sb|Antimony|121.76|Known since antiquity
Te|Tellurium|127.60|1782, Franz-Joseph Müller von Reichenstein
I|Iodine|126.90|1811, Bernard Courtois
Xe|Xenon|131.29|1898, Ramsay and Travers
Cs|Caesium|132.91|1860, Bunsen and Kirchhoff
Ba|Barium|137.33|1808, Humphry Davy
La|Lanthanum|138.91|1839, Carl Gustaf Mosander
Ce|Cerium|140.12|1803, Berzelius, Hisinger and Klaproth
Pr|Praseodymium|140.91|1885, Carl Auer von Welsbach
Nd|Neodymium|144.24|1885, Carl Auer von Welsbach
Pm|Promethium|[145]|1945, Marinsky, Glendenin and Coryell
Sm|Samarium|150.36|1879, Paul-Émile Lecoq de Boisbaudran
Eu|Europium|151.96|1901, Eugène-Anatole Demarçay
Gd|Gadolinium|157.25|1880, Jean Charles Galissard de Marignac
Tb|Terbium|158.93|1843, Carl Gustaf Mosander
Dy|Dysprosium|162.50|1886, Paul-Émile Lecoq de Boisbaudran
Ho|Holmium|164.93|1878, Soret, Delafontaine and Cleve
Er|Erbium|167.26|1843, Carl Gustaf Mosander
Tm|Thulium|168.93|1879, Per Teodor Cleve
Yb|Ytterbium|173.05|1878, Jean Charles Galissard de Marignac
Lu|Lutetium|174.97|1907, Urbain, Auer von Welsbach and James
Hf|Hafnium|178.49|1923, Coster and de Hevesy
Ta|Tantalum|180.95|1802, Anders Gustaf Ekeberg
W|Tungsten|183.84|1783, Juan José and Fausto Elhuyar
Re|Rhenium|186.21|1925, Noddack, Tacke and Berg
Os|Osmium|190.23|1803, Smithson Tennant
Ir|Iridium|192.22|1803, Smithson Tennant
Pt|Platinum|195.08|Used in pre-Columbian South America
Au|Gold|196.97|Known since prehistory
Hg|Mercury|200.59|Known since antiquity
Tl|Thallium|204.38|1861, William Crookes
Pb|Lead|207.2|Known since antiquity
Bi|Bismuth|208.98|Around 1500
Po|Polonium|[209]|1898, Marie and Pierre Curie
At|Astatine|[210]|1940, Corson, MacKenzie and Segrè
Rn|Radon|[222]|1899, Rutherford and Owens
Fr|Francium|[223]|1939, Marguerite Perey
Ra|Radium|[226]|1898, Marie and Pierre Curie
Ac|Actinium|[227]|1899, André-Louis Debierne
Th|Thorium|232.04|1829, Jöns Jacob Berzelius
Pa|Protactinium|231.04|1913, Fajans and Göhring
U|Uranium|238.03|1789, Martin Heinrich Klaproth
Np|Neptunium|[237]|1940, McMillan and Abelson
Pu|Plutonium|[244]|1940-41, Seaborg's team, Berkeley
Am|Americium|[243]|1944, Seaborg's team
Cm|Curium|[247]|1944, Seaborg's team
Bk|Berkelium|[247]|1949, Berkeley, California
Cf|Californium|[251]|1950, Berkeley, California
Es|Einsteinium|[252]|1952, in hydrogen bomb debris
Fm|Fermium|[257]|1952, in hydrogen bomb debris
Md|Mendelevium|[258]|1955, Berkeley, California
No|Nobelium|[259]|1966, Dubna, Russia
Lr|Lawrencium|[262]|1961, Berkeley, California
Rf|Rutherfordium|[267]|1960s, Dubna and Berkeley
Db|Dubnium|[268]|1970, Dubna and Berkeley
Sg|Seaborgium|[269]|1974, Berkeley, California
Bh|Bohrium|[270]|1981, Darmstadt, Germany
Hs|Hassium|[270]|1984, Darmstadt, Germany
Mt|Meitnerium|[278]|1982, Darmstadt, Germany
Ds|Darmstadtium|[281]|1994, Darmstadt, Germany
Rg|Roentgenium|[282]|1994, Darmstadt, Germany
Cn|Copernicium|[285]|1996, Darmstadt, Germany
Nh|Nihonium|[286]|2004, RIKEN, Japan
Fl|Flerovium|[289]|1999, Dubna, Russia
Mc|Moscovium|[290]|2003, Dubna, Russia
Lv|Livermorium|[293]|2000, Dubna, Russia
Ts|Tennessine|[294]|2010, Dubna, Russia
Og|Oganesson|[294]|2002, Dubna, Russia
`;

const FAMILY_MEMBERS: Partial<Record<Family, string>> = {
  alkali: 'Li Na K Rb Cs Fr',
  alkaline: 'Be Mg Ca Sr Ba Ra',
  metal: 'Al Ga In Sn Tl Pb Bi Nh Fl Mc Lv',
  metalloid: 'B Si Ge As Sb Te Po',
  nonmetal: 'H C N O P S Se',
  halogen: 'F Cl Br I At Ts',
  noble: 'He Ne Ar Kr Xe Rn Og',
};

function familyOf(symbol: string, n: number): Family {
  for (const [family, members] of Object.entries(FAMILY_MEMBERS)) {
    if (members.split(' ').includes(symbol)) return family as Family;
  }
  if (n >= 57 && n <= 71) return 'lanthanide';
  if (n >= 89 && n <= 103) return 'actinide';
  return 'transition';
}

function stateOf(symbol: string, n: number): string {
  if ('H He N O F Ne Cl Ar Kr Xe Rn'.split(' ').includes(symbol)) return 'Gas';
  if (symbol === 'Br' || symbol === 'Hg') return 'Liquid';
  if (symbol === 'Cn' || symbol === 'Fl') return 'Liquid (predicted)';
  if (symbol === 'At' || symbol === 'Fr' || n >= 100) return 'Solid (predicted)';
  return 'Solid';
}

function placeOf(n: number): { col: number; row: number } {
  if (n >= 57 && n <= 71) return { col: n - 57 + 4, row: 8 };
  if (n >= 89 && n <= 103) return { col: n - 89 + 4, row: 9 };
  if (n === 1) return { col: 1, row: 1 };
  if (n === 2) return { col: 18, row: 1 };
  // [first number in the row, row, where the gap starts, how many columns the gap skips]
  const rows: [number, number, number, number][] = [
    [87, 7, 104, -14],
    [55, 6, 72, -14],
    [37, 5, 999, 0],
    [19, 4, 999, 0],
    [11, 3, 13, 10],
    [3, 2, 5, 10],
  ];
  for (const [first, row, gapAt, skip] of rows) {
    if (n >= first) return { col: n - first + 1 + (n >= gapAt ? skip : 0), row };
  }
  throw new Error(`No place for element ${n}`);
}

export const ELEMENTS: Element[] = RAW.trim()
  .split('\n')
  .map((line, i) => {
    const [symbol = '', name = '', mass = '', discovered = ''] = line.split('|');
    const number = i + 1;
    return {
      number,
      symbol,
      name,
      mass,
      discovered,
      family: familyOf(symbol, number),
      state: stateOf(symbol, number),
      ...placeOf(number),
    };
  });

export function element(number: number): Element {
  const found = ELEMENTS[number - 1];
  if (!found) throw new Error(`There is no element ${number}`);
  return found;
}

/** The mass as a whole number: protons plus neutrons in a typical atom. */
export const wholeMass = (e: Element): number => Math.round(Number(e.mass.replace(/[[\]]/g, '')));
