import type { SplitShare, SplitType, PayerContribution } from "@/types";

/** Round to 2 decimals safely, avoiding floating point drift. */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Distribute `amount` equally among memberIds, assigning any leftover
 * paise/cents to the first N members so the total always reconciles exactly.
 */
export function calculateEqualSplit(amount: number, memberIds: string[]): SplitShare[] {
  if (memberIds.length === 0) return [];
  const base = Math.floor((amount / memberIds.length) * 100) / 100;
  let allocated = round2(base * memberIds.length);
  let remainder = round2(amount - allocated);

  return memberIds.map((memberId, idx) => {
    let share = base;
    // distribute the remaining cents one-by-one to keep sum exact
    const cents = Math.round(remainder * 100);
    if (idx < Math.abs(cents)) {
      share = round2(share + (cents > 0 ? 0.01 : -0.01));
    }
    return { memberId, amount: round2(share) };
  });
}

export function calculateCustomSplit(
  amount: number,
  entries: { memberId: string; amount: number }[]
): SplitShare[] {
  return entries.map((e) => ({ memberId: e.memberId, amount: round2(e.amount) }));
}

export function calculatePercentageSplit(
  amount: number,
  entries: { memberId: string; percentage: number }[]
): SplitShare[] {
  return entries.map((e) => ({
    memberId: e.memberId,
    percentage: e.percentage,
    amount: round2((amount * e.percentage) / 100),
  }));
}

export function calculateSharesSplit(
  amount: number,
  entries: { memberId: string; shares: number }[]
): SplitShare[] {
  const totalShares = entries.reduce((sum, e) => sum + e.shares, 0);
  if (totalShares === 0) return entries.map((e) => ({ memberId: e.memberId, shares: e.shares, amount: 0 }));
  return entries.map((e) => ({
    memberId: e.memberId,
    shares: e.shares,
    amount: round2((amount * e.shares) / totalShares),
  }));
}

export interface SplitValidationResult {
  valid: boolean;
  error?: string;
}

/** Validate that a set of resolved shares actually sums to the bill amount. */
export function validateSplitSum(amount: number, shares: SplitShare[]): SplitValidationResult {
  const sum = round2(shares.reduce((s, sh) => s + sh.amount, 0));
  const diff = Math.abs(round2(amount - sum));
  if (diff > 0.02) {
    return {
      valid: false,
      error: `Split amounts (${sum}) do not add up to the bill total (${amount}). Difference: ${diff}`,
    };
  }
  return { valid: true };
}

export function validatePayers(amount: number, payers: PayerContribution[]): SplitValidationResult {
  if (payers.length === 0) return { valid: false, error: "At least one payer is required." };
  const total = round2(payers.reduce((s, p) => s + p.amount, 0));
  const diff = Math.abs(round2(amount - total));
  if (diff > 0.02) {
    return {
      valid: false,
      error: `Payer contributions (${total}) do not add up to the bill total (${amount}).`,
    };
  }
  if (payers.some((p) => p.amount < 0)) {
    return { valid: false, error: "Payer contributions cannot be negative." };
  }
  return { valid: true };
}

export function resolveSplit(
  splitType: SplitType,
  amount: number,
  memberIds: string[],
  customInput?: {
    custom?: { memberId: string; amount: number }[];
    percentage?: { memberId: string; percentage: number }[];
    shares?: { memberId: string; shares: number }[];
  }
): SplitShare[] {
  switch (splitType) {
    case "equal":
      return calculateEqualSplit(amount, memberIds);
    case "custom":
      return calculateCustomSplit(amount, customInput?.custom ?? []);
    case "percentage":
      return calculatePercentageSplit(amount, customInput?.percentage ?? []);
    case "shares":
      return calculateSharesSplit(amount, customInput?.shares ?? []);
    default:
      return calculateEqualSplit(amount, memberIds);
  }
}
