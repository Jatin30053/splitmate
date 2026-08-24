import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MoreVertical, Pencil, Trash2, Scale, Receipt, AlertTriangle, Plus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useGroupBalances, useGroupExpenses, useGroupTotalSpent } from "@/hooks/useDerivedData";
import { TopBar } from "@/components/layout/TopBar";
import { ExpenseRow } from "@/components/common/ExpenseRow";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import { GROUP_ICON_MAP } from "@/utils/iconMap";
import { formatMoney } from "@/utils/format";

export function GroupDetails() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { groups, members, profile, deleteGroup } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const group = groups.find((g) => g.id === groupId);
  const expenses = useGroupExpenses(groupId);
  const balances = useGroupBalances(groupId);
  const totalSpent = useGroupTotalSpent(groupId ?? "");

  if (!group) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-background">
        <TopBar title="Group" showBack />
        <EmptyState icon={<AlertTriangle className="h-9 w-9" />} title="Group not found" />
      </div>
    );
  }

  const Icon = GROUP_ICON_MAP[group.icon];
  const groupMembers = members.filter((m) => group.memberIds.includes(m.id));

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-28">
      <TopBar
        title={group.name}
        showBack
        action={
          <div className="relative">
            <button className="rounded-full p-2 hover:bg-accent" onClick={() => setMenuOpen((v) => !v)}>
              <MoreVertical className="h-5 w-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-11 z-20 w-44 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
                <button
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate(`/groups/${group.id}/edit`);
                  }}
                >
                  <Pencil className="h-4 w-4" /> Edit Group
                </button>
                <button
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-accent"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" /> Delete Group
                </button>
              </div>
            )}
          </div>
        }
      />

      <div className="px-4 pt-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white"
            style={{ backgroundColor: group.color }}
          >
            <Icon className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            {group.description && <p className="truncate text-sm text-muted-foreground">{group.description}</p>}
            <p className="mt-0.5 text-lg font-bold tabular-nums">{formatMoney(totalSpent, profile.currency)}</p>
            <p className="text-xs text-muted-foreground">total group spend</p>
          </div>
        </div>

        {/* Member avatars */}
        <div className="mt-3 flex -space-x-2 overflow-hidden">
          {groupMembers.map((m) => (
            <Avatar key={m.id} initials={m.avatarInitials} color={m.avatarColor} size="sm" className="ring-2 ring-background" />
          ))}
        </div>

        {/* Balances */}
        <div className="mt-5">
          <h2 className="mb-2 font-semibold">Balances</h2>
          <div className="flex flex-col gap-2">
            {balances.map((b) => {
              const member = members.find((m) => m.id === b.memberId);
              if (!member) return null;
              const isSettled = Math.abs(b.net) < 0.01;
              return (
                <div key={b.memberId} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <Avatar initials={member.avatarInitials} color={member.avatarColor} size="sm" />
                  <span className="flex-1 text-sm font-medium">{member.isYou ? "You" : member.name}</span>
                  <span
                    className={`text-sm font-semibold tabular-nums ${
                      isSettled ? "text-muted-foreground" : b.net > 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {isSettled
                      ? "Settled"
                      : `${b.net > 0 ? "+" : "-"}${formatMoney(Math.abs(b.net), profile.currency)}`}
                  </span>
                </div>
              );
            })}
          </div>
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() => navigate(`/groups/${group.id}/settlement`)}
          >
            <Scale className="h-4 w-4" /> Settle Up
          </Button>
        </div>

        {/* Expenses */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Expenses ({expenses.length})</h2>
            <button className="text-xs font-medium text-primary" onClick={() => navigate(`/groups/${group.id}/activity`)}>
              View activity
            </button>
          </div>
          {expenses.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-9 w-9" />}
              title="No expenses yet"
              description="Add the first expense for this group."
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {expenses.map((e) => (
                <ExpenseRow key={e.id} expense={e} currency={profile.currency} />
              ))}
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={() => navigate(`/groups/${group.id}/add-expense`)}
        className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 shadow-lg"
        size="lg"
      >
        <Plus className="h-5 w-5" /> Add Expense
      </Button>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Group?">
        <p className="text-sm text-muted-foreground">
          This will permanently delete "{group.name}" and all {expenses.length} associated expenses. This cannot be
          undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={async () => {
              await deleteGroup(group.id);
              navigate("/groups", { replace: true });
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
