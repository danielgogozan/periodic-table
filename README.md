# Periodic Table Class

A small web page for a team that studies the periodic table together, one element a week, until all 118 are finished.

The page shows:

- **The puzzle:** the whole periodic table, with this week's element lit up and the finished ones in full color.
- **The lecture hall:** a question about this week's element on the blackboard, and a desk for each classmate, drawn as the character they picked. Tap someone to read their mind (in Romanian).
- **The shelves:** a sample of every element studied so far, next to something you know it from, and the ones still to come. Drag a sample or an atom to turn it.

## Exploring the atom

Try [tin on 6 October 2027](https://danielgogozan.github.io/periodic-table/?date=2027-10-06). Open any element card and choose **Explore atom** for the same view. Drag the picture to turn it. Slide the light along the line under it to travel from the electrons, through the whole atom, to the nucleus.

- **Atom** shows the nucleus inside its electron cloud. The scale measures the cloud in picometres (1 pm = 10⁻¹² m).
- **Nucleus** shows the protons and neutrons, together or apart. The scale is in femtometres (1 fm = 10⁻¹⁵ m).
- **Electrons** shows where the electrons are likely to be. Choose a subshell to see its orbitals, one colour for each. **2D** shows a flat slice through the centre. Each selection fills the same space on screen, and the scale changes with it. Brightness is adjusted for each selection, so do not compare it between two views.

**Is this real?** opens a short version of the next section on the page.

## Where the atoms come from

Every atom is calculated in your browser when you open it. There are no stored pictures. This section lists each equation and each source. Every link on the page is also here, and a test checks that.

The last column of each table says what a value is:

- **Measured:** somebody measured it.
- **Calculated:** an equation or a physics model gives it.

### The electrons

For every element after hydrogen, the browser solves the Dirac–Kohn–Sham equations. They join quantum mechanics with relativity. Relativity matters in heavy atoms. In gold, the inner electrons move at more than half the speed of light, and this pulls them closer to the nucleus.

```math
\left( c\,\boldsymbol{\alpha}\cdot\mathbf{p} + \beta m c^2 + V(r) \right) \psi_i = E_i\,\psi_i
```

$V$ is the pull of the nucleus, plus the push of all electrons, plus their exchange and correlation. In atomic units:

```math
V(r) = -\frac{Z}{r} + \int \frac{\rho(\mathbf{r}')}{|\mathbf{r}-\mathbf{r}'|}\,d^3r' + V_{xc}(\rho)
\qquad
\rho(\mathbf{r}) = \sum_i |\psi_i(\mathbf{r})|^2
```

$V$ depends on the cloud $\rho$, and the cloud depends on $V$. The browser repeats the calculation until both stop changing. Then it draws 80,000 points from the result. Where there are more points, an electron is more likely to be.

Hydrogen has one electron, so it has an exact formula:

```math
\rho(r) = \frac{e^{-2r/a_0}}{\pi a_0^3}
```

| What you see | Where it comes from | |
| --- | --- | --- |
| Size of each orbital | Dirac–Kohn–Sham equations in the local density approximation, as in [Čertík and others, 2024](https://arxiv.org/abs/2307.05856). Our tests compare all 29 energy levels of uranium with that paper. Each one is within 0.3%, or within 0.1 eV for the loosest electrons. | Calculated |
| Shape of each orbital | Spherical harmonics, [NIST library of functions](https://dlmf.nist.gov/14.30). The orbitals of a full subshell add up to a sphere, by the [addition theorem](https://dlmf.nist.gov/14.30.E9). | Calculated |
| Electrons in each subshell, up to hassium (108) | [NIST Atomic Spectra Database](https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html). It includes predictions for the heaviest ones. | Mostly measured |
| Electrons in each subshell, from meitnerium (109) | Table 2 of [Smits and others, 2023](https://arxiv.org/abs/2301.02553). | Calculated |
| Electrons in each orbital | [Hund’s rule](https://ocw.mit.edu/courses/3-091sc-introduction-to-solid-state-chemistry-fall-2010/fd7227ce4514c7f92cf8e93f93d770eb_up3zP2z81SE.pdf#page=4): one electron in each orbital first, then pairs. | Rule from measurements |
| Speed of light, Bohr radius | [CODATA 2022](https://physics.nist.gov/cuu/Constants/) | Measured |

The calculation treats the nucleus as a point. It averages over the spin of the electrons. Relativity splits most subshells into two levels. The page draws both levels together.

### The nucleus

From fluorine on, protons and neutrons follow the Woods–Saxon density. It is even inside and gets thinner at the edge:

```math
\rho(r) = \frac{\rho_0}{1 + e^{(r-R)/a}}
\qquad R_0 = 1.1\,A^{1/3} - 0.656\,A^{-1/3}\ \text{fm}
\qquad a = 0.459\ \text{fm}
```

$A$ is the number of protons and neutrons. Many nuclei are not round, so the edge depends on the direction:

```math
R(\theta,\varphi) = R_0 \left( 1 + \beta_{20} Y_{20} + \beta_{22}\,(Y_{22} + Y_{2,-2}) + \beta_{30} Y_{30} \right)
```

Then the page scales the protons to the real size of the nucleus. The measured radius $r_{ch}$ also contains the size of the protons and neutrons themselves, so that part is removed first:

```math
r_p^2 = r_{ch}^2 - 0.84075^2 + 0.1155\,\frac{N}{Z} - 0.0332\ \text{fm}^2
```

Heavy nuclei have more neutrons than protons. The extra ones form a thin skin. The page adds it to nuclei with 40 or more particles:

```math
r_n - r_p = 0.9\,\frac{N-Z}{A} - 0.03\ \text{fm}
```

| What you see | Where it comes from | |
| --- | --- | --- |
| Size, hydrogen and helium | CODATA 2022, [proton](https://physics.nist.gov/cgi-bin/cuu/Value?rp) and [alpha particle](https://physics.nist.gov/cgi-bin/cuu/Value?ral) | Measured |
| Size, lithium to germanium | [Ohayon, 2025](https://arxiv.org/abs/2409.08193) | Measured |
| Size, lead | [Sun and others, 2025](https://arxiv.org/abs/2504.19977) | Measured |
| Size, other elements | [IAEA table of charge radii](https://www-nds.iaea.org/radii/) | Measured |
| Size, where nobody has measured it: Tc, Pm, At, Ac, Pa, Np and from Cm on | [BSkG4 model, 2025](https://doi.org/10.1140/epja/s10050-025-01503-x) | Calculated |
| Shape, from fluorine on | [BSkG4 model, 2025](https://doi.org/10.1140/epja/s10050-025-01503-x). Lead is round, uranium is long and radium is a pear. CERN [measured a pear shape](https://www.nature.com/articles/nature12073) in radium-224. | Calculated |
| Extra neutrons at the edge | Measured with [antiprotons at CERN](https://doi.org/10.1103/PhysRevLett.87.082501) in 26 nuclei. [This paper](https://arxiv.org/abs/0906.0932) writes out the formula. Newer [data from the LHC](https://arxiv.org/abs/2305.00015) gives 0.217 ± 0.058 fm for lead and agrees with it. | Measured |
| Size of a neutron, in the formula above | [Particle Data Group](https://pdglive.lbl.gov/view/S017MCR) | Measured |
| Density, and at least 0.9 fm between two particles | [GLISSANDO 2](https://arxiv.org/abs/1310.5475), a model for nuclear collisions | Calculated |
| Beryllium, carbon and oxygen, as groups of two protons and two neutrons | [GLISSANDO 3](https://arxiv.org/abs/1901.04484) | Calculated |

Helium, lithium, boron and nitrogen are too small for the Woods–Saxon formula. Their particles follow a simple bell curve with the measured size. Nobody knows where each particle is. The page makes many random arrangements and shows the one that is closest to the average.

### The numbers

| What you see | Where it comes from | |
| --- | --- | --- |
| Weight on each tile | [CIAAW, 2024](https://www.ciaaw.org/abridged-atomic-weights.htm), the commission that sets the standard atomic weights. Elements without one show the number of protons and neutrons of their isotope in brackets. | Measured |
| Number of neutrons | The [most common isotope](https://www.ciaaw.org/isotopic-abundances.htm) of the element. Without a stable one, the isotope that lives longest in [Nubase2026](https://doi.org/10.1088/1674-1137/aebced). | Measured |

Two entries of Nubase2026 are not used. Moscovium-286 has 80 seconds there, but [the measurement](https://doi.org/10.1103/PhysRevC.106.064306) is in milliseconds. Nobody is sure that oganesson-295 was ever seen.

### Where we cheated

- The nucleus is thousands of times too big in the **Atom** view. At its real size you would not see it.
- The colours and the soft glow are ours. Particles have no colour.
- The protons and neutrons show one possible arrangement that fits the data.
- The atom turns to show its other sides. Electrons do not follow paths, and the dots are not electrons.
- The directions of the orbitals are a choice. In a free atom, no direction is special.
- The samples in the glass cubes are drawings. Gases have the colour of their light in the [NIST spectral lines](https://physics.nist.gov/PhysRefData/ASD/lines_form.html). We chose the colours of the solids and liquids by hand.

### Check it yourself

| File | What is inside |
| --- | --- |
| `src/lib/orbitals.ts` | The Dirac–Kohn–Sham equations |
| `src/lib/angular.ts` | The shapes of the orbitals and Hund’s rule |
| `src/art/nucleus.ts` | The size, shape and arrangement of the nucleus |
| `src/data/nuclei.ts` | The isotope, size and shape for each of the 118 elements |
| `src/data/electron-shells.ts` | The electrons in each shell |
| `src/data/sources.ts` | The sources that the page shows |

`npm test` compares the results with the published values.
