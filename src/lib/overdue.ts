/** Credit terms used to decide whether a balance is overdue. */
export const PAYMENT_TERMS_DAYS = 30;

export type LedgerDoc = { doc_date: string; total_amount: number };

const DAY_MS = 24 * 60 * 60 * 1000;

function docTime(d: LedgerDoc) {
  const t = new Date(d.doc_date).getTime();
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Payments settle the oldest invoice first (FIFO). Returns the date of the
 * oldest invoice still carrying a balance, or `fromOpening` when only the
 * customer's pre-app opening balance is unpaid. Returns null when settled.
 */
export function oldestUnpaidDate(
  docs: LedgerDoc[],
  paidTotal: number,
  openingBalance = 0
): { oldest: string | null; fromOpening: boolean } {
  let paid = Math.max(0, Number(paidTotal) || 0);
  const opening = Math.max(0, Number(openingBalance) || 0);

  if (opening > 0) {
    if (paid < opening) return { oldest: null, fromOpening: true };
    paid -= opening;
  }

  const sorted = [...docs].sort((a, b) => docTime(a) - docTime(b));
  for (const d of sorted) {
    const amount = Number(d.total_amount) || 0;
    if (amount <= 0) continue;
    if (paid < amount) return { oldest: d.doc_date, fromOpening: false };
    paid -= amount;
  }
  return { oldest: null, fromOpening: false };
}

/** Days past the terms date; <= 0 means not overdue. */
export function daysPastTerms(
  date: string | Date,
  now: Date = new Date(),
  termsDays: number = PAYMENT_TERMS_DAYS
) {
  const start = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(start.getTime())) return 0;
  const elapsed = Math.floor((now.getTime() - start.getTime()) / DAY_MS);
  return elapsed - termsDays;
}
