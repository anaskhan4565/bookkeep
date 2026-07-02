import { format, isValid, parse } from "date-fns";

// Display currency. PKR renders as "Rs 1,250".
export const CURRENCY = "PKR";
export const LOCALE = "en-PK";

/** Format a number as currency, e.g. 1250 -> "Rs 1,250", 99.5 -> "Rs 99.50". */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** A month as "MM-YYYY", matching the Income.monthYear field. */
export function toMonthYear(date: Date = new Date()): string {
  return format(date, "MM-yyyy");
}

/** Kept for the server actions: current month as "MM-YYYY". */
export function currentMonthYear(): string {
  return toMonthYear(new Date());
}

/**
 * Parse a "MM-YYYY" URL param into the first day of that month.
 * Returns null for anything malformed or in the future (a "book" can't be
 * opened before its month starts).
 */
export function parseMonthYear(value: string | undefined): Date | null {
  if (!value || !/^\d{2}-\d{4}$/.test(value)) return null;
  const parsed = parse(value, "MM-yyyy", new Date());
  if (!isValid(parsed)) return null;
  const now = new Date();
  const startOfCurrent = new Date(now.getFullYear(), now.getMonth(), 1);
  if (parsed > startOfCurrent) return null;
  return parsed;
}

/** Human label for a month, e.g. "July 2026". */
export function monthLabel(date: Date = new Date()): string {
  return format(date, "MMMM yyyy");
}

/** First instant of the month and of the next month (for DB range queries). */
export function monthRange(date: Date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return { start, end };
}

/** True when `date` falls in the same calendar month as now. */
export function isCurrentMonth(date: Date): boolean {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

/** The month before / after the given month (first-of-month dates). */
export function prevMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}
export function nextMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 1);
}

/** Tiny classnames joiner. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
