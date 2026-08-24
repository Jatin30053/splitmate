import { useMemo } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import type { Expense, Currency } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/utils/format";

interface MonthlyChartProps {
  expenses: Expense[];
  currency: Currency;
}

export function MonthlyChart({ expenses, currency }: MonthlyChartProps) {
  const data = useMemo(() => {
    const buckets: Record<string, number> = {};
    for (const e of expenses) {
      const key = format(parseISO(e.date), "MMM yy");
      buckets[key] = (buckets[key] ?? 0) + e.amount;
    }
    return Object.entries(buckets)
      .map(([month, total]) => ({ month, total: Math.round(total * 100) / 100 }))
      .slice(-6);
  }, [expenses]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Monthly Spending</CardTitle>
      </CardHeader>
      <CardContent className="pl-0 pr-2">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data}>
            <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              formatter={(value: number) => formatMoney(value, currency)}
              contentStyle={{ borderRadius: 12, fontSize: 12, border: "1px solid hsl(var(--border))" }}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
