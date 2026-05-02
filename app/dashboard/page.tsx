import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import Link from "next/link";

async function getDashboardData() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const [
    activeTables,
    availableTables,
    openTabs,
    revenueToday,
    expensesToday,
    activeSessions,
    recentPayments,
  ] = await Promise.all([
    prisma.poolTable.count({ where: { status: "RUNNING" } }),
    prisma.poolTable.count({ where: { status: "AVAILABLE" } }),
    prisma.tab.count({ where: { status: { in: ["OPEN", "HELD"] } } }),
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { createdAt: { gte: todayStart, lte: todayEnd } },
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: { date: { gte: todayStart, lte: todayEnd } },
    }),
    prisma.tableSession.findMany({
      where: { status: { in: ["ACTIVE", "PAUSED"] } },
      include: { poolTable: true },
      orderBy: { startedAt: "asc" },
      take: 6,
    }),
    prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { tab: true },
    }),
  ]);

  return {
    activeTables,
    availableTables,
    openTabs,
    revenueToday: revenueToday._sum.amount ?? 0,
    expensesToday: expensesToday._sum.amount ?? 0,
    activeSessions,
    recentPayments,
  };
}

type ActiveSessionRow = {
  id: string;
  startedAt: Date;
  customerName: string | null;
  status: string;
  poolTable: { name: string };
};

type PaymentRow = {
  id: string;
  createdAt: Date;
  amount: number;
  method: string;
  tab: { customerName: string };
};

function formatCurrency(amount: number) {
  return `IQD ${Math.round(amount).toLocaleString()}`;
}

function formatTime(date: Date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const data = await getDashboardData();

  return (
    <AppLayout title="Dashboard">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4 mb-8">
        <StatCard
          label="Active Tables"
          value={data.activeTables}
          accent="teal"
        />
        <StatCard
          label="Available Tables"
          value={data.availableTables}
          accent="green"
        />
        <StatCard
          label="Revenue Today"
          value={formatCurrency(data.revenueToday)}
          accent="teal"
        />
        <StatCard
          label="Open Tabs"
          value={data.openTabs}
          accent="gray"
        />
        <StatCard
          label="Expenses Today"
          value={formatCurrency(data.expensesToday)}
          accent="red"
        />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link
          href="/tables"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-opacity"
          style={{ backgroundColor: "#0B5B55", color: "#F6F1E8" }}
        >
          Manage Tables
        </Link>
        <Link
          href="/cashier"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #0B5B55", color: "#0B5B55" }}
        >
          Open Cashier
        </Link>
        <Link
          href="/revenue"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2", color: "#6C746F" }}
        >
          Add Expense
        </Link>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Active Sessions */}
        <section
          className="rounded-xl shadow-sm p-5"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold" style={{ color: "#151817" }}>
              Active Sessions
            </h2>
            <Link
              href="/tables"
              className="text-xs font-medium hover:underline"
              style={{ color: "#056461" }}
            >
              View all tables →
            </Link>
          </div>

          {data.activeSessions.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: "#6C746F" }}>
              No active sessions right now.
            </p>
          ) : (
            <div className="space-y-3">
              {data.activeSessions.map((session: ActiveSessionRow) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid #F7F5EF" }}
                >
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#151817" }}>
                      {session.poolTable.name}
                    </p>
                    <p className="text-xs" style={{ color: "#6C746F" }}>
                      Started {formatTime(session.startedAt)}
                      {session.customerName && ` · ${session.customerName}`}
                    </p>
                  </div>
                  <StatusBadge status={session.status as "ACTIVE" | "PAUSED"} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Payments */}
        <section
          className="rounded-xl shadow-sm p-5"
          style={{ backgroundColor: "#FFFCF6", border: "1px solid #E2DDD2" }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold" style={{ color: "#151817" }}>
              Recent Payments
            </h2>
            <Link
              href="/cashier"
              className="text-xs font-medium hover:underline"
              style={{ color: "#056461" }}
            >
              Open cashier →
            </Link>
          </div>

          {data.recentPayments.length === 0 ? (
            <p className="text-sm py-6 text-center" style={{ color: "#6C746F" }}>
              No payments yet today.
            </p>
          ) : (
            <div className="space-y-3">
              {data.recentPayments.map((payment: PaymentRow) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between py-2"
                  style={{ borderBottom: "1px solid #F7F5EF" }}
                >
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "#151817" }}>
                      {payment.tab.customerName}
                    </p>
                    <p className="text-xs" style={{ color: "#6C746F" }}>
                      {formatTime(payment.createdAt)} · {payment.method}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular-nums" style={{ color: "#1D8A58" }}>
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
