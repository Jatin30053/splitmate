import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ArrowRight, Scale, PartyPopper, Check } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useGroupBalances } from "@/hooks/useDerivedData";
import { TopBar } from "@/components/layout/TopBar";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { simplifyDebts } from "@/utils/settlementEngine";
import { formatMoney } from "@/utils/format";

export function Settlement() {
  const { groupId } = useParams();
  const { groups, members, settlements, profile, recordSettlements, markSettled } = useAppStore();
  const group = groups.find((g) => g.id === groupId);
  const balances = useGroupBalances(groupId);
  const [recorded, setRecorded] = useState(false);

  const transactions = useMemo(() => {
    if (!groupId) return [];
    return simplifyDebts(balances, groupId);
  }, [balances, groupId]);

  const existingPending = settlements.filter((s) => s.groupId === groupId && !s.settled);
  const displayTransactions = existingPending.length > 0 ? existingPending : transactions;

  if (!group) return null;

  const memberById = (id: string) => members.find((m) => m.id === id);

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Settle Up" showBack />

      <div className="px-4 pt-4">
        <div className="mb-5 flex items-center gap-2 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-4 text-white">
          <Scale className="h-5 w-5" />
          <p className="text-sm font-medium">
            Optimized to {displayTransactions.length} transaction{displayTransactions.length !== 1 ? "s" : ""} — minimum possible
          </p>
        </div>

        {displayTransactions.length === 0 ? (
          <EmptyState
            icon={<PartyPopper className="h-9 w-9" />}
            title="All settled up!"
            description="Everyone in this group is even. No payments needed."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {displayTransactions.map((t) => {
              const from = memberById(t.fromMemberId);
              const to = memberById(t.toMemberId);
              if (!from || !to) return null;
              return (
                <div key={t.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <Avatar initials={from.avatarInitials} color={from.avatarColor} size="sm" />
                    <span className="text-sm font-medium">{from.isYou ? "You" : from.name}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <Avatar initials={to.avatarInitials} color={to.avatarColor} size="sm" />
                    <span className="text-sm font-medium">{to.isYou ? "You" : to.name}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-bold tabular-nums">{formatMoney(t.amount, profile.currency)}</span>
                    {t.settled ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-success">
                        <Check className="h-3.5 w-3.5" /> Settled
                      </span>
                    ) : existingPending.length > 0 ? (
                      <Button size="sm" variant="outline" onClick={() => markSettled(t.id)}>
                        Mark as Settled
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {existingPending.length === 0 && !recorded && (
              <Button
                className="mt-2"
                onClick={async () => {
                  await recordSettlements(transactions);
                  setRecorded(true);
                }}
              >
                Confirm & Track These Settlements
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
