import { ChevronRight, PartyPopper } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/utils/format";
import type { Currency } from "@/types";

export interface BreakdownItem {
  id: string;
  label: string;
  sublabel?: string;
  amount?: number;
  onClick?: () => void;
}

interface BreakdownDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  items: BreakdownItem[];
  currency: Currency;
  emptyMessage: string;
  amountTone?: "positive" | "negative" | "neutral";
}

export function BreakdownDialog({
  open,
  onClose,
  title,
  items,
  currency,
  emptyMessage,
  amountTone = "neutral",
}: BreakdownDialogProps) {
  const toneClass =
    amountTone === "positive" ? "text-success" : amountTone === "negative" ? "text-destructive" : "text-foreground";

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {items.length === 0 ? (
        <EmptyState
          icon={<PartyPopper className="h-8 w-8" />}
          title={emptyMessage}
          className="py-8"
        />
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              disabled={!item.onClick}
              className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left transition-transform active:scale-[0.98] disabled:active:scale-100"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.label}</p>
                {item.sublabel && <p className="truncate text-xs text-muted-foreground">{item.sublabel}</p>}
              </div>
              {item.amount !== undefined && (
                <span className={`shrink-0 text-sm font-semibold tabular-nums ${toneClass}`}>
                  {formatMoney(item.amount, currency)}
                </span>
              )}
              {item.onClick && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
            </button>
          ))}
        </div>
      )}
    </Dialog>
  );
}
