import { auth } from "@clerk/nextjs/server";
import { PartyPopper } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  isCurrentMonth,
  monthLabel,
  monthRange,
  parseMonthYear,
  toMonthYear,
} from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { MonthSwitcher } from "@/components/MonthSwitcher";
import { SummaryCards } from "@/components/SummaryCards";
import { ExpenseList, type ExpenseItem } from "@/components/ExpenseList";
import { AddExpense } from "@/components/AddExpense";
import { IncomeDialog } from "@/components/IncomeDialog";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  // Middleware already guarantees a signed-in user here.
  const { userId } = await auth();
  if (!userId) return null;

  // Which month's "book" are we looking at? Defaults to the current month;
  // invalid or future ?month values fall back to now.
  const { month } = await searchParams;
  const selectedMonth = parseMonthYear(month) ?? new Date();
  const editable = isCurrentMonth(selectedMonth);
  const { start, end } = monthRange(selectedMonth);

  const [income, spentAgg, expenses] = await Promise.all([
    prisma.income.findUnique({
      where: {
        userId_monthYear: { userId, monthYear: toMonthYear(selectedMonth) },
      },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { userId, date: { gte: start, lt: end } },
    }),
    prisma.expense.findMany({
      where: { userId, date: { gte: start, lt: end } },
      orderBy: { date: "desc" },
      take: 200,
    }),
  ]);

  const incomeAmount = income?.amount ?? 0;
  const spent = spentAgg._sum.amount ?? 0;
  const showIncomeNudge = editable && !income;

  const items: ExpenseItem[] = expenses.map((e) => ({
    id: e.id,
    itemName: e.itemName,
    amount: e.amount,
    date: e.date.toISOString(),
  }));

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-4 px-4 pb-28 pt-4">
        <MonthSwitcher month={selectedMonth} />

        {showIncomeNudge && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-2.5">
              <PartyPopper className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  New month, new book!
                </p>
                <p className="text-xs text-emerald-700">
                  Set your income for {monthLabel(selectedMonth)} to start
                  tracking.
                </p>
              </div>
            </div>
            <IncomeDialog
              currentIncome={0}
              variant="cta"
              monthLabel={monthLabel(selectedMonth)}
            />
          </div>
        )}

        <SummaryCards
          income={incomeAmount}
          spent={spent}
          monthLabel={monthLabel(selectedMonth)}
          readOnly={!editable}
        />

        <section className="space-y-3 pt-2">
          <div className="flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              {editable ? "Recent expenses" : "Expenses"}
            </h2>
            <span className="text-xs text-slate-400">
              {monthLabel(selectedMonth)}
            </span>
          </div>
          <ExpenseList expenses={items} readOnly={!editable} />
        </section>
      </main>

      {editable && <AddExpense />}
    </>
  );
}
