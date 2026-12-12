import { describe, expect, it } from "vitest";
import { findOverlap } from "./pauses";

const existing = [{ start: "2026-12-13", end: "2026-12-14" }];

describe("findOverlap", () => {
  it("finds an identical pause", () => {
    expect(findOverlap("2026-12-13", "2026-12-14", existing)).toEqual(existing[0]);
  });

  it("finds a partial overlap that shares one day", () => {
    expect(findOverlap("2026-12-14", "2026-12-15", existing)).toEqual(existing[0]);
  });

  it("finds a new pause that fully contains an existing one", () => {
    expect(findOverlap("2026-12-12", "2026-12-20", existing)).toEqual(existing[0]);
  });

  it("finds a new pause that sits inside an existing one", () => {
    expect(findOverlap("2026-12-13", "2026-12-13", existing)).toEqual(existing[0]);
  });

  it("allows a pause that starts the day after an existing one ends", () => {
    expect(findOverlap("2026-12-15", "2026-12-16", existing)).toBeNull();
  });

  it("allows a pause that ends the day before an existing one starts", () => {
    expect(findOverlap("2026-12-10", "2026-12-12", existing)).toBeNull();
  });

  it("allows anything when there are no pauses", () => {
    expect(findOverlap("2026-12-13", "2026-12-14", [])).toBeNull();
  });
});
