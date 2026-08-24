import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Expense, Member, Currency } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/utils/format";

interface MemberContributionChartProps {
  expenses: Expense[];
  members: Member[];
  currency: Currency;
}

export function MemberContributionChart({ expenses, members, currency }: MemberContributionChartProps) {
  const data = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const e of expenses) {
      for (const p of e.payers) {
        totals[p.memberId] = (totals[p.memberId] ?? 0) + p.amount;
      }
    }
    return members
      .filter((m) => totals[m.id] > 0)
      .map((m) => ({
        name: m.isYou ? "You" : m.name.split(" ")[0],
        total: Math.round((totals[m.id] ?? 0) * 100) / 100,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses, members]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Member Contributions</CardTitle>
      </CardHeader>
      <CardContent className="pl-0 pr-2">
        <ResponsiveContainer width="100%" height={Math.max(160, data.length * 40)}>
          <BarChart data={data} layout="vertical" margin={{ left: 8 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={64} />
            <Tooltip
              formatter={(value: number) => formatMoney(value, currency)}
              contentStyle={{ borderRadius: 12, fontSize: 12, border: "1px solid hsl(var(--border))" }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
