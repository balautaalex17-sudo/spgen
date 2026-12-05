// Small formatters for the Marketplace tab: Romanian counts, prices in lei, dates.

/** "2026-12-04" → "04.12.2026" */
export const dmy = (iso: string) => iso.split("-").reverse().join(".");

/** Romanian count with "de" where the language needs it: "405 recenzii", "546 de recenzii", "o recenzie". */
export function nr(n: number, one: string, many: string) {
  if (n === 1) return one;
  const r = n % 100;
  return n !== 0 && (r === 0 || r >= 20) ? `${n} de ${many}` : `${n} ${many}`;
}

/** "19,99" → 1999 (whole bani, so sums stay exact). */
export const cents = (priceLei: string) => {
  const [whole, frac = "0"] = priceLei.split(",");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0").slice(0, 2));
};

/** 16496 → "164,96" */
export const lei = (c: number) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")}`;

/** 4.86 → "4,86" */
export const rating = (r: number) => r.toFixed(2).replace(".", ",");
