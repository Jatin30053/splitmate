import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { MonthlyChart } from "@/components/charts/MonthlyChart";
import { CategoryChart } from "@/components/charts/CategoryChart";
import { MemberContributionChart } from "@/components/charts/MemberContributionChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { GROUP_ICON_MAP } from "@/utils/iconMap";
import { formatMoney } from "@/utils/format";
import { round2 } from "@/utils/splitCalculator";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3 } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { format, parseISO, startOfWeek } from "date-fns";

export function Analytics() {
  const { expenses, groups, members, profile } = useAppStore();

  const weeklyData = useMemo(() => {
    const buckets: Record<string, number> = {};
    for (const e of expenses) {
      const weekStart = format(startOfWeek(parseISO(e.date)), "d MMM");
      buckets[weekStart] = (buckets[weekStart] ?? 0) + e.amount;
    }
    return Object.entries(buckets)
      .map(([week, total]) => ({ week, total: Math.round(total * 100) / 100 }))
      .slice(-8);
  }, [expenses]);

  const topGroups = useMemo(() => {
    const totals = groups.map((g) => ({
      group: g,
      total: round2(expenses.filter((e) => e.groupId === g.id).reduce((s, e) => s + e.amount, 0)),
    }));
    return totals.sort((a, b) => b.total - a.total).slice(0, 5);
  }, [groups, expenses]);

  const topMembers = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const e of expenses) {
      for (const p of e.payers) totals[p.memberId] = round2((totals[p.memberId] ?? 0) + p.amount);
    }
    return members
      .map((m) => ({ member: m, total: totals[m.id] ?? 0 }))
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [members, expenses]);

  const largestExpense = useMemo(
    () => [...expenses].sort((a, b) => b.amount - a.amount)[0],
    [expenses]
  );

  if (expenses.length === 0) {
    return (
      <div className="animate-fade-in pb-6">
        <TopBar title="Analytics" />
        <EmptyState
          icon={<BarChart3 className="h-9 w-9" />}
          title="No data yet"
          description="Add some expenses to see analytics and spending insights."
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-6">
      <TopBar title="Analytics" />

      <div className="flex flex-col gap-4 px-4 pt-4">
        <MonthlyChart expenses={expenses} currency={profile.currency} />

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Weekly Spending</CardTitle>
          </CardHeader>
          <CardContent className="pl-0 pr-2">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={weeklyData}>
                <XAxis dataKey="week" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  formatter={(value: number) => formatMoney(value, profile.currency)}
                  contentStyle={{ borderRadius: 12, fontSize: 12, border: "1px solid hsl(var(--border))" }}
                />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <CategoryChart expenses={expenses} currency={profile.currency} />
        <MemberContributionChart expenses={expenses} members={members} currency={profile.currency} />

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Groups</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {topGroups.map(({ group, total }) => {
              const Icon = GROUP_ICON_MAP[group.icon];
              return (
                <div key={group.id} className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: group.color }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>
                  <span className="flex-1 text-sm font-medium">{group.name}</span>
                  <span className="text-sm font-semibold tabular-nums">{formatMoney(total, profile.currency)}</span>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Top Members</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            {topMembers.map(({ member, total }) => (
              <div key={member.id} className="flex items-center gap-3">
                <Avatar initials={member.avatarInitials} color={member.avatarColor} size="sm" />
                <span className="flex-1 text-sm font-medium">{member.isYou ? "You" : member.name}</span>
                <span className="text-sm font-semibold tabular-nums">{formatMoney(total, profile.currency)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {largestExpense && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Largest Expense</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-medium">{largestExpense.description}</p>
              <p className="text-2xl font-bold tabular-nums">{formatMoney(largestExpense.amount, profile.currency)}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
