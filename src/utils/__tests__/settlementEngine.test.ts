import { describe, it, expect } from "vitest";
import { calculateBalances, simplifyDebts } from "../settlementEngine";
import type { Expense } from "@/types";

function makeExpense(overrides: Partial<Expense>): Expense {
  return {
    id: "e1",
    groupId: "g1",
    description: "Test",
    amount: 300,
    currency: "INR",
    category: "Food",
    date: new Date().toISOString(),
    payers: [{ memberId: "a", amount: 300 }],
    splitType: "equal",
    shares: [
      { memberId: "a", amount: 100 },
      { memberId: "b", amount: 100 },
      { memberId: "c", amount: 100 },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("calculateBalances", () => {
  it("computes net balance correctly for a single payer expense", () => {
    const expense = makeExpense({});
    const balances = calculateBalances([expense], ["a", "b", "c"]);

    const a = balances.find((b) => b.memberId === "a")!;
    const b = balances.find((b) => b.memberId === "b")!;
    const c = balances.find((b) => b.memberId === "c")!;

    expect(a.net).toBe(200); // paid 300, owes 100
    expect(b.net).toBe(-100); // paid 0, owes 100
    expect(c.net).toBe(-100);
  });

  it("nets to zero across all members", () => {
    const expense = makeExpense({});
    const balances = calculateBalances([expense], ["a", "b", "c"]);
    const total = balances.reduce((s, b) => s + b.net, 0);
    expect(Math.abs(total)).toBeLessThan(0.01);
  });

  it("handles multiple expenses across different payers", () => {
    const e1 = makeExpense({ id: "e1", payers: [{ memberId: "a", amount: 300 }] });
    const e2 = makeExpense({
      id: "e2",
      payers: [{ memberId: "b", amount: 300 }],
      shares: [
        { memberId: "a", amount: 100 },
        { memberId: "b", amount: 100 },
        { memberId: "c", amount: 100 },
      ],
    });
    const balances = calculateBalances([e1, e2], ["a", "b", "c"]);
    const a = balances.find((b) => b.memberId === "a")!;
    const b = balances.find((b) => b.memberId === "b")!;
    const c = balances.find((b) => b.memberId === "c")!;
    expect(a.net).toBe(100); // paid 300, owes 200
    expect(b.net).toBe(100); // paid 300, owes 200
    expect(c.net).toBe(-200); // paid 0, owes 200
  });
});

describe("simplifyDebts", () => {
  it("produces zero transactions when everyone is settled", () => {
    const balances = [
      { memberId: "a", paid: 100, owed: 100, net: 0 },
      { memberId: "b", paid: 100, owed: 100, net: 0 },
    ];
    expect(simplifyDebts(balances, "g1")).toHaveLength(0);
  });

  it("produces a single transaction for a simple two-person debt", () => {
    const balances = [
      { memberId: "a", paid: 200, owed: 100, net: 100 },
      { memberId: "b", paid: 0, owed: 100, net: -100 },
    ];
    const txns = simplifyDebts(balances, "g1");
    expect(txns).toHaveLength(1);
    expect(txns[0].fromMemberId).toBe("b");
    expect(txns[0].toMemberId).toBe("a");
    expect(txns[0].amount).toBe(100);
  });

  it("minimizes transactions for a three-person chain (2 transactions, not 3)", () => {
    // a owes 100, b is owed 50, c is owed 50 -- naive chain would need 2, so does optimal
    const balances = [
      { memberId: "a", paid: 0, owed: 100, net: -100 },
      { memberId: "b", paid: 150, owed: 100, net: 50 },
      { memberId: "c", paid: 150, owed: 100, net: 50 },
    ];
    const txns = simplifyDebts(balances, "g1");
    expect(txns.length).toBeLessThanOrEqual(2);
    const totalSettled = txns.reduce((s, t) => s + t.amount, 0);
    expect(totalSettled).toBe(100);
  });

  it("every generated transaction has a positive amount", () => {
    const balances = [
      { memberId: "a", paid: 500, owed: 100, net: 400 },
      { memberId: "b", paid: 0, owed: 200, net: -200 },
      { memberId: "c", paid: 0, owed: 200, net: -200 },
    ];
    const txns = simplifyDebts(balances, "g1");
    txns.forEach((t) => expect(t.amount).toBeGreaterThan(0));
  });
});
