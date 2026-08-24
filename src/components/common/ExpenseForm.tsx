import { useMemo, useState, type FormEvent } from "react";
import { useAppStore } from "@/store/useAppStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/utils/cn";
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
  type PayerContribution,
  type SplitShare,
  type SplitType,
} from "@/types";
import {
  calculateEqualSplit,
  resolveSplit,
  round2,
  validatePayers,
  validateSplitSum,
} from "@/utils/splitCalculator";
import { CURRENCY_SYMBOLS } from "@/types";
import { AlertCircle } from "lucide-react";

interface ExpenseFormProps {
  groupId: string;
  initial?: Expense;
  submitLabel: string;
  onSubmit: (payload: Omit<Expense, "id" | "createdAt" | "updatedAt">) => void;
}

const SPLIT_TABS: { value: SplitType; label: string }[] = [
  { value: "equal", label: "Equal" },
  { value: "custom", label: "Custom" },
  { value: "percentage", label: "Percentage" },
  { value: "shares", label: "Shares" },
];

export function ExpenseForm({ groupId, initial, submitLabel, onSubmit }: ExpenseFormProps) {
  const { groups, members, profile } = useAppStore();
  const group = groups.find((g) => g.id === groupId);
  const groupMembers = useMemo(
    () => members.filter((m) => group?.memberIds.includes(m.id)),
    [members, group]
  );

  const [description, setDescription] = useState(initial?.description ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState<ExpenseCategory>(initial?.category ?? "Food");
  const [date, setDate] = useState(initial?.date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [receiptNumber, setReceiptNumber] = useState(initial?.receiptNumber ?? "");
  const [includedMembers, setIncludedMembers] = useState<string[]>(
    initial?.shares.map((s) => s.memberId) ?? group?.memberIds ?? []
  );
  const [splitType, setSplitType] = useState<SplitType>(initial?.splitType ?? "equal");

  const [payers, setPayers] = useState<PayerContribution[]>(
    initial?.payers ?? [{ memberId: "you", amount: 0 }]
  );
  const [multiPayer, setMultiPayer] = useState((initial?.payers.length ?? 1) > 1);

  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (initial?.splitType === "custom") {
      initial.shares.forEach((s) => (map[s.memberId] = String(s.amount)));
    }
    return map;
  });
  const [percentages, setPercentages] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (initial?.splitType === "percentage") {
      initial.shares.forEach((s) => (map[s.memberId] = String(s.percentage ?? 0)));
    }
    return map;
  });
  const [shareCounts, setShareCounts] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (initial?.splitType === "shares") {
      initial.shares.forEach((s) => (map[s.memberId] = String(s.shares ?? 1)));
    } else {
      group?.memberIds.forEach((id) => (map[id] = "1"));
    }
    return map;
  });

  const [error, setError] = useState("");

  const numericAmount = parseFloat(amount) || 0;
  const symbol = CURRENCY_SYMBOLS[profile.currency];

  function toggleIncluded(id: string) {
    setIncludedMembers((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  }

  function togglePayer(id: string, checked: boolean) {
    if (checked) {
      setPayers((prev) => [...prev, { memberId: id, amount: 0 }]);
    } else {
      setPayers((prev) => prev.filter((p) => p.memberId !== id));
    }
  }

  function updatePayerAmount(id: string, value: string) {
    setPayers((prev) => prev.map((p) => (p.memberId === id ? { ...p, amount: parseFloat(value) || 0 } : p)));
  }

  function previewShares(): SplitShare[] {
    if (splitType === "equal") return calculateEqualSplit(numericAmount, includedMembers);
    if (splitType === "custom") {
      return resolveSplit("custom", numericAmount, includedMembers, {
        custom: includedMembers.map((id) => ({ memberId: id, amount: parseFloat(customAmounts[id]) || 0 })),
      });
    }
    if (splitType === "percentage") {
      return resolveSplit("percentage", numericAmount, includedMembers, {
        percentage: includedMembers.map((id) => ({ memberId: id, percentage: parseFloat(percentages[id]) || 0 })),
      });
    }
    return resolveSplit("shares", numericAmount, includedMembers, {
      shares: includedMembers.map((id) => ({ memberId: id, shares: parseFloat(shareCounts[id]) || 0 })),
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!description.trim()) return setError("Please enter a description.");
    if (numericAmount <= 0) return setError("Amount must be greater than zero.");
    if (includedMembers.length === 0) return setError("Select at least one member to split with.");

    const finalPayers = multiPayer ? payers.filter((p) => p.amount > 0) : payers;
    if (!multiPayer && finalPayers[0]) finalPayers[0].amount = numericAmount;

    const payerCheck = validatePayers(numericAmount, finalPayers);
    if (!payerCheck.valid) return setError(payerCheck.error!);

    const shares = previewShares();
    const splitCheck = validateSplitSum(numericAmount, shares);
    if (!splitCheck.valid) return setError(splitCheck.error!);
    if (shares.some((s) => s.amount < 0)) return setError("Split amounts cannot be negative.");

    onSubmit({
      groupId,
      description: description.trim(),
      amount: round2(numericAmount),
      currency: profile.currency,
      category,
      date: new Date(date).toISOString(),
      notes: notes.trim() || undefined,
      receiptNumber: receiptNumber.trim() || undefined,
      payers: finalPayers,
      splitType,
      shares,
    });
  }

  if (!group) return null;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <Label>Description</Label>
        <Input placeholder="e.g. Dinner at Cafe Coffee Day" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Amount</Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{symbol}</span>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
        <div>
          <Label>Date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>Category</Label>
          <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Receipt # (optional)</Label>
          <Input placeholder="INV-0012" value={receiptNumber} onChange={(e) => setReceiptNumber(e.target.value)} />
        </div>
      </div>

      <div>
        <Label>Notes (optional)</Label>
        <Textarea placeholder="Add a note..." value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {/* Payers */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <Label className="mb-0">Paid By</Label>
          <button
            type="button"
            className="text-xs font-medium text-primary"
            onClick={() => {
              setMultiPayer((v) => !v);
              setPayers([{ memberId: "you", amount: 0 }]);
            }}
          >
            {multiPayer ? "Single payer" : "Multiple payers"}
          </button>
        </div>

        {!multiPayer ? (
          <Select
            value={payers[0]?.memberId ?? "you"}
            onChange={(e) => setPayers([{ memberId: e.target.value, amount: numericAmount }])}
          >
            {groupMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.isYou ? "You" : m.name}
              </option>
            ))}
          </Select>
        ) : (
          <div className="flex flex-col gap-2">
            {groupMembers.map((m) => {
              const payer = payers.find((p) => p.memberId === m.id);
              return (
                <div key={m.id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!payer}
                    onChange={(e) => togglePayer(m.id, e.target.checked)}
                    className="h-4 w-4 accent-primary"
                  />
                  <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                  <span className="flex-1 text-sm">{m.isYou ? "You" : m.name}</span>
                  {payer && (
                    <Input
                      type="number"
                      step="0.01"
                      className="h-9 w-24"
                      value={payer.amount || ""}
                      onChange={(e) => updatePayerAmount(m.id, e.target.value)}
                      placeholder="0.00"
                    />
                  )}
                </div>
              );
            })}
            <p className="text-xs text-muted-foreground">
              Total paid: {symbol}
              {round2(payers.reduce((s, p) => s + p.amount, 0))} / {symbol}
              {numericAmount || 0}
            </p>
          </div>
        )}
      </div>

      {/* Split */}
      <div>
        <Label>Split Method</Label>
        <div className="flex gap-1.5 rounded-xl bg-secondary p-1">
          {SPLIT_TABS.map((tab) => (
            <button
              type="button"
              key={tab.value}
              onClick={() => setSplitType(tab.value)}
              className={cn(
                "flex-1 rounded-lg py-2 text-xs font-medium transition-colors",
                splitType === tab.value ? "bg-card shadow-sm" : "text-muted-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {groupMembers.map((m) => {
            const included = includedMembers.includes(m.id);
            return (
              <div key={m.id} className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={included}
                  onChange={() => toggleIncluded(m.id)}
                  className="h-4 w-4 accent-primary"
                />
                <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                <span className="flex-1 text-sm">{m.isYou ? "You" : m.name}</span>
                {included && splitType === "custom" && (
                  <div className="relative w-24">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      {symbol}
                    </span>
                    <Input
                      type="number"
                      step="0.01"
                      className="h-9 pl-6"
                      value={customAmounts[m.id] ?? ""}
                      onChange={(e) => setCustomAmounts((p) => ({ ...p, [m.id]: e.target.value }))}
                    />
                  </div>
                )}
                {included && splitType === "percentage" && (
                  <div className="relative w-20">
                    <Input
                      type="number"
                      step="0.1"
                      className="h-9 pr-6"
                      value={percentages[m.id] ?? ""}
                      onChange={(e) => setPercentages((p) => ({ ...p, [m.id]: e.target.value }))}
                    />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                  </div>
                )}
                {included && splitType === "shares" && (
                  <Input
                    type="number"
                    step="1"
                    min="0"
                    className="h-9 w-16"
                    value={shareCounts[m.id] ?? "1"}
                    onChange={(e) => setShareCounts((p) => ({ ...p, [m.id]: e.target.value }))}
                  />
                )}
                {included && splitType === "equal" && numericAmount > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {symbol}
                    {(numericAmount / Math.max(includedMembers.length, 1)).toFixed(2)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
