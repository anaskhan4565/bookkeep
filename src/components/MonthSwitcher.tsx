import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  isCurrentMonth,
  monthLabel,
  nextMonth,
  prevMonth,
  toMonthYear,
} from "@/lib/utils";

export function MonthSwitcher({ month }: { month: Date }) {
  const atCurrent = isCurrentMonth(month);

  return (
    <nav
      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-2 py-1.5 shadow-sm"
      aria-label="Month"
    >
      <Link
        href={`/?month=${toMonthYear(prevMonth(month))}`}
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        aria-label="Previous month"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>

      <div className="text-center">
        <p className="text-sm font-semibold text-slate-900">
          {monthLabel(month)}
        </p>
        {!atCurrent && (
          <p className="text-[11px] text-amber-600">Past month · read only</p>
        )}
      </div>

      {atCurrent ? (
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-200"
          aria-hidden
        >
          <ChevronRight className="h-5 w-5" />
        </span>
      ) : (
        <Link
          href={
            isCurrentMonth(nextMonth(month))
              ? "/"
              : `/?month=${toMonthYear(nextMonth(month))}`
          }
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          aria-label="Next month"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      )}
    </nav>
  );
}
