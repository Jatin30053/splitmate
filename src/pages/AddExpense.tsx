import { useNavigate, useParams } from "react-router-dom";
import { TopBar } from "@/components/layout/TopBar";
import { ExpenseForm } from "@/components/common/ExpenseForm";
import { useAppStore } from "@/store/useAppStore";

export function AddExpense() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const addExpense = useAppStore((s) => s.addExpense);

  if (!groupId) return null;

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Add Expense" showBack />
      <div className="px-4 pt-4">
        <ExpenseForm
          groupId={groupId}
          submitLabel="Add Expense"
          onSubmit={async (payload) => {
            await addExpense(payload);
            navigate(`/groups/${groupId}`, { replace: true });
          }}
        />
      </div>
    </div>
  );
}
