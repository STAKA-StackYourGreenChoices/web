import { describe, expect, it } from "vitest";
import { checkLines, formatRupees, scoreBand } from "./receipt-check";

describe("receipt check helpers", () => {
  it("bands scores", () => {
    expect(scoreBand(100)).toBe("strong");
    expect(scoreBand(70)).toBe("strong");
    expect(scoreBand(55)).toBe("mixed");
    expect(scoreBand(10)).toBe("weak");
  });

  it("explains each check", () => {
    const lines = checkLines({ status: "DONE", isDuplicate: false, lines: [], brandMatch: true, productMatch: false, dateOk: true }, "Terra", "Tee");
    expect(lines.map((line) => line.ok)).toEqual([true, false, true]);
    expect(lines[1].label).toContain("Tee");
  });

  it("formats paise as rupees", () => {
    expect(formatRupees(398790)).toBe("₹3,987.90");
  });
});
