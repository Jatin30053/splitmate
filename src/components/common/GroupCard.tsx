import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import type { Group } from "@/types";
import { GROUP_ICON_MAP } from "@/utils/iconMap";
import { formatMoney } from "@/utils/format";
import type { Currency } from "@/types";

interface GroupCardProps {
  group: Group;
  memberCount: number;
  totalSpent: number;
  yourBalance: number; // positive = owed to you, negative = you owe
  currency: Currency;
}

export function GroupCard({ group, memberCount, totalSpent, yourBalance, currency }: GroupCardProps) {
  const navigate = useNavigate();
  const Icon = GROUP_ICON_MAP[group.icon];

  const balanceLabel =
    Math.abs(yourBalance) < 0.01
      ? "Settled up"
      : yourBalance > 0
      ? `You are owed ${formatMoney(yourBalance, currency)}`
      : `You owe ${formatMoney(Math.abs(yourBalance), currency)}`;

  const balanceColor =
    Math.abs(yourBalance) < 0.01 ? "text-muted-foreground" : yourBalance > 0 ? "text-success" : "text-destructive";

  return (
    <button
      onClick={() => navigate(`/groups/${group.id}`)}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-transform active:scale-[0.98]"
    >
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white"
        style={{ backgroundColor: group.color }}
      >
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{group.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {memberCount} members · {formatMoney(totalSpent, currency)} total
        </p>
        <p className={`mt-0.5 text-xs font-medium ${balanceColor}`}>{balanceLabel}</p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
    </button>
  );
}
