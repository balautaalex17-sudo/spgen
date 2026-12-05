import "server-only";

const ZONE = "Europe/Bucharest";
/** Session start hours (Romanian time), Monday to Friday. */
const HOURS = [9, 10, 11, 12, 14, 15, 16, 17];
const DAYS_AHEAD = 14;
/** Booking closes this long before a session starts. */
const MIN_LEAD_MS = 12 * 60 * 60 * 1000;

/** Minutes Romania is ahead of UTC at `at` (120 in winter, 180 in summer). */
function offsetMinutes(at: Date): number {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, timeZoneName: "shortOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT+2";
  const m = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(name);
  if (!m) return 120;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

/** The calendar date in Romania for `at`, as [year, month (0-based), day, weekday 0=Sunday]. */
function localDate(at: Date): [number, number, number, number] {
  const shifted = new Date(at.getTime() + offsetMinutes(at) * 60_000);
  return [shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate(), shifted.getUTCDay()];
}

/** Every bookable start time (ISO, UTC) from `now`: weekdays, fixed hours, at least 12 h ahead, two weeks out. */
export function sessionSlots(now: Date): string[] {
  const out: string[] = [];
  const [y, mo, d] = localDate(now);
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const noonUtc = new Date(Date.UTC(y, mo, d + i, 12));
    const [, , , weekday] = localDate(noonUtc);
    if (weekday === 0 || weekday === 6) continue;
    for (const h of HOURS) {
      const guess = new Date(Date.UTC(y, mo, d + i, h));
      const start = new Date(guess.getTime() - offsetMinutes(guess) * 60_000);
      if (start.getTime() - now.getTime() >= MIN_LEAD_MS) out.push(start.toISOString());
    }
  }
  return out;
}
