import { useState } from "react";
import { Moon, Sun, Download, RotateCcw, Info } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { TopBar } from "@/components/layout/TopBar";
import { Switch } from "@/components/ui/switch";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { exportExpensesToCSV } from "@/services/exportService";
import type { Currency } from "@/types";

const CURRENCIES: Currency[] = ["INR", "USD", "EUR", "GBP", "AED"];

export function Settings() {
  const { settings, updateSettings, expenses, groups, members, resetDemoData } = useAppStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  return (
    <div className="mx-auto min-h-screen max-w-md animate-fade-in bg-background pb-10">
      <TopBar title="Settings" showBack />

      <div className="flex flex-col gap-4 px-4 pt-4">
        <Card>
          <CardContent className="flex flex-col gap-4 pt-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {settings.theme === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                <span className="text-sm font-medium">Dark Mode</span>
              </div>
              <Switch
                checked={settings.theme === "dark"}
                onCheckedChange={(checked) => updateSettings({ theme: checked ? "dark" : "light" })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">Currency</label>
              <Select
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value as Currency })}
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
              <p className="mt-1 text-xs text-muted-foreground">Manual selection only — applies to new expenses.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3 pt-5">
            <Button
              variant="outline"
              onClick={() => exportExpensesToCSV(expenses, groups, members)}
              disabled={expenses.length === 0}
            >
              <Download className="h-4 w-4" /> Export All Expenses as CSV
            </Button>
            <Button variant="outline" className="text-destructive" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start gap-3 pt-5 text-xs text-muted-foreground">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              SplitMate stores all your data locally on this device using IndexedDB. Nothing is sent to a server —
              your groups, expenses, and balances stay private to you.
            </p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset Demo Data?">
        <p className="text-sm text-muted-foreground">
          This will erase all current groups, members, and expenses and replace them with fresh sample demo data.
          This cannot be undone.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmReset(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={async () => {
              await resetDemoData();
              setConfirmReset(false);
              setResetDone(true);
              setTimeout(() => setResetDone(false), 2000);
            }}
          >
            Reset
          </Button>
        </div>
      </Dialog>

      {resetDone && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg">
          Demo data reset successfully
        </div>
      )}
    </div>
  );
}
