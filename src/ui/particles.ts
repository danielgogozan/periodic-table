import { ELECTRON } from '../art/cloud';
import { NEUTRON, PROTON } from '../art/nucleus';
import type { Subshell } from '../data/electron-shells';
import type { Element } from '../data/elements';
import { massNumber, neutronsOf } from '../data/nuclei';

const named = (n: number, particle: string) => `${particle}${n === 1 ? '' : 's'}`;

/** What the atom is made of. The dots have the colours of the model, so they also explain it. */
export function particles(e: Element): string {
  const parts = [[e.number, 'proton', PROTON], [neutronsOf(e), 'neutron', NEUTRON], [e.number, 'electron', ELECTRON]] as const;
  return parts.map(([n, name, color]) => `<span class="particle" style="--dot:${color}"><b>${n}</b> ${named(n, name)}</span>`).join('');
}

export const particleWords = (e: Element): string =>
  `${e.number} ${named(e.number, 'proton')}, ${neutronsOf(e)} ${named(neutronsOf(e), 'neutron')} and ${e.number} ${named(e.number, 'electron')}`;

export function isotope(e: Element): string {
  return `<span class="isotope" aria-label="${e.name}-${massNumber(e)}"><sup>${massNumber(e)}</sup>${e.symbol}</span>`;
}

/** List the occupied subshells from the outermost shell inwards. */
export function cloudOptions(states: Subshell[]): string {
  return '<option value="">All electrons</option>' + states.slice().reverse().map(({ label, electrons }) =>
    `<option value="${label}">${label} subshell · ${electrons} e⁻</option>`).join('');
}
