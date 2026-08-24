import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Search, SlidersHorizontal, Receipt } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ExpenseRow } from "@/components/common/ExpenseRow";
import { EmptyState } from "@/components/ui/empty-state";
import { EXPENSE_CATEGORIES } from "@/types";

type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

export function Activity() {
  const { groupId } = useParams();
  const { expenses, groups, members, profile } = useAppStore();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [groupFilter, setGroupFilter] = useState(groupId ?? "All");
  const [memberFilter, setMemberFilter] = useState("All");
  const [sort, setSort] = useState<SortOption>("date-desc");
  const [showFilters, setShowFilters] = useState(false);

  const group = groups.find((g) => g.id === groupId);

  const filtered = useMemo(() => {
    let result = [...expenses];
    if (groupId) result = result.filter((e) => e.groupId === groupId);
    if (!groupId && groupFilter !== "All") result = result.filter((e) => e.groupId === groupFilter);
    if (categoryFilter !== "All") result = result.filter((e) => e.category === categoryFilter);
    if (memberFilter !== "All")
      result = result.filter(
        (e) => e.payers.some((p) => p.memberId === memberFilter) || e.shares.some((s) => s.memberId === memberFilter)
      );
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (e) => e.description.toLowerCase().includes(q) || e.notes?.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      switch (sort) {
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "amount-desc":
          return b.amount - a.amount;
        case "amount-asc":
          return a.amount - b.amount;
        default:
          return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
    });

    return result;
  }, [expenses, groupId, groupFilter, categoryFilter, memberFilter, query, sort]);

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title={group ? `${group.name} Activity` : "Activity"} showBack={!!groupId} />

      <div className="px-4 pt-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search expenses..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-input bg-background"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>

        {showFilters && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-border bg-card p-3 animate-slide-up">
            {!groupId && (
              <Select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
                <option value="All">All Groups</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </Select>
            )}
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
              <option value="All">All Members</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.isYou ? "You" : m.name}
                </option>
              ))}
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value as SortOption)}>
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </Select>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2.5 px-4">
        {filtered.length === 0 ? (
          <EmptyState icon={<Receipt className="h-9 w-9" />} title="No expenses found" description="Try adjusting your filters or search." />
        ) : (
          filtered.map((e) => {
            const g = groups.find((gr) => gr.id === e.groupId);
            return <ExpenseRow key={e.id} expense={e} currency={profile.currency} subtitle={g?.name ?? "Instant Split"} />;
          })
        )}
      </div>
    </div>
  );
}
