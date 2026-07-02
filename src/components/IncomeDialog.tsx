"use client";

import { useState, useTransition } from "react";
import { Pencil, Sparkles } from "lucide-react";
import { Modal } from "./Modal";
import { setIncome } from "@/app/actions";

export function IncomeDialog({
  currentIncome,
  variant = "edit",
  monthLabel,
}: {
  currentIncome: number;
  /** "edit" = small pencil link on the Income card; "cta" = big button in the nudge banner. */
  variant?: "edit" | "cta";
  monthLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await setIncome(formData);
      if (res.ok) setOpen(false);
      else setError(res.error ?? "Something went wrong.");
    });
  }

  return (
    <>
      {variant === "edit" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Edit monthly income"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          <Sparkles className="h-4 w-4" />
          Set income
        </button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={monthLabel ? `Income · ${monthLabel}` : "Monthly income"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="income-amount"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Income for this month (Rs)
            </label>
            <input
              id="income-amount"
              name="amount"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              defaultValue={currentIncome || ""}
              placeholder="0"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-base outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save income"}
          </button>
        </form>
      </Modal>
    </>
  );
}
