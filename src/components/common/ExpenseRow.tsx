import { useNavigate } from "react-router-dom";
import type { Expense, Currency } from "@/types";
import { formatMoney, formatDateShort } from "@/utils/format";
import { CATEGORY_ICON_MAP } from "@/utils/categoryIconMap";

interface ExpenseRowProps {
  expense: Expense;
  currency: Currency;
  subtitle?: string;
}

export function ExpenseRow({ expense, currency, subtitle }: ExpenseRowProps) {
  const navigate = useNavigate();
  const Icon = CATEGORY_ICON_MAP[expense.category];

  return (
    <button
      onClick={() => navigate(`/expenses/${expense.id}`)}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3.5 text-left shadow-sm transition-transform active:scale-[0.98]"
    >
      <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{expense.description}</p>
        <p className="truncate text-xs text-muted-foreground">
          {subtitle ?? expense.category} · {formatDateShort(expense.date)}
        </p>
      </div>
      <p className="shrink-0 text-sm font-semibold tabular-nums">{formatMoney(expense.amount, currency)}</p>
    </button>
  );
}
