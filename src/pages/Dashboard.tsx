import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  HandCoins,
  Users,
  Receipt,
  TrendingUp,
  Gauge,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useDashboardMetrics, useBalanceBreakdown } from "@/hooks/useDerivedData";
import { StatCard } from "@/components/common/StatCard";
import { ExpenseRow } from "@/components/common/ExpenseRow";
import { BreakdownDialog, type BreakdownItem } from "@/components/common/BreakdownDialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/utils/format";
import { MonthlyChart } from "@/components/charts/MonthlyChart";
import { CategoryChart } from "@/components/charts/CategoryChart";
import { Avatar } from "@/components/ui/avatar";

type DialogKind = "owe" | "owed" | "paid" | "groups" | null;

export function Dashboard() {
  const navigate = useNavigate();
  const { profile, expenses, groups, members } = useAppStore();
  const metrics = useDashboardMetrics();
  const breakdown = useBalanceBreakdown();
  const [openDialog, setOpenDialog] = useState<DialogKind>(null);

  const recentExpenses = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [expenses]
  );

  function goToGroup(groupId: string) {
    setOpenDialog(null);
    navigate(`/groups/${groupId}`);
  }

  const oweItems: BreakdownItem[] = breakdown.owe.map((b) => ({
    id: b.groupId,
    label: b.groupName,
    amount: b.amount,
    onClick: () => goToGroup(b.groupId),
  }));

  const owedItems: BreakdownItem[] = breakdown.owed.map((b) => ({
    id: b.groupId,
    label: b.groupName,
    amount: b.amount,
    onClick: () => goToGroup(b.groupId),
  }));

  const paidItems: BreakdownItem[] = breakdown.paid.map((b) => ({
    id: b.groupId,
    label: b.groupName,
    amount: b.amount,
    onClick: () => goToGroup(b.groupId),
  }));

  const groupItems: BreakdownItem[] = breakdown.activeGroups.map((g) => ({
    id: g.groupId,
    label: g.groupName,
    sublabel: `${g.memberCount} member${g.memberCount !== 1 ? "s" : ""}`,
    amount: g.totalSpent,
    onClick: () => goToGroup(g.groupId),
  }));

  return (
    <div className="animate-fade-in pb-6">
      <div className="flex items-center justify-between px-4 pt-[calc(env(safe-area-inset-top)+16px)]">
        <div>
          <p className="text-sm text-muted-foreground">Welcome back,</p>
          <h1 className="text-xl font-bold">{profile.name.split(" ")[0]} 👋</h1>
        </div>
        <button onClick={() => navigate("/profile")}>
          <Avatar initials={profile.avatarInitials} color={profile.avatarColor} />
        </button>
      </div>

      <div className="mx-4 mt-4 rounded-3xl bg-gradient-to-br from-indigo-600 to-blue-600 p-5 text-white shadow-lg">
        <p className="text-xs text-white/70">Total Expenses Tracked</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">
          {formatMoney(metrics.totalExpenses, profile.currency)}
        </p>
        <div className="mt-4 flex gap-4">
          <button
            onClick={() => setOpenDialog("owe")}
            className="flex-1 rounded-2xl bg-white/10 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <div className="flex items-center gap-1.5 text-white/70">
              <ArrowDownRight className="h-3.5 w-3.5" />
              <span className="text-xs">You Owe</span>
            </div>
            <p className="mt-1 font-semibold tabular-nums">{formatMoney(metrics.youOwe, profile.currency)}</p>
          </button>
          <button
            onClick={() => setOpenDialog("owed")}
            className="flex-1 rounded-2xl bg-white/10 p-3 text-left transition-transform active:scale-[0.98]"
          >
            <div className="flex items-center gap-1.5 text-white/70">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span className="text-xs">You Are Owed</span>
            </div>
            <p className="mt-1 font-semibold tabular-nums">{formatMoney(metrics.youAreOwed, profile.currency)}</p>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 px-4">
        <StatCard
          label="You Paid"
          value={formatMoney(metrics.youPaid, profile.currency)}
          icon={<HandCoins className="h-[18px] w-[18px]" />}
          onClick={() => setOpenDialog("paid")}
        />
        <StatCard
          label="Active Groups"
          value={String(metrics.activeGroups)}
          icon={<Users className="h-[18px] w-[18px]" />}
          onClick={() => setOpenDialog("groups")}
        />
        <StatCard
          label="Transactions"
          value={String(metrics.totalTransactions)}
          icon={<Receipt className="h-[18px] w-[18px]" />}
        />
        <StatCard
          label="Largest Expense"
          value={formatMoney(metrics.largestExpense, profile.currency)}
          icon={<TrendingUp className="h-[18px] w-[18px]" />}
        />
      </div>

      <div className="px-4">
        <StatCard
          label="Average Expense"
          value={formatMoney(metrics.averageExpense, profile.currency)}
          icon={<Gauge className="h-[18px] w-[18px]" />}
          className="mt-3 w-full"
        />
      </div>

      {expenses.length > 0 && (
        <>
          <div className="mt-6 px-4">
            <MonthlyChart expenses={expenses} currency={profile.currency} />
          </div>
          <div className="mt-4 px-4">
            <CategoryChart expenses={expenses} currency={profile.currency} />
          </div>
        </>
      )}

      <div className="mt-6 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Recent Activity</h2>
          <button className="text-xs font-medium text-primary" onClick={() => navigate("/activity")}>
            See all
          </button>
        </div>
        {recentExpenses.length === 0 ? (
          <EmptyState
            icon={<Wallet className="h-9 w-9" />}
            title="No expenses yet"
            description="Add your first expense or create a group to start splitting bills."
            action={
              <Button onClick={() => navigate("/groups/new")}>
                <Users className="h-4 w-4" /> Create a Group
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {recentExpenses.map((e) => {
              const group = groups.find((g) => g.id === e.groupId);
              return (
                <ExpenseRow
                  key={e.id}
                  expense={e}
                  currency={profile.currency}
                  subtitle={group ? group.name : "Instant Split"}
                />
              );
            })}
          </div>
        )}
      </div>

      {members.length > 0 && groups.length === 0 && (
        <div className="px-4 mt-6">
          <Button className="w-full" onClick={() => navigate("/instant-split")}>
            Try Instant Split
          </Button>
        </div>
      )}

      <BreakdownDialog
        open={openDialog === "owe"}
        onClose={() => setOpenDialog(null)}
        title="You Owe"
        items={oweItems}
        currency={profile.currency}
        emptyMessage="You don't owe anyone right now"
        amountTone="negative"
      />
      <BreakdownDialog
        open={openDialog === "owed"}
        onClose={() => setOpenDialog(null)}
        title="You Are Owed"
        items={owedItems}
        currency={profile.currency}
        emptyMessage="No one owes you right now"
        amountTone="positive"
      />
      <BreakdownDialog
        open={openDialog === "paid"}
        onClose={() => setOpenDialog(null)}
        title="You Paid, By Group"
        items={paidItems}
        currency={profile.currency}
        emptyMessage="You haven't paid for anything yet"
      />
      <BreakdownDialog
        open={openDialog === "groups"}
        onClose={() => setOpenDialog(null)}
        title="Active Groups"
        items={groupItems}
        currency={profile.currency}
        emptyMessage="No active groups yet"
      />
    </div>
  );
}
