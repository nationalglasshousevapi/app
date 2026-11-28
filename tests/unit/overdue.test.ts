import { describe, expect, it } from "vitest";
import { daysPastTerms, oldestUnpaidDate } from "@/lib/overdue";

const docs = [
  { doc_date: "2026-09-01", total_amount: 1000 },
  { doc_date: "2026-10-01", total_amount: 2000 },
  { doc_date: "2026-11-01", total_amount: 3000 },
];

describe("oldestUnpaidDate", () => {
  it("returns null when fully paid", () => {
    expect(oldestUnpaidDate(docs, 6000)).toEqual({
      oldest: null,
      fromOpening: false,
    });
  });

  it("flags the oldest invoice a partial payment cannot cover", () => {
    expect(oldestUnpaidDate(docs, 1500)).toEqual({
      oldest: "2026-10-01",
      fromOpening: false,
    });
  });

  it("returns the first invoice when nothing is paid", () => {
    expect(oldestUnpaidDate(docs, 0).oldest).toBe("2026-09-01");
  });

  it("settles the opening balance before invoices", () => {
    expect(oldestUnpaidDate(docs, 500, 500).oldest).toBe("2026-09-01");
    expect(oldestUnpaidDate(docs, 250, 500)).toEqual({
      oldest: null,
      fromOpening: true,
    });
  });

  it("ignores an empty ledger", () => {
    expect(oldestUnpaidDate([], 0)).toEqual({
      oldest: null,
      fromOpening: false,
    });
  });
});

describe("daysPastTerms", () => {
  const now = new Date("2026-11-27T12:00:00Z");

  it("is positive only after the terms window", () => {
    expect(daysPastTerms("2026-10-01", now)).toBe(27);
    expect(daysPastTerms("2026-11-20", now)).toBeLessThanOrEqual(0);
  });

  it("respects a custom terms window", () => {
    expect(daysPastTerms("2026-10-01", now, 45)).toBe(12);
  });

  it("does not throw on a bad date", () => {
    expect(daysPastTerms("not-a-date", now)).toBe(0);
  });
});
