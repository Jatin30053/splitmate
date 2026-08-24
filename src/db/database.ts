import Dexie, { type Table } from "dexie";
import type { Group, Member, Expense, SettlementTransaction, UserProfile, AppSettings } from "@/types";

/**
 * SplitMate local database, backed by IndexedDB via Dexie.
 * All app data (groups, members, expenses, settlements, profile, settings)
 * persists here across sessions — no backend required.
 */
export class SplitMateDB extends Dexie {
  groups!: Table<Group, string>;
  members!: Table<Member, string>;
  expenses!: Table<Expense, string>;
  settlements!: Table<SettlementTransaction, string>;
  profile!: Table<UserProfile & { id: string }, string>;
  settings!: Table<AppSettings & { id: string }, string>;

  constructor() {
    super("splitmate-db");
    this.version(1).stores({
      groups: "id, name, createdAt, archived",
      members: "id, name",
      expenses: "id, groupId, date, category, createdAt",
      settlements: "id, groupId, fromMemberId, toMemberId, settled",
      profile: "id",
      settings: "id",
    });
  }
}

export const db = new SplitMateDB();

export const PROFILE_KEY = "singleton-profile";
export const SETTINGS_KEY = "singleton-settings";
