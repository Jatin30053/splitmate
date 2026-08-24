import { describe, it, expect } from "vitest";
import {
  calculateEqualSplit,
  calculatePercentageSplit,
  calculateSharesSplit,
  validateSplitSum,
  validatePayers,
  round2,
} from "../splitCalculator";

describe("calculateEqualSplit", () => {
  it("splits evenly when amount divides cleanly", () => {
    const shares = calculateEqualSplit(300, ["a", "b", "c"]);
    expect(shares).toEqual([
      { memberId: "a", amount: 100 },
      { memberId: "b", amount: 100 },
      { memberId: "c", amount: 100 },
    ]);
  });

  it("distributes remainder cents so the total reconciles exactly", () => {
    const shares = calculateEqualSplit(100, ["a", "b", "c"]);
    const total = round2(shares.reduce((s, sh) => s + sh.amount, 0));
    expect(total).toBe(100);
  });

  it("returns an empty array for no members", () => {
    expect(calculateEqualSplit(100, [])).toEqual([]);
  });
});

describe("calculatePercentageSplit", () => {
  it("splits according to given percentages", () => {
    const shares = calculatePercentageSplit(1000, [
      { memberId: "a", percentage: 25 },
      { memberId: "b", percentage: 75 },
    ]);
    expect(shares[0].amount).toBe(250);
    expect(shares[1].amount).toBe(750);
  });
});

describe("calculateSharesSplit", () => {
  it("splits proportionally to share counts", () => {
    const shares = calculateSharesSplit(300, [
      { memberId: "a", shares: 1 },
      { memberId: "b", shares: 2 },
    ]);
    expect(shares[0].amount).toBe(100);
    expect(shares[1].amount).toBe(200);
  });

  it("handles zero total shares gracefully", () => {
    const shares = calculateSharesSplit(300, [{ memberId: "a", shares: 0 }]);
    expect(shares[0].amount).toBe(0);
  });
});

describe("validateSplitSum", () => {
  it("passes when shares sum to the bill amount", () => {
    const result = validateSplitSum(100, [
      { memberId: "a", amount: 50 },
      { memberId: "b", amount: 50 },
    ]);
    expect(result.valid).toBe(true);
  });

  it("fails when shares do not sum to the bill amount", () => {
    const result = validateSplitSum(100, [
      { memberId: "a", amount: 40 },
      { memberId: "b", amount: 50 },
    ]);
    expect(result.valid).toBe(false);
  });
});

describe("validatePayers", () => {
  it("fails with no payers", () => {
    expect(validatePayers(100, []).valid).toBe(false);
  });

  it("fails when payer total does not match bill amount", () => {
    expect(validatePayers(100, [{ memberId: "a", amount: 60 }]).valid).toBe(false);
  });

  it("passes when multiple payers sum correctly", () => {
    const result = validatePayers(100, [
      { memberId: "a", amount: 40 },
      { memberId: "b", amount: 60 },
    ]);
    expect(result.valid).toBe(true);
  });

  it("fails on negative contribution", () => {
    const result = validatePayers(100, [{ memberId: "a", amount: -10 }]);
    expect(result.valid).toBe(false);
  });
});
