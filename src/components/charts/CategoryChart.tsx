import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from "recharts";
import type { Expense, Currency } from "@/types";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CATEGORY_COLORS } from "@/utils/categoryIconMap";
import { formatMoney } from "@/utils/format";

interface CategoryChartProps {
  expenses: Expense[];
  currency: Currency;
}

export function CategoryChart({ expenses, currency }: CategoryChartProps) {
  const data = useMemo(() => {
    const buckets: Record<string, number> = {};
    for (const e of expenses) {
      buckets[e.category] = (buckets[e.category] ?? 0) + e.amount;
    }
    return Object.entries(buckets)
      .map(([category, total]) => ({ name: category, value: Math.round(total * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Spending by Category</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => formatMoney(value, currency)} />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              wrapperStyle={{ fontSize: 11 }}
              iconSize={8}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
