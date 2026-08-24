import { useNavigate, useParams } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { ExpenseForm } from "@/components/common/ExpenseForm";
import { useAppStore } from "@/store/useAppStore";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertTriangle } from "lucide-react";

export function EditExpense() {
  const { expenseId } = useParams();
  const navigate = useNavigate();
  const { expenses, updateExpense } = useAppStore();
  const expense = expenses.find((e) => e.id === expenseId);

  if (!expense || !expense.groupId) {
    return (
      <div className="mx-auto min-h-screen max-w-md bg-background">
        <TopBar title="Edit Expense" showBack />
        <EmptyState icon={<AlertTriangle className="h-9 w-9" />} title="Expense not found" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Edit Expense" showBack />
      <div className="px-4 pt-4">
        <ExpenseForm
          groupId={expense.groupId}
          initial={expense}
          submitLabel="Save Changes"
          onSubmit={async (payload) => {
            await updateExpense(expense.id, payload);
            navigate(`/expenses/${expense.id}`, { replace: true });
          }}
        />
      </div>
    </div>
  );
}
