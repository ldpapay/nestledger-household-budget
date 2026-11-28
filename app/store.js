// store.js — the family's working copy of the ledger. The seed data in
// data.js never changes; this module loads the transactions, budgets,
// goals and bills the household actually edits, keeps them in the
// browser's local storage, and hands every view the same up-to-date
// numbers.
//
// If storage is empty or unreadable, the seed is used. Every change a
// view makes goes through saveState(), so a refresh never loses it.

import { household, seedTransactions } from "./data.js";

const STORAGE_KEY = "nestledger-nov2026-v4";

function freshState() {
  return {
    transactions: seedTransactions.map((t) => ({ ...t })),
    budgets: household.budgets.map((b) => ({ ...b })),
    goals: household.goals.map((g) => ({ ...g })),
    bills: household.bills.map((b) => ({ ...b })),
  };
}

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    const fresh = freshState();
    return {
      transactions: parsed.transactions,
      budgets: Array.isArray(parsed.budgets) ? parsed.budgets : fresh.budgets,
      goals: Array.isArray(parsed.goals) ? parsed.goals : fresh.goals,
      bills: Array.isArray(parsed.bills) ? parsed.bills : fresh.bills,
    };
  } catch (err) {
    return freshState();
  }
}

export const state = readState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // A private window can refuse storage; the page still works
    // for this visit, it just will not remember the change.
  }
}

export function resetState() {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  saveState();
}

// Totals, computed from the live transaction list so every page agrees.
export function totalIncome() {
  return state.transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent() {
  return state.transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentIn(category) {
  return state.transactions
    .filter((t) => t.cat === category && t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentBy(person) {
  return state.transactions
    .filter((t) => t.by === person && t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
}

export function addTransaction(entry) {
  const next = { ...entry, id: Date.now() };
  state.transactions.push(next);
  saveState();
  return next;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== Number(id));
  saveState();
}

// Bills: the fixed payments. Marking one paid records it and, when a
// matching transaction does not exist yet, adds the payment to the
// ledger so the totals stay honest.
export function billsByStatus(status) {
  return state.bills.filter((b) => b.status === status);
}

export function billsTotal(status) {
  return state.bills
    .filter((b) => (status ? b.status === status : true))
    .reduce((sum, b) => sum + b.amount, 0);
}

export function markBillPaid(id) {
  const bill = state.bills.find((b) => b.id === Number(id));
  if (!bill || bill.status === "paid") return null;
  bill.status = "paid";
  const already = state.transactions.some(
    (t) => t.desc === bill.label && t.amount === bill.amount && t.date === bill.due);
  if (!already) {
    addTransaction({
      date: bill.due, desc: bill.label,
      cat: bill.cat || (bill.label.includes("Piano") ? "Kids & School"
        : bill.label.includes("Bus passes") ? "Transport"
        : bill.label.includes("insurance") ? "Transport" : "Utilities"),
      type: "expense", amount: bill.amount, by: "Family",
    });
  }
  saveState();
  return bill;
}

export function addBill(entry) {
  const next = { ...entry, id: Date.now() };
  state.bills.push(next);
  saveState();
  return next;
}
