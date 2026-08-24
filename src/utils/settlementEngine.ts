import type { Balance, Expense, SettlementTransaction } from "@/types";
import { round2 } from "./splitCalculator";
import { v4 as uuidv4 } from "uuid";

export function calculateBalances(
  expenses: Expense[],
  memberIds: string[],
  settlements: SettlementTransaction[] = []
): Balance[] {
  const paid: Record<string, number> = {};
  const owed: Record<string, number> = {};
  memberIds.forEach((id) => {
    paid[id] = 0;
    owed[id] = 0;
  });

  for (const expense of expenses) {
    for (const payer of expense.payers) {
      paid[payer.memberId] = round2((paid[payer.memberId] ?? 0) + payer.amount);
    }
    for (const share of expense.shares) {
      owed[share.memberId] = round2((owed[share.memberId] ?? 0) + share.amount);
    }
  }

  const settledAdjustment: Record<string, number> = {};
  memberIds.forEach((id) => (settledAdjustment[id] = 0));
  for (const s of settlements) {
    if (!s.settled) continue;
    settledAdjustment[s.fromMemberId] = round2((settledAdjustment[s.fromMemberId] ?? 0) + s.amount);
    settledAdjustment[s.toMemberId] = round2((settledAdjustment[s.toMemberId] ?? 0) - s.amount);
  }

  return memberIds.map((id) => ({
    memberId: id,
    paid: round2(paid[id] ?? 0),
    owed: round2(owed[id] ?? 0),
    net: round2((paid[id] ?? 0) - (owed[id] ?? 0) + (settledAdjustment[id] ?? 0)),
  }));
}

export function simplifyDebts(balances: Balance[], groupId: string): SettlementTransaction[] {
  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ id: b.memberId, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ id: b.memberId, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transactions: SettlementTransaction[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const settled = Math.min(creditor.amount, debtor.amount);

    if (settled > 0.01) {
      transactions.push({
        id: uuidv4(),
        groupId,
        fromMemberId: debtor.id,
        toMemberId: creditor.id,
        amount: round2(settled),
        settled: false,
        createdAt: new Date().toISOString(),
      });
    }

    creditor.amount = round2(creditor.amount - settled);
    debtor.amount = round2(debtor.amount - settled);

    if (creditor.amount <= 0.01) ci++;
    if (debtor.amount <= 0.01) di++;
  }

  return transactions;
}
