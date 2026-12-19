/** The time as four digits: 00:16 is "0016". */
const digits = (at: Date) => [at.getHours(), at.getMinutes()].map((n) => String(n).padStart(2, '0')).join('');

/** The code to join the class is the current time. The minute before still counts, for slow typers. */
export function isCodeNow(typed: string, now = new Date()): boolean {
  const code = typed.replace(/[\s:.]/g, '');
  return code === digits(now) || code === digits(new Date(now.getTime() - 60_000));
}
