import { useEffect, useState } from "react";
import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAppStore } from "@/store/useAppStore";
import { AppShell } from "@/components/layout/AppShell";
import { Splash } from "@/pages/Splash";
import { Dashboard } from "@/pages/Dashboard";
import { Groups } from "@/pages/Groups";
import { GroupDetails } from "@/pages/GroupDetails";
import { CreateGroup } from "@/pages/CreateGroup";
import { EditGroup } from "@/pages/EditGroup";
import { AddExpense } from "@/pages/AddExpense";
import { EditExpense } from "@/pages/EditExpense";
import { ExpenseDetails } from "@/pages/ExpenseDetails";
import { Activity } from "@/pages/Activity";
import { Analytics } from "@/pages/Analytics";
import { InstantSplit } from "@/pages/InstantSplit";
import { Settlement } from "@/pages/Settlement";
import { Profile } from "@/pages/Profile";
import { Settings } from "@/pages/Settings";
import { ManageMembers } from "@/pages/ManageMembers";

export default function App() {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);
  const theme = useAppStore((s) => s.settings.theme);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (hydrated) {
      const t = setTimeout(() => setShowSplash(false), 900);
      return () => clearTimeout(t);
    }
  }, [hydrated]);

  if (showSplash || !hydrated) {
    return <Splash />;
  }

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/instant-split" element={<InstantSplit />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
        <Route path="/groups/new" element={<CreateGroup />} />
        <Route path="/groups/:groupId" element={<GroupDetails />} />
        <Route path="/groups/:groupId/edit" element={<EditGroup />} />
        <Route path="/groups/:groupId/add-expense" element={<AddExpense />} />
        <Route path="/groups/:groupId/settlement" element={<Settlement />} />
        <Route path="/groups/:groupId/activity" element={<Activity />} />
        <Route path="/expenses/:expenseId" element={<ExpenseDetails />} />
        <Route path="/expenses/:expenseId/edit" element={<EditExpense />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/members" element={<ManageMembers />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  );
}
