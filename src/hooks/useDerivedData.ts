import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { calculateBalances } from "@/utils/settlementEngine";
import { round2 } from "@/utils/splitCalculator";
import type { Balance, Expense } from "@/types";

const YOU_ID = "you";

export function useGroupBalances(groupId: string | undefined): Balance[] {
  const { groups, expenses, settlements } = useAppStore();
  return useMemo(() => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return [];
    const groupExpenses = expenses.filter((e) => e.groupId === groupId);
    const groupSettlements = settlements.filter((s) => s.groupId === groupId);
    return calculateBalances(groupExpenses, group.memberIds, groupSettlements);
  }, [groups, expenses, settlements, groupId]);
}

export function useGroupExpenses(groupId: string | undefined): Expense[] {
  const expenses = useAppStore((s) => s.expenses);
  return useMemo(
    () =>
      expenses
        .filter((e) => e.groupId === groupId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [expenses, groupId]
  );
}

export function useDashboardMetrics() {
  const { groups, expenses, settlements } = useAppStore();

  return useMemo(() => {
    let totalExpenses = 0;
    let youPaid = 0;
    let youOwe = 0;
    let youAreOwed = 0;

    for (const expense of expenses) {
      totalExpenses = round2(totalExpenses + expense.amount);
      const yourPayment = expense.payers.find((p) => p.memberId === YOU_ID);
      if (yourPayment) youPaid = round2(youPaid + yourPayment.amount);
    }

    for (const group of groups) {
      const groupExpenses = expenses.filter((e) => e.groupId === group.id);
      const groupSettlements = settlements.filter((s) => s.groupId === group.id);
      const balances = calculateBalances(groupExpenses, group.memberIds, groupSettlements);
      const yours = balances.find((b) => b.memberId === YOU_ID);
      if (yours) {
        if (yours.net > 0.01) youAreOwed = round2(youAreOwed + yours.net);
        if (yours.net < -0.01) youOwe = round2(youOwe + Math.abs(yours.net));
      }
    }

    const activeGroups = groups.filter((g) => !g.archived).length;
    const largestExpense = expenses.reduce((max, e) => (e.amount > max ? e.amount : max), 0);
    const averageExpense = expenses.length > 0 ? round2(totalExpenses / expenses.length) : 0;

    return {
      totalExpenses,
      youPaid,
      youOwe,
      youAreOwed,
      activeGroups,
      totalTransactions: expenses.length,
      largestExpense,
      averageExpense,
    };
  }, [groups, expenses, settlements]);
}

export function useGroupTotalSpent(groupId: string): number {
  const expenses = useAppStore((s) => s.expenses);
  return useMemo(
    () => round2(expenses.filter((e) => e.groupId === groupId).reduce((sum, e) => sum + e.amount, 0)),
    [expenses, groupId]
  );
}

export function useYourBalanceInGroup(groupId: string): number {
  const balances = useGroupBalances(groupId);
  return useMemo(() => balances.find((b) => b.memberId === YOU_ID)?.net ?? 0, [balances]);
}

export interface GroupBreakdownItem {
  groupId: string;
  groupName: string;
  amount: number;
}

export interface ActiveGroupItem {
  groupId: string;
  groupName: string;
  memberCount: number;
  totalSpent: number;
}

export function useBalanceBreakdown(): {
  owe: GroupBreakdownItem[];
  owed: GroupBreakdownItem[];
  paid: GroupBreakdownItem[];
  activeGroups: ActiveGroupItem[];
} {
  const { groups, expenses, settlements } = useAppStore();

  return useMemo(() => {
    const owe: GroupBreakdownItem[] = [];
    const owed: GroupBreakdownItem[] = [];
    const paid: GroupBreakdownItem[] = [];
    const activeGroups: ActiveGroupItem[] = [];

    for (const group of groups) {
      if (group.archived) continue;
      const groupExpenses = expenses.filter((e) => e.groupId === group.id);
      const groupSettlements = settlements.filter((s) => s.groupId === group.id);
      const balances = calculateBalances(groupExpenses, group.memberIds, groupSettlements);
      const yours = balances.find((b) => b.memberId === YOU_ID);

      if (yours) {
        if (yours.net < -0.01) {
          owe.push({ groupId: group.id, groupName: group.name, amount: round2(Math.abs(yours.net)) });
        }
        if (yours.net > 0.01) {
          owed.push({ groupId: group.id, groupName: group.name, amount: round2(yours.net) });
        }
      }

      const yourPaidTotal = round2(
        groupExpenses.reduce((sum, e) => {
          const p = e.payers.find((pp) => pp.memberId === YOU_ID);
          return sum + (p?.amount ?? 0);
        }, 0)
      );
      if (yourPaidTotal > 0.01) {
        paid.push({ groupId: group.id, groupName: group.name, amount: yourPaidTotal });
      }

      const totalSpent = round2(groupExpenses.reduce((sum, e) => sum + e.amount, 0));
      activeGroups.push({
        groupId: group.id,
        groupName: group.name,
        memberCount: group.memberIds.length,
        totalSpent,
      });
    }

    owe.sort((a, b) => b.amount - a.amount);
    owed.sort((a, b) => b.amount - a.amount);
    paid.sort((a, b) => b.amount - a.amount);
    activeGroups.sort((a, b) => b.totalSpent - a.totalSpent);

    return { owe, owed, paid, activeGroups };
  }, [groups, expenses, settlements]);
}
