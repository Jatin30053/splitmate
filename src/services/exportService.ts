import type { Expense, Member, Group } from "@/types";

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportExpensesToCSV(expenses: Expense[], groups: Group[], members: Member[]): void {
  const groupName = (id: string | null) => groups.find((g) => g.id === id)?.name ?? "Instant Split";
  const memberName = (id: string) => members.find((m) => m.id === id)?.name ?? id;

  const headers = [
    "Date",
    "Description",
    "Group",
    "Category",
    "Amount",
    "Currency",
    "Payers",
    "Split Type",
    "Shares",
    "Notes",
    "Receipt Number",
  ];

  const rows = expenses.map((e) => [
    e.date.slice(0, 10),
    e.description,
    groupName(e.groupId),
    e.category,
    e.amount.toFixed(2),
    e.currency,
    e.payers.map((p) => `${memberName(p.memberId)}: ${p.amount.toFixed(2)}`).join("; "),
    e.splitType,
    e.shares.map((s) => `${memberName(s.memberId)}: ${s.amount.toFixed(2)}`).join("; "),
    e.notes ?? "",
    e.receiptNumber ?? "",
  ]);

  const csv = [headers, ...rows].map((row) => row.map((cell) => csvEscape(String(cell))).join(",")).join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `splitmate-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
