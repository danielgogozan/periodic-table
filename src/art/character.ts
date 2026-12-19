/** Eyes and mouths for the older classmate looks. */
export interface Brush {
  base: string;
  ink: string;
  light: string;
  white: string;
}

export const line = (d: string, color: string, width = 8) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const hand = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${y}" r="7.5" fill="${color}"/>`;

function eyeball(x: number, y: number, size: number, look: number, b: Brush) {
  return (
    `<g class="eye"><circle cx="${x}" cy="${y}" r="${size}" fill="${b.white}" stroke="${b.ink}" stroke-width="3"/>` +
    `<circle cx="${x + look * size * 0.35}" cy="${y + 2}" r="${size * 0.45}" fill="#15121f"/></g>`
  );
}

type EyeStyle = 'pair' | 'odd' | 'cyclops' | 'three' | 'glasses';

export function eyes(style: EyeStyle, look: number, b: Brush): string {
  const one = (x: number, y: number, s: number) => eyeball(x, y, s, look, b);
  switch (style) {
    case 'odd':
      return one(-17, -44, 18) + one(18, -38, 12);
    case 'cyclops':
      return one(0, -42, 22);
    case 'three':
      return one(-26, -38, 11) + one(0, -48, 13) + one(26, -38, 11);
    case 'glasses':
      return (
        one(-19, -36, 13) + one(19, -36, 13) +
        `<g fill="none" stroke="#1c1826" stroke-width="5"><circle cx="-19" cy="-36" r="17"/><circle cx="19" cy="-36" r="17"/></g>`
      );
    default:
      return one(-16, -42, 15) + one(16, -42, 15);
  }
}

type MouthStyle = 'smile' | 'grin' | 'tongue' | 'ooh' | 'wobble' | 'tooth';

export function mouth(style: MouthStyle, b: Brush): string {
  switch (style) {
    case 'grin':
      return `<path d="M-18-18Q0-13 18-18Q15 2 0 2Q-15 2-18-18Z" fill="${b.ink}"/><path d="M-16-17Q0-12 16-17L14-11Q0-7-14-11Z" fill="${b.white}"/>`;
    case 'tongue':
      return `${line('M-14-15Q0-5 14-15', b.ink, 4)}<path d="M1-10h11q1 13-5 13t-6-13Z" fill="#ff6f7d"/>`;
    case 'ooh':
      return `<ellipse cx="0" cy="-10" rx="7" ry="8" fill="${b.ink}"/>`;
    case 'wobble':
      return line('M-16-11q5-7 10 0t10 0t10-1', b.ink, 4);
    case 'tooth':
      return `${line('M-15-15Q0-4 15-15', b.ink, 4)}<path d="M-6-10h7v8h-7Z" fill="${b.white}"/>`;
    default:
      return line('M-14-15Q0-3 14-15', b.ink, 4.5);
  }
}
