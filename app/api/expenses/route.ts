import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const expenses = await prisma.expense.findMany({
    orderBy: { date: "desc" },
    take: 100,
    include: { paidBy: { select: { name: true } } },
  });

  return NextResponse.json({ expenses });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { date, category, description, amount, paymentMethod, status, notes } = body;

  if (!date || !category || !description || !amount) {
    return NextResponse.json(
      { error: "date, category, description and amount are required" },
      { status: 400 }
    );
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return NextResponse.json({ error: "amount must be a positive number" }, { status: 400 });
  }

  const validCategories = ["SUPPLIES", "RENT", "UTILITIES", "STOCK", "MAINTENANCE", "PAYROLL", "OTHER"];
  const validMethods = ["CASH", "CARD", "OTHER"];
  const validStatuses = ["PAID", "PENDING", "CANCELLED"];

  if (!validCategories.includes(category)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }
  if (!validMethods.includes(paymentMethod)) {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }
  const expenseStatus = validStatuses.includes(status) ? status : "PAID";

  const expense = await prisma.expense.create({
    data: {
      date: new Date(date),
      category,
      description: description.trim(),
      amount: parsedAmount,
      paymentMethod,
      status: expenseStatus,
      notes: notes?.trim() || null,
      paidById: session.user.id,
    },
  });

  return NextResponse.json({ expense }, { status: 201 });
}
