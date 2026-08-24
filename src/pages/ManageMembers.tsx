import { useState } from "react";
import { Trash2, AlertCircle, Users } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";

export function ManageMembers() {
  const { members, groups, deleteMember } = useAppStore();
  const [target, setTarget] = useState<string | null>(null);
  const [error, setError] = useState("");

  const otherMembers = members.filter((m) => !m.isYou);
  const targetMember = members.find((m) => m.id === target);

  function groupCountFor(memberId: string) {
    return groups.filter((g) => g.memberIds.includes(memberId)).length;
  }

  async function handleConfirmDelete() {
    if (!target) return;
    const result = await deleteMember(target);
    if (!result.success) {
      setError(result.reason ?? "Could not delete this member.");
      return;
    }
    setTarget(null);
    setError("");
  }

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Manage Members" showBack />

      <div className="px-4 pt-4">
        <p className="mb-4 text-xs text-muted-foreground">
          Removing a member takes them out of every group they're part of. If they still have an unsettled
          balance anywhere, you'll need to settle up first before they can be removed.
        </p>

        {otherMembers.length === 0 ? (
          <EmptyState
            icon={<Users className="h-9 w-9" />}
            title="No other members yet"
            description="Members you add to groups will show up here."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {otherMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-sm">
                <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="text-xs text-muted-foreground">
                    In {groupCountFor(m.id)} group{groupCountFor(m.id) !== 1 ? "s" : ""}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setTarget(m.id);
                    setError("");
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-destructive hover:bg-destructive/10"
                  aria-label={`Delete ${m.name}`}
                >
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!target} onClose={() => setTarget(null)} title="Remove Member?">
        <p className="text-sm text-muted-foreground">
          This will remove <span className="font-medium text-foreground">{targetMember?.name}</span> from every
          group they belong to. This cannot be undone.
        </p>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setTarget(null)}>
            Cancel
          </Button>
          <Button variant="destructive" className="flex-1" onClick={handleConfirmDelete}>
            Remove
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
