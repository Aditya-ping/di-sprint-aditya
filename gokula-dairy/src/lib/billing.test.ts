import { describe, expect, it } from "vitest";
import { calculateBill, daysInMonth } from "./billing";

const DEC = { year: 2026, month: 12 };

describe("calculateBill", () => {
  it("full month, no pauses (Sharma, 1 L)", () => {
    expect(calculateBill({ ...DEC, litresPerDay: 1 })).toEqual({
      billedDays: 31, pausedDays: 0, litres: 31, amount: 1736,
    });
  });

  it("Khan: paused 5th to 9th is not charged", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1, pauses: [{ start: "2026-12-05", end: "2026-12-09" }],
    });
    expect(bill).toEqual({ billedDays: 26, pausedDays: 5, litres: 26, amount: 1456 });
  });

  it("Reddy: paused 20th to 22nd, 2 L", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 2, pauses: [{ start: "2026-12-20", end: "2026-12-22" }],
    });
    expect(bill).toEqual({ billedDays: 28, pausedDays: 3, litres: 56, amount: 3136 });
  });

  it("pause that starts in the previous month only removes the days inside this month", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1, pauses: [{ start: "2026-11-28", end: "2026-12-03" }],
    });
    expect(bill.pausedDays).toBe(3);
    expect(bill.billedDays).toBe(28);
  });

  it("pause that runs past month end only removes the days inside this month", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1, pauses: [{ start: "2026-12-30", end: "2027-01-05" }],
    });
    expect(bill.pausedDays).toBe(2);
  });

  it("household paused the whole month pays nothing", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 2, pauses: [{ start: "2026-11-25", end: "2027-01-02" }],
    });
    expect(bill).toEqual({ billedDays: 0, pausedDays: 31, litres: 0, amount: 0 });
  });

  it("overlapping pauses are not double counted", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1,
      pauses: [
        { start: "2026-12-05", end: "2026-12-09" },
        { start: "2026-12-08", end: "2026-12-12" },
      ],
    });
    expect(bill.pausedDays).toBe(8);
  });

  it("single-day pause (start equals end)", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1, pauses: [{ start: "2026-12-15", end: "2026-12-15" }],
    });
    expect(bill.pausedDays).toBe(1);
  });

  it("running bill through day 10 for Khan", () => {
    const bill = calculateBill({
      ...DEC, litresPerDay: 1, throughDay: 10,
      pauses: [{ start: "2026-12-05", end: "2026-12-09" }],
    });
    expect(bill).toEqual({ billedDays: 5, pausedDays: 5, litres: 5, amount: 280 });
  });

  it("half-litre households", () => {
    expect(calculateBill({ ...DEC, litresPerDay: 0.5 }).amount).toBe(868);
  });

  it("all 8 sample households add up to Rs 15,876 for December 2026", () => {
    const households = [
      { litresPerDay: 1 },
      { litresPerDay: 0.5 },
      { litresPerDay: 2 },
      { litresPerDay: 1, pauses: [{ start: "2026-12-05", end: "2026-12-09" }] },
      { litresPerDay: 1.5 },
      { litresPerDay: 0.5 },
      { litresPerDay: 1 },
      { litresPerDay: 2, pauses: [{ start: "2026-12-20", end: "2026-12-22" }] },
    ];
    const total = households.reduce((sum, h) => sum + calculateBill({ ...DEC, ...h }).amount, 0);
    expect(total).toBe(15876);
  });

  it("handles month lengths including leap February", () => {
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(calculateBill({ year: 2028, month: 2, litresPerDay: 1 }).billedDays).toBe(29);
  });

  it("rejects bad input", () => {
    expect(() => calculateBill({ ...DEC, litresPerDay: -1 })).toThrow();
    expect(() => calculateBill({ ...DEC, litresPerDay: 1, throughDay: 32 })).toThrow();
    expect(() => calculateBill({ year: 2026, month: 13, litresPerDay: 1 })).toThrow();
    expect(() =>
      calculateBill({ ...DEC, litresPerDay: 1, pauses: [{ start: "2026-12-09", end: "2026-12-05" }] }),
    ).toThrow();
    expect(() =>
      calculateBill({ ...DEC, litresPerDay: 1, pauses: [{ start: "5 Dec", end: "9 Dec" }] }),
    ).toThrow();
  });
});
