import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Settings as SettingsIcon, Check, Pencil, Users } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Avatar } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboardMetrics } from "@/hooks/useDerivedData";
import { formatMoney, initialsFromName, colorFromString } from "@/utils/format";
import type { Currency } from "@/types";

const CURRENCIES: Currency[] = ["INR", "USD", "EUR", "GBP", "AED"];

export function Profile() {
  const navigate = useNavigate();
  const { profile, updateProfile, groups } = useAppStore();
  const metrics = useDashboardMetrics();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(profile);

  function save() {
    const name = form.name.trim() || "You";
    const updated = {
      ...form,
      name,
      avatarInitials: initialsFromName(name),
      avatarColor: colorFromString(name),
    };
    updateProfile(updated);
    setForm(updated);
    setEditing(false);
  }

  return (
    <div className="animate-fade-in pb-6">
      <TopBar
        title="Profile"
        action={
          <button className="rounded-full p-2 hover:bg-accent" onClick={() => navigate("/settings")}>
            <SettingsIcon className="h-5 w-5" />
          </button>
        }
      />

      <div className="px-4 pt-4">
        <div className="flex flex-col items-center rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
          <Avatar initials={profile.avatarInitials} color={profile.avatarColor} size="lg" />
          <h2 className="mt-3 text-lg font-bold">{profile.name}</h2>
          <p className="text-sm text-muted-foreground">
            {profile.course} · {profile.college}
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => setEditing((v) => !v)}>
            {editing ? "Cancel" : <><Pencil className="h-3.5 w-3.5" /> Edit Profile</>}
          </Button>
        </div>

        {editing ? (
          <Card className="mt-4">
            <CardContent className="flex flex-col gap-4 pt-5">
              <div>
                <Label>Name</Label>
                <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
              </div>
              <div>
                <Label>College</Label>
                <Input value={form.college} onChange={(e) => setForm((f) => ({ ...f, college: e.target.value }))} />
              </div>
              <div>
                <Label>Course</Label>
                <Input value={form.course} onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))} />
              </div>
              <div>
                <Label>Currency</Label>
                <Select
                  value={form.currency}
                  onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value as Currency }))}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <Button onClick={save}>
                <Check className="h-4 w-4" /> Save Changes
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Active Groups</p>
                <p className="mt-1 text-lg font-semibold">{groups.filter((g) => !g.archived).length}</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Total Spend Tracked</p>
                <p className="mt-1 text-lg font-semibold">{formatMoney(metrics.totalExpenses, profile.currency)}</p>
              </div>
            </div>

            <Button variant="outline" className="mt-3 w-full" onClick={() => navigate("/members")}>
              <Users className="h-4 w-4" /> Manage Members
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
