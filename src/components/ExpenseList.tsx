"use client";

import { useState, useTransition } from "react";
import { format, isToday, isYesterday } from "date-fns";
import { Trash2, Receipt } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { deleteExpense } from "@/app/actions";

export type ExpenseItem = {
  id: string;
  itemName: string;
  amount: number;
  date: string; // ISO string
};

function dayHeading(date: Date): string {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEE, MMM d");
}

type DayGroup = { key: string; heading: string; total: number; items: ExpenseItem[] };

function groupByDay(expenses: ExpenseItem[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const expense of expenses) {
    const date = new Date(expense.date);
    const key = format(date, "yyyy-MM-dd");
    let group = groups[groups.length - 1];
    if (!group || group.key !== key) {
      group = { key, heading: dayHeading(date), total: 0, items: [] };
      groups.push(group);
    }
    group.total += expense.amount;
    group.items.push(expense);
  }
  return groups;
}

export function ExpenseList({
  expenses,
  readOnly,
}: {
  expenses: ExpenseItem[];
  readOnly: boolean;
}) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center">
        <Receipt className="h-8 w-8 text-slate-300" />
        <p className="text-sm font-medium text-slate-600">
          {readOnly ? "No expenses were recorded this month" : "No expenses yet"}
        </p>
        {!readOnly && (
          <p className="text-xs text-slate-400">
            Tap the + button to add your first one.
          </p>
        )}
      </div>
    );
  }

  const groups = groupByDay(expenses);

  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <section key={group.key}>
          <div className="mb-1.5 flex items-baseline justify-between px-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {group.heading}
            </h3>
            <span className="text-xs font-medium text-slate-400">
              {formatCurrency(group.total)}
            </span>
          </div>
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {group.items.map((expense) => (
              <ExpenseRow key={expense.id} expense={expense} readOnly={readOnly} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ExpenseRow({
  expense,
  readOnly,
}: {
  expense: ExpenseItem;
  readOnly: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const date = new Date(expense.date);

  function handleDelete() {
    startTransition(async () => {
      await deleteExpense(expense.id);
    });
  }

  return (
    <li
      className={`flex items-center gap-3 px-4 py-3 transition ${
        pending ? "opacity-50" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">
          {expense.itemName}
        </p>
        <p className="text-xs text-slate-400">{format(date, "h:mm a")}</p>
      </div>

      <span className="shrink-0 text-sm font-semibold text-slate-900">
        {formatCurrency(expense.amount)}
      </span>

      {!readOnly &&
        (confirming ? (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={handleDelete}
              disabled={pending}
              className="rounded-md bg-red-600 px-2 py-1 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="shrink-0 rounded-md p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-500"
            aria-label={`Delete ${expense.itemName}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ))}
    </li>
  );
}
