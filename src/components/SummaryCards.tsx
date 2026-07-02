import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { IncomeDialog } from "./IncomeDialog";

export function SummaryCards({
  income,
  spent,
  monthLabel,
  readOnly,
}: {
  income: number;
  spent: number;
  monthLabel: string;
  readOnly: boolean;
}) {
  const remaining = income - spent;
  const overspent = remaining < 0;

  return (
    <section className="space-y-3">
      {/* Hero: remaining balance */}
      <div className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {readOnly ? "Ended with" : "Remaining balance"} · {monthLabel}
        </p>
        <p
          className={`mt-1 text-3xl font-bold tracking-tight ${
            overspent ? "text-red-400" : "text-white"
          }`}
        >
          {formatCurrency(remaining)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {overspent
            ? readOnly
              ? "Spending exceeded income this month."
              : "You've spent more than your income this month."
            : readOnly
              ? "Income minus everything spent that month."
              : "Income minus what you've spent so far."}
        </p>
      </div>

      {/* Income + Spent */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              Income
            </span>
            {!readOnly && (
              <IncomeDialog currentIncome={income} monthLabel={monthLabel} />
            )}
          </div>
          <p className="mt-2 text-xl font-semibold text-slate-900">
            {formatCurrency(income)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
            Spent
          </span>
          <p className="mt-2 text-xl font-semibold text-slate-900">
            {formatCurrency(spent)}
          </p>
        </div>
      </div>
    </section>
  );
}
