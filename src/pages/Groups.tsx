import { useMemo, useState } from "react";
import { Users, Search } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { GroupCard } from "@/components/common/GroupCard";
import { Fab } from "@/components/common/Fab";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { calculateBalances } from "@/utils/settlementEngine";
import { round2 } from "@/utils/splitCalculator";

export function Groups() {
  const { groups, expenses, settlements, profile } = useAppStore();
  const [query, setQuery] = useState("");

  const filteredGroups = useMemo(
    () => groups.filter((g) => g.name.toLowerCase().includes(query.toLowerCase()) && !g.archived),
    [groups, query]
  );

  return (
    <div className="animate-fade-in pb-6">
      <TopBar title="Groups" />
      <div className="px-4 pt-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search groups..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 px-4">
        {filteredGroups.length === 0 ? (
          <EmptyState
            icon={<Users className="h-9 w-9" />}
            title={groups.length === 0 ? "No groups yet" : "No matches"}
            description={
              groups.length === 0
                ? "Create a group to start splitting bills with roommates, trip buddies, or classmates."
                : "Try a different search term."
            }
          />
        ) : (
          filteredGroups.map((group) => {
            const groupExpenses = expenses.filter((e) => e.groupId === group.id);
            const totalSpent = round2(groupExpenses.reduce((s, e) => s + e.amount, 0));
            const groupSettlements = settlements.filter((s) => s.groupId === group.id);
            const balances = calculateBalances(groupExpenses, group.memberIds, groupSettlements);
            const yourBalance = balances.find((b) => b.memberId === "you")?.net ?? 0;
            return (
              <GroupCard
                key={group.id}
                group={group}
                memberCount={group.memberIds.length}
                totalSpent={totalSpent}
                yourBalance={yourBalance}
                currency={profile.currency}
              />
            );
          })
        )}
      </div>

      <Fab to="/groups/new" label="Create group" />
    </div>
  );
}
