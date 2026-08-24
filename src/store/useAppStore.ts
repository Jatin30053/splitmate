import { create } from "zustand";
import { v4 as uuid } from "uuid";
import { db, PROFILE_KEY, SETTINGS_KEY } from "@/db/database";
import { buildDemoData } from "@/db/seedData";
import { calculateBalances } from "@/utils/settlementEngine";
import type {
  AppSettings,
  Expense,
  Group,
  Member,
  SettlementTransaction,
  UserProfile,
} from "@/types";

interface AppState {
  hydrated: boolean;
  members: Member[];
  groups: Group[];
  expenses: Expense[];
  settlements: SettlementTransaction[];
  profile: UserProfile;
  settings: AppSettings;

  hydrate: () => Promise<void>;
  resetDemoData: () => Promise<void>;

  // Members
  addMember: (member: Omit<Member, "id">) => Promise<Member>;
  updateMember: (id: string, patch: Partial<Member>) => Promise<void>;
  deleteMember: (id: string) => Promise<{ success: boolean; reason?: string }>;

  // Groups
  createGroup: (group: Omit<Group, "id" | "createdAt">) => Promise<Group>;
  updateGroup: (id: string, patch: Partial<Group>) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;

  // Expenses
  addExpense: (expense: Omit<Expense, "id" | "createdAt" | "updatedAt">) => Promise<Expense>;
  updateExpense: (id: string, patch: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  duplicateExpense: (id: string) => Promise<Expense | null>;

  // Settlements
  recordSettlements: (transactions: SettlementTransaction[]) => Promise<void>;
  markSettled: (id: string) => Promise<void>;

  // Profile & settings
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: "You",
  college: "State University",
  course: "B.Tech Computer Science",
  avatarInitials: "YO",
  avatarColor: "#4338ca",
  currency: "INR",
  theme: "light",
};

const DEFAULT_SETTINGS: AppSettings = {
  currency: "INR",
  theme: "light",
};

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  members: [],
  groups: [],
  expenses: [],
  settlements: [],
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,

  hydrate: async () => {
    const [members, groups, expenses, settlements, profileRow, settingsRow] = await Promise.all([
      db.members.toArray(),
      db.groups.toArray(),
      db.expenses.toArray(),
      db.settlements.toArray(),
      db.profile.get(PROFILE_KEY),
      db.settings.get(SETTINGS_KEY),
    ]);

    let finalMembers = members;
    let finalGroups = groups;
    let finalExpenses = expenses;

    if (members.length === 0 && groups.length === 0) {
      const demo = buildDemoData();
      await db.members.bulkPut(demo.members);
      await db.groups.bulkPut(demo.groups);
      await db.expenses.bulkPut(demo.expenses);
      finalMembers = demo.members;
      finalGroups = demo.groups;
      finalExpenses = demo.expenses;
    }

    const profile = profileRow ? { ...DEFAULT_PROFILE, ...profileRow } : DEFAULT_PROFILE;
    const settings = settingsRow ? { ...DEFAULT_SETTINGS, ...settingsRow } : DEFAULT_SETTINGS;

    if (!profileRow) await db.profile.put({ ...profile, id: PROFILE_KEY });
    if (!settingsRow) await db.settings.put({ ...settings, id: SETTINGS_KEY });

    set({
      members: finalMembers,
      groups: finalGroups,
      expenses: finalExpenses,
      settlements,
      profile,
      settings,
      hydrated: true,
    });
  },

  resetDemoData: async () => {
    await Promise.all([
      db.members.clear(),
      db.groups.clear(),
      db.expenses.clear(),
      db.settlements.clear(),
    ]);
    const demo = buildDemoData();
    await db.members.bulkPut(demo.members);
    await db.groups.bulkPut(demo.groups);
    await db.expenses.bulkPut(demo.expenses);
    set({
      members: demo.members,
      groups: demo.groups,
      expenses: demo.expenses,
      settlements: [],
    });
  },

  addMember: async (member) => {
    const newMember: Member = { ...member, id: uuid() };
    await db.members.put(newMember);
    set((s) => ({ members: [...s.members, newMember] }));
    return newMember;
  },

  updateMember: async (id, patch) => {
    await db.members.update(id, patch);
    set((s) => ({ members: s.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
  },

  deleteMember: async (id) => {
    const state = get();
    const member = state.members.find((m) => m.id === id);
    if (!member) return { success: false, reason: "Member not found." };
    if (member.isYou) return { success: false, reason: "You cannot delete yourself." };

    const memberGroups = state.groups.filter((g) => g.memberIds.includes(id));
    for (const g of memberGroups) {
      const groupExpenses = state.expenses.filter((e) => e.groupId === g.id);
      const balances = calculateBalances(groupExpenses, g.memberIds);
      const balance = balances.find((b) => b.memberId === id);
      if (balance && Math.abs(balance.net) > 0.01) {
        return {
          success: false,
          reason: `${member.name} still has an unsettled balance in "${g.name}". Settle up before removing them.`,
        };
      }
    }

    const updatedGroups = state.groups.map((g) =>
      g.memberIds.includes(id) ? { ...g, memberIds: g.memberIds.filter((mid) => mid !== id) } : g
    );

    await db.transaction("rw", db.members, db.groups, async () => {
      await db.members.delete(id);
      for (const g of updatedGroups) {
        if (g.memberIds.length !== state.groups.find((og) => og.id === g.id)?.memberIds.length) {
          await db.groups.put(g);
        }
      }
    });

    set({
      members: state.members.filter((m) => m.id !== id),
      groups: updatedGroups,
    });

    return { success: true };
  },

  createGroup: async (group) => {
    const newGroup: Group = { ...group, id: uuid(), createdAt: new Date().toISOString() };
    await db.groups.put(newGroup);
    set((s) => ({ groups: [newGroup, ...s.groups] }));
    return newGroup;
  },

  updateGroup: async (id, patch) => {
    await db.groups.update(id, patch);
    set((s) => ({ groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  },

  deleteGroup: async (id) => {
    const expenseIds = get().expenses.filter((e) => e.groupId === id).map((e) => e.id);
    await db.transaction("rw", db.groups, db.expenses, db.settlements, async () => {
      await db.groups.delete(id);
      await db.expenses.bulkDelete(expenseIds);
      const settlementIds = get().settlements.filter((s) => s.groupId === id).map((s) => s.id);
      await db.settlements.bulkDelete(settlementIds);
    });
    set((s) => ({
      groups: s.groups.filter((g) => g.id !== id),
      expenses: s.expenses.filter((e) => e.groupId !== id),
      settlements: s.settlements.filter((st) => st.groupId !== id),
    }));
  },

  addExpense: async (expense) => {
    const now = new Date().toISOString();
    const newExpense: Expense = { ...expense, id: uuid(), createdAt: now, updatedAt: now };
    await db.expenses.put(newExpense);
    set((s) => ({ expenses: [newExpense, ...s.expenses] }));
    return newExpense;
  },

  updateExpense: async (id, patch) => {
    const updated = { ...patch, updatedAt: new Date().toISOString() };
    await db.expenses.update(id, updated);
    set((s) => ({ expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...updated } : e)) }));
  },

  deleteExpense: async (id) => {
    await db.expenses.delete(id);
    set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }));
  },

  duplicateExpense: async (id) => {
    const original = get().expenses.find((e) => e.id === id);
    if (!original) return null;
    const now = new Date().toISOString();
    const copy: Expense = {
      ...original,
      id: uuid(),
      description: `${original.description} (copy)`,
      createdAt: now,
      updatedAt: now,
      date: now,
    };
    await db.expenses.put(copy);
    set((s) => ({ expenses: [copy, ...s.expenses] }));
    return copy;
  },

  recordSettlements: async (transactions) => {
    await db.settlements.bulkPut(transactions);
    set((s) => ({ settlements: [...s.settlements, ...transactions] }));
  },

  markSettled: async (id) => {
    const patch = { settled: true, settledAt: new Date().toISOString() };
    await db.settlements.update(id, patch);
    set((s) => ({
      settlements: s.settlements.map((st) => (st.id === id ? { ...st, ...patch } : st)),
    }));
  },

  updateProfile: async (patch) => {
    const updated = { ...get().profile, ...patch };
    await db.profile.put({ ...updated, id: PROFILE_KEY });
    set({ profile: updated });
    if (patch.currency) {
      await get().updateSettings({ currency: patch.currency });
    }
  },

  updateSettings: async (patch) => {
    const updated = { ...get().settings, ...patch };
    await db.settings.put({ ...updated, id: SETTINGS_KEY });
    set({ settings: updated });
  },
}));
