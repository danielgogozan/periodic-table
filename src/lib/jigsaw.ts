import { seeded } from './random';

const r = (n: number) => Math.round(n * 10) / 10;

/** One wobbly edge with a knob, from (x, y) along a piece side of the given length. */
function edge(rand: ReturnType<typeof seeded>, x: number, y: number, length: number, depth: number, vertical: boolean) {
  const j = () => rand.between(-0.045, 0.045);
  const side = rand.next() < 0.5 ? 1 : -1;
  const [a, b, c, d, e] = [j(), j(), j(), j(), j()];
  const k = 0.095; // knob size
  const at = (along: number, out: number) => {
    const l = along * length;
    const w = out * depth * side;
    return vertical ? `${r(x + w)} ${r(y + l)}` : `${r(x + l)} ${r(y + w)}`;
  };
  return (
    `C${at(0.2, a)} ${at(0.5 + b + d, c - k)} ${at(0.5 - k + b, k + c)}` +
    `C${at(0.5 - 2 * k + b - d, 3 * k + c)} ${at(0.5 + 2 * k + b - d, 3 * k + c)} ${at(0.5 + k + b, k + c)}` +
    `C${at(0.5 + b + d, c - k)} ${at(0.8, e)} ${at(1, 0)}`
  );
}

/** The cut lines of the whole poster. Each line is shared by the pieces on both sides of it. */
export function jigsawCuts(width: number, height: number, cols: number, rows: number, seed = 7): string {
  const rand = seeded(seed);
  const w = width / cols;
  const h = height / rows;
  let path = '';
  for (let row = 1; row < rows; row++) {
    path += `M0 ${r(row * h)}`;
    for (let col = 0; col < cols; col++) path += edge(rand, col * w, row * h, w, h, false);
  }
  for (let col = 1; col < cols; col++) {
    path += `M${r(col * w)} 0`;
    for (let row = 0; row < rows; row++) path += edge(rand, col * w, row * h, h, w, true);
  }
  return path;
}
