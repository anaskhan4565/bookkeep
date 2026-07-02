"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { currentMonthYear, monthRange } from "@/lib/utils";

export type ActionResult = { ok: boolean; error?: string };

async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

/** Add a single expense for the signed-in user. */
export async function addExpense(formData: FormData): Promise<ActionResult> {
  try {
    const userId = await requireUserId();

    const itemName = String(formData.get("itemName") ?? "").trim();
    const amount = Number(formData.get("amount"));
    const rawDate = String(formData.get("date") ?? "");
    const date = rawDate ? new Date(rawDate) : new Date();

    if (!itemName) return { ok: false, error: "Item name is required." };
    if (!Number.isFinite(amount) || amount <= 0)
      return { ok: false, error: "Enter an amount greater than 0." };
    if (Number.isNaN(date.getTime()))
      return { ok: false, error: "Invalid date." };

    // Every entry belongs to the current month's book — past books are closed.
    const { start, end } = monthRange();
    if (date < start || date >= end)
      return { ok: false, error: "Expenses can only be added to the current month." };

    await prisma.expense.create({
      data: { userId, itemName, amount, date },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("addExpense failed", err);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

/** Delete an expense — only if it belongs to the signed-in user. */
export async function deleteExpense(id: string): Promise<ActionResult> {
  try {
    const userId = await requireUserId();

    // deleteMany with the userId filter guarantees users can only delete
    // their own rows, even if they forge an id. Past months' books are
    // closed, so only current-month entries can be removed.
    const { start, end } = monthRange();
    await prisma.expense.deleteMany({
      where: { id, userId, date: { gte: start, lt: end } },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("deleteExpense failed", err);
    return { ok: false, error: "Could not delete this entry." };
  }
}

/** Set or update the signed-in user's income for the current month. */
export async function setIncome(formData: FormData): Promise<ActionResult> {
  try {
    const userId = await requireUserId();

    const amount = Number(formData.get("amount"));
    if (!Number.isFinite(amount) || amount < 0)
      return { ok: false, error: "Enter a valid income amount." };

    const monthYear = currentMonthYear();

    await prisma.income.upsert({
      where: { userId_monthYear: { userId, monthYear } },
      update: { amount },
      create: { userId, monthYear, amount },
    });

    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    console.error("setIncome failed", err);
    return { ok: false, error: "Could not save your income." };
  }
}
