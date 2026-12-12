import { describe, expect, it } from "vitest";
import { addDays, shiftMonth, throughDayFor, todayIST } from "./dates";

describe("dates", () => {
  it("addDays crosses month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });

  it("shiftMonth wraps years", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
  });

  it("throughDayFor: past month is full, current month runs to today, future month is empty", () => {
    expect(throughDayFor(2026, 11, "2026-12-10")).toBe(30);
    expect(throughDayFor(2026, 12, "2026-12-10")).toBe(10);
    expect(throughDayFor(2027, 1, "2026-12-10")).toBe(0);
  });

  it("todayIST returns an ISO date", () => {
    expect(todayIST()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
