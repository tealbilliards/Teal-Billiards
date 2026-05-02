import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import RevenueTabs from "@/components/RevenueTabs";
import { prisma } from "@/lib/prisma";

async function getRevenueData() {
  const now = new Date();

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);

  const dayOfWeek = now.getDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - daysFromMonday);
  weekStart.setHours(0, 0, 0, 0);

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    payments,
    todayPayAgg,
    monthPayAgg,
    expenses,
    todayExpAgg,
    weekExpAgg,
    monthExpAgg,
    pendingExpAgg,
  ] = await Promise.all([
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { tab: { select: { customerName: true } } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { createdAt: { gte: monthStart, lte: todayEnd } },
    }),
    prisma.expense.findMany({
      orderBy: { date: "desc" },
      take: 100,
      include: { paidBy: { select: { name: true } } },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { date: { gte: todayStart, lte: todayEnd }, status: "PAID" },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { date: { gte: weekStart, lte: todayEnd }, status: "PAID" },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { date: { gte: monthStart, lte: todayEnd }, status: "PAID" },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { status: "PENDING" },
    }),
  ]);

  return {
    payments,
    todayIncome:    todayPayAgg._sum.amount ?? 0,
    monthIncome:    monthPayAgg._sum.amount ?? 0,
    expenses,
    todayExpenses:   todayExpAgg._sum.amount ?? 0,
    weekExpenses:    weekExpAgg._sum.amount ?? 0,
    monthExpenses:   monthExpAgg._sum.amount ?? 0,
    pendingExpenses: pendingExpAgg._sum.amount ?? 0,
  };
}

export default async function RevenuePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const data = await getRevenueData();

  return (
    <AppLayout title="Revenue">
      <RevenueTabs {...data} />
    </AppLayout>
  );
}
