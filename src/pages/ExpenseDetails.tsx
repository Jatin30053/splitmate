import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Trash2, Copy, AlertTriangle, MoreVertical } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_ICON_MAP } from "@/utils/categoryIconMap";
import { formatDate, formatMoney } from "@/utils/format";

export function ExpenseDetails() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const { expenses, members, groups, profile, deleteExpense, duplicateExpense } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const expense = expenses.find((e) => e.id === expenseId);

  if (!expense) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-background">
        <TopBar title="Expense" showBack />
        <EmptyState icon={<AlertTriangle className="h-9 w-9" />} title="Expense not found" />
      </div>
    );
  }

  const group = groups.find((g) => g.id === expense.groupId);
  const memberById = (id: string) => members.find((m) => m.id === id);
  const CategoryIcon = CATEGORY_ICON_MAP[expense.category];

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar
        title="Expense Details"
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
                    navigate(`/expenses/${expense.id}/edit`);
                  }}
                >
                  <Pencil className="h-4 w-4" /> Edit
                </button>
                <button
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm hover:bg-accent"
                  onClick={async () => {
                    setMenuOpen(false);
                    const copy = await duplicateExpense(expense.id);
                    if (copy) navigate(`/expenses/${copy.id}`, { replace: true });
                  }}
                >
                  <Copy className="h-4 w-4" /> Duplicate
                </button>
                <button
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-accent"
                  onClick={() => {
                    setMenuOpen(false);
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              </div>
            )}
          </div>
        }
      />

      <div className="px-4 pt-4">
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <CategoryIcon className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-semibold">{expense.description}</h2>
          <p className="mt-1 text-3xl font-bold tabular-nums">{formatMoney(expense.amount, expense.currency)}</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant="outline">{expense.category}</Badge>
            <Badge variant="secondary">{formatDate(expense.date)}</Badge>
          </div>
          {group && <p className="mt-2 text-xs text-muted-foreground">in {group.name}</p>}
        </div>

        <div className="mt-5">
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">Paid By</h3>
          <div className="flex flex-col gap-2">
            {expense.payers.map((p) => {
              const m = memberById(p.memberId);
              if (!m) return null;
              return (
                <div key={p.memberId} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                  <span className="flex-1 text-sm font-medium">{m.isYou ? "You" : m.name}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatMoney(p.amount, expense.currency)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5">
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
            Split ({expense.splitType})
          </h3>
          <div className="flex flex-col gap-2">
            {expense.shares.map((s) => {
              const m = memberById(s.memberId);
              if (!m) return null;
              return (
                <div key={s.memberId} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                  <span className="flex-1 text-sm font-medium">{m.isYou ? "You" : m.name}</span>
                  {s.percentage !== undefined && (
                    <span className="text-xs text-muted-foreground">{s.percentage}%</span>
                  )}
                  {s.shares !== undefined && <span className="text-xs text-muted-foreground">{s.shares} shares</span>}
                  <span className="text-sm font-semibold tabular-nums">{formatMoney(s.amount, expense.currency)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {(expense.notes || expense.receiptNumber) && (
          <div className="mt-5 rounded-xl border border-border bg-card p-4">
            {expense.notes && (
              <div className="mb-2">
                <p className="text-xs font-semibold text-muted-foreground">Notes</p>
                <p className="text-sm">{expense.notes}</p>
              </div>
            )}
            {expense.receiptNumber && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Receipt Number</p>
                <p className="text-sm">{expense.receiptNumber}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Expense?">
        <p className="text-sm text-muted-foreground">
          This will permanently delete "{expense.description}". This cannot be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={async () => {
              await deleteExpense(expense.id);
              navigate(expense.groupId ? `/groups/${expense.groupId}` : "/dashboard", { replace: true });
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
