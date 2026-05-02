import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import AppLayout from "@/components/AppLayout";
import TableCard from "@/components/TableCard";
import TableFilters from "@/components/TableFilters";
import { Suspense } from "react";

type FilterValue = "All" | "Active" | "Available" | "Paused" | "Finished" | "Maintenance";

const filterToStatus: Record<
  string,
  "RUNNING" | "AVAILABLE" | "PAUSED" | "FINISHED" | "MAINTENANCE" | undefined
> = {
  Active:      "RUNNING",
  Available:   "AVAILABLE",
  Paused:      "PAUSED",
  Finished:    "FINISHED",
  Maintenance: "MAINTENANCE",
};

async function getTables(filter: string) {
  const statusFilter = filterToStatus[filter];
  return prisma.poolTable.findMany({
    where: statusFilter ? { status: statusFilter } : undefined,
    orderBy: { number: "asc" },
    include: {
      sessions: {
        where: { status: { in: ["ACTIVE", "PAUSED"] } },
        orderBy: { startedAt: "desc" },
        take: 1,
      },
    },
  });
}

type TableRow = {
  id: string;
  number: number;
  name: string;
  status: "AVAILABLE" | "RUNNING" | "PAUSED" | "FINISHED" | "MAINTENANCE";
  hourlyRate: number;
  sessions: {
    id: string;
    startedAt: Date;
    pausedAt: Date | null;
    totalPausedSeconds: number;
    status: "ACTIVE" | "PAUSED" | "COMPLETED" | "CANCELLED";
    customerName: string | null;
  }[];
};

export default async function TablesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const params = await searchParams;
  const filter = (params.filter as FilterValue) ?? "All";

  const tables = await getTables(filter);

  return (
    <AppLayout title="Tables">
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-sm font-medium" style={{ color: "#6C746F" }}>
            {tables.length} table{tables.length !== 1 ? "s" : ""} shown
          </h2>
        </div>
        <Suspense fallback={<div className="h-8" />}>
          <TableFilters />
        </Suspense>
      </div>

      {tables.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-sm" style={{ color: "#6C746F" }}>No tables match this filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {(tables as TableRow[]).map((table) => {
            const rawSession = table.sessions[0] ?? null;
            const activeSession = rawSession
              ? {
                  id: rawSession.id,
                  startedAt: rawSession.startedAt.toISOString(),
                  pausedAt: rawSession.pausedAt?.toISOString() ?? null,
                  totalPausedSeconds: rawSession.totalPausedSeconds,
                  status: rawSession.status as "ACTIVE" | "PAUSED",
                  customerName: rawSession.customerName,
                }
              : null;

            return (
              <TableCard
                key={table.id}
                id={table.id}
                number={table.number}
                name={table.name}
                status={table.status}
                hourlyRate={table.hourlyRate}
                activeSession={activeSession}
              />
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
