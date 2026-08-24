import { useMemo, useState } from "react";
import { Zap, Share2, Users2, Check, Copy } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { calculateEqualSplit } from "@/utils/splitCalculator";
import { formatMoney } from "@/utils/format";
import { CURRENCY_SYMBOLS } from "@/types";
import { cn } from "@/utils/cn";

type Mode = "count" | "members";

export function InstantSplit() {
  const { members, profile } = useAppStore();
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState<Mode>("members");
  const [peopleCount, setPeopleCount] = useState("2");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(["you"]);
  const [copied, setCopied] = useState(false);

  const numericAmount = parseFloat(amount) || 0;
  const symbol = CURRENCY_SYMBOLS[profile.currency];

  const shares = useMemo(() => {
    if (mode === "count") {
      const n = Math.max(1, parseInt(peopleCount) || 1);
      const ids = Array.from({ length: n }, (_, i) => `Person ${i + 1}`);
      return calculateEqualSplit(numericAmount, ids).map((s, i) => ({
        label: ids[i],
        amount: s.amount,
      }));
    }
    return calculateEqualSplit(numericAmount, selectedMemberIds).map((s) => {
      const m = members.find((mm) => mm.id === s.memberId);
      return { label: m?.isYou ? "You" : m?.name ?? "Member", amount: s.amount };
    });
  }, [mode, numericAmount, peopleCount, selectedMemberIds, members]);

  function toggleMember(id: string) {
    setSelectedMemberIds((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  }

  async function handleShare() {
    const text = [
      `SplitMate Instant Split`,
      `Total: ${formatMoney(numericAmount, profile.currency)}`,
      ...shares.map((s) => `${s.label}: ${formatMoney(s.amount, profile.currency)}`),
    ].join("\n");

    if (navigator.share) {
      try {
        await navigator.share({ title: "SplitMate Split", text });
        return;
      } catch {
        /* user cancelled, fall through to copy */
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="animate-fade-in pb-10">
      <TopBar title="Instant Split" />

      <div className="px-4 pt-4">
        <div className="mb-5 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            <p className="text-sm font-medium">No group needed — split and go</p>
          </div>
        </div>

        <div>
          <Label>Bill Amount</Label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{symbol}</span>
            <Input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-8 text-lg font-semibold"
            />
          </div>
        </div>

        <div className="mt-4 flex gap-1.5 rounded-xl bg-secondary p-1">
          <button
            onClick={() => setMode("members")}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-medium",
              mode === "members" ? "bg-card shadow-sm" : "text-muted-foreground"
            )}
          >
            Select Members
          </button>
          <button
            onClick={() => setMode("count")}
            className={cn(
              "flex-1 rounded-lg py-2 text-xs font-medium",
              mode === "count" ? "bg-card shadow-sm" : "text-muted-foreground"
            )}
          >
            Number of People
          </button>
        </div>

        {mode === "count" ? (
          <div className="mt-4">
            <Label>Number of People</Label>
            <Input
              type="number"
              min="1"
              value={peopleCount}
              onChange={(e) => setPeopleCount(e.target.value)}
            />
          </div>
        ) : (
          <div className="mt-4">
            <Label>Who's splitting?</Label>
            <div className="flex flex-col gap-2">
              {members.map((m) => {
                const selected = selectedMemberIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMember(m.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border border-border p-2.5 text-left",
                      selected && "border-primary bg-primary/5"
                    )}
                  >
                    <Avatar initials={m.avatarInitials} color={m.avatarColor} size="sm" />
                    <span className="flex-1 text-sm font-medium">{m.isYou ? "You" : m.name}</span>
                    {selected && <Check className="h-4 w-4 text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {numericAmount > 0 && shares.length > 0 && (
          <Card className="mt-5">
            <CardContent className="pt-5">
              <div className="mb-3 flex items-center gap-2">
                <Users2 className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold">
                  {shares.length} way split · {symbol}
                  {(numericAmount / shares.length).toFixed(2)} each
                </p>
              </div>
              <div className="flex flex-col gap-2">
                {shares.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2">
                    <span className="text-sm">{s.label}</span>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatMoney(s.amount, profile.currency)}
                    </span>
                  </div>
                ))}
              </div>
              <Button className="mt-4 w-full" onClick={handleShare}>
                {copied ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {copied ? "Copied to clipboard" : "Share Result"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
