import {
  UtensilsCrossed,
  Building2,
  Zap,
  Plane,
  ShoppingCart,
  Clapperboard,
  ShoppingBag,
  Repeat,
  HeartPulse,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { ExpenseCategory } from "@/types";

export const CATEGORY_ICON_MAP: Record<ExpenseCategory, LucideIcon> = {
  Food: UtensilsCrossed,
  Rent: Building2,
  Utilities: Zap,
  Travel: Plane,
  Groceries: ShoppingCart,
  Entertainment: Clapperboard,
  Shopping: ShoppingBag,
  Subscriptions: Repeat,
  Health: HeartPulse,
  Other: MoreHorizontal,
};

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: "#f97316",
  Rent: "#4338ca",
  Utilities: "#eab308",
  Travel: "#0891b2",
  Groceries: "#059669",
  Entertainment: "#db2777",
  Shopping: "#7c3aed",
  Subscriptions: "#2563eb",
  Health: "#dc2626",
  Other: "#6b7280",
};
