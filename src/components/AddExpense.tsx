"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { Plus } from "lucide-react";
import { Modal } from "./Modal";
import { addExpense } from "@/app/actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

export function AddExpense() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Default the date picker to "now"; entries can only be dated within the
  // current month so every expense lands in this month's book.
  const now = new Date();
  const nowLocal = format(now, "yyyy-MM-dd'T'HH:mm");
  const monthStart = format(
    new Date(now.getFullYear(), now.getMonth(), 1),
    "yyyy-MM-dd'T'HH:mm"
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const res = await addExpense(formData);
      if (res.ok) {
        form.reset();
        setOpen(false);
      } else {
        setError(res.error ?? "Something went wrong.");
      }
    });
  }

  return (
    <>
      {/* Floating action button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="safe-bottom fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition hover:bg-slate-800 active:scale-95"
        aria-label="Add expense"
      >
        <Plus className="h-6 w-6" />
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Add expense">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="itemName"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Item
            </label>
            <input
              id="itemName"
              name="itemName"
              type="text"
              placeholder="e.g. Groceries"
              autoFocus
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="amount"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Amount (Rs)
            </label>
            <input
              id="amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              placeholder="0.00"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="date"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Date &amp; time
            </label>
            <input
              id="date"
              name="date"
              type="datetime-local"
              defaultValue={nowLocal}
              min={monthStart}
              max={nowLocal}
              required
              className={inputClass}
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Add expense"}
          </button>
        </form>
      </Modal>
    </>
  );
}
