import { v4 as uuid } from "uuid";
import type { Expense, Group, Member } from "@/types";
import { calculateEqualSplit } from "@/utils/splitCalculator";
import { colorFromString, initialsFromName } from "@/utils/format";

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export function buildDemoData(): { members: Member[]; groups: Group[]; expenses: Expense[] } {
  const you: Member = { id: "you", name: "You", avatarInitials: "YO", avatarColor: "#4338ca", isYou: true };
  const names = ["Rahul Sharma", "Priya Patel", "Neha Gupta", "Arjun Mehta", "Sara Khan"];
  const members: Member[] = [
    you,
    ...names.map((name) => ({
      id: uuid(),
      name,
      avatarInitials: initialsFromName(name),
      avatarColor: colorFromString(name),
    })),
  ];

  const [rahul, priya, neha, arjun, sara] = members.slice(1);

  const flatGroup: Group = {
    id: uuid(),
    name: "Hostel Flatmates",
    description: "Rent, wifi, groceries — the usual suspects",
    icon: "Home",
    color: "#4338ca",
    category: "Housing",
    memberIds: [you.id, rahul.id, priya.id, neha.id],
    createdAt: daysAgo(60),
  };

  const tripGroup: Group = {
    id: uuid(),
    name: "Goa Trip",
    description: "December beach trip squad",
    icon: "Plane",
    color: "#0891b2",
    category: "Travel",
    memberIds: [you.id, rahul.id, arjun.id, sara.id],
    createdAt: daysAgo(30),
  };

  const foodGroup: Group = {
    id: uuid(),
    name: "Weekend Foodies",
    description: "Cafe hopping crew",
    icon: "Utensils",
    color: "#d97706",
    category: "Food",
    memberIds: [you.id, priya.id, neha.id, sara.id],
    createdAt: daysAgo(15),
  };

  const groups = [flatGroup, tripGroup, foodGroup];

  function makeExpense(
    groupId: string,
    description: string,
    amount: number,
    category: Expense["category"],
    daysBack: number,
    memberIds: string[],
    payerId: string
  ): Expense {
    const shares = calculateEqualSplit(amount, memberIds);
    return {
      id: uuid(),
      groupId,
      description,
      amount,
      currency: "INR",
      category,
      date: daysAgo(daysBack),
      payers: [{ memberId: payerId, amount }],
      splitType: "equal",
      shares,
      createdAt: daysAgo(daysBack),
      updatedAt: daysAgo(daysBack),
    };
  }

  const expenses: Expense[] = [
    makeExpense(flatGroup.id, "Monthly Rent", 24000, "Rent", 28, flatGroup.memberIds, you.id),
    makeExpense(flatGroup.id, "Electricity Bill", 3200, "Utilities", 20, flatGroup.memberIds, rahul.id),
    makeExpense(flatGroup.id, "Groceries - BigBasket", 2850, "Groceries", 12, flatGroup.memberIds, priya.id),
    makeExpense(flatGroup.id, "WiFi Bill", 1499, "Utilities", 8, flatGroup.memberIds, neha.id),
    makeExpense(flatGroup.id, "Cleaning Supplies", 620, "Other", 3, flatGroup.memberIds, you.id),

    makeExpense(tripGroup.id, "Hotel - 2 nights", 14000, "Travel", 25, tripGroup.memberIds, arjun.id),
    makeExpense(tripGroup.id, "Cab from Airport", 1800, "Travel", 25, tripGroup.memberIds, you.id),
    makeExpense(tripGroup.id, "Beach Shack Dinner", 4200, "Food", 24, tripGroup.memberIds, sara.id),
    makeExpense(tripGroup.id, "Scooter Rentals", 2400, "Travel", 23, tripGroup.memberIds, rahul.id),

    makeExpense(foodGroup.id, "Brunch at Toit", 1850, "Food", 6, foodGroup.memberIds, sara.id),
    makeExpense(foodGroup.id, "Coffee & Desserts", 960, "Food", 2, foodGroup.memberIds, neha.id),
  ];

  // A multi-payer example expense (Goa trip final settlement dinner)
  const multiPayerAmount = 3000;
  const multiPayerMembers = tripGroup.memberIds;
  expenses.push({
    id: uuid(),
    groupId: tripGroup.id,
    description: "Farewell Dinner (split pay)",
    amount: multiPayerAmount,
    currency: "INR",
    category: "Food",
    date: daysAgo(22),
    notes: "Rahul, Arjun and Sara chipped in together",
    payers: [
      { memberId: rahul.id, amount: 1000 },
      { memberId: arjun.id, amount: 1200 },
      { memberId: sara.id, amount: 800 },
    ],
    splitType: "equal",
    shares: calculateEqualSplit(multiPayerAmount, multiPayerMembers),
    createdAt: daysAgo(22),
    updatedAt: daysAgo(22),
  });

  return { members, groups, expenses };
}
