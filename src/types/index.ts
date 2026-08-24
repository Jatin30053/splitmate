export type Currency = "INR" | "USD" | "EUR" | "GBP" | "AED";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
};

export type Theme = "light" | "dark";

export type SplitType = "equal" | "custom" | "percentage" | "shares";

export type ExpenseCategory =
  | "Food"
  | "Rent"
  | "Utilities"
  | "Travel"
  | "Groceries"
  | "Entertainment"
  | "Shopping"
  | "Subscriptions"
  | "Health"
  | "Other";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food",
  "Rent",
  "Utilities",
  "Travel",
  "Groceries",
  "Entertainment",
  "Shopping",
  "Subscriptions",
  "Health",
  "Other",
];

export const GROUP_ICONS = [
  "Home",
  "Plane",
  "Utensils",
  "GraduationCap",
  "PartyPopper",
  "Car",
  "Wallet",
  "Users",
] as const;
export type GroupIcon = (typeof GROUP_ICONS)[number];

export const GROUP_COLORS = [
  "#4338ca", // indigo
  "#2563eb", // blue
  "#0891b2", // cyan
  "#059669", // emerald
  "#d97706", // amber
  "#dc2626", // red
  "#db2777", // pink
  "#7c3aed", // violet
] as const;

export interface Member {
  id: string;
  name: string;
  avatarColor: string;
  avatarInitials: string;
  email?: string;
  phone?: string;
  isYou?: boolean;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  icon: GroupIcon;
  color: string;
  category: string;
  memberIds: string[];
  createdAt: string;
  archived?: boolean;
}

export interface PayerContribution {
  memberId: string;
  amount: number;
}

export interface SplitShare {
  memberId: string;
  amount: number; // resolved amount owed by this member
  percentage?: number; // for percentage splits
  shares?: number; // for shares splits
}

export interface Expense {
  id: string;
  groupId: string | null; // null for instant-split expenses not tied to a group
  description: string;
  amount: number;
  currency: Currency;
  category: ExpenseCategory;
  date: string; // ISO date
  notes?: string;
  receiptNumber?: string;
  payers: PayerContribution[]; // multiple payer support
  splitType: SplitType;
  shares: SplitShare[]; // resolved per-member owed amounts
  createdAt: string;
  updatedAt: string;
}

export interface SettlementTransaction {
  id: string;
  groupId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  settled: boolean;
  settledAt?: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  college: string;
  course: string;
  avatarInitials: string;
  avatarColor: string;
  currency: Currency;
  theme: Theme;
}

export interface AppSettings {
  currency: Currency;
  theme: Theme;
}

export interface Balance {
  memberId: string;
  paid: number;
  owed: number;
  net: number; // positive = is owed money, negative = owes money
}
