import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const pausedSession = await prisma.tableSession.findFirst({
    where: { poolTableId: id, status: "PAUSED" },
  });

  if (!pausedSession) {
    return NextResponse.json(
      { error: "No paused session found for this table" },
      { status: 400 }
    );
  }

  // Calculate how long it was paused and add to totalPausedSeconds
  const now = new Date();
  const pausedAt = pausedSession.pausedAt ?? now;
  const additionalPausedSeconds = Math.floor(
    (now.getTime() - pausedAt.getTime()) / 1000
  );
  const newTotalPausedSeconds =
    pausedSession.totalPausedSeconds + additionalPausedSeconds;

  const [updated] = await prisma.$transaction([
    prisma.tableSession.update({
      where: { id: pausedSession.id },
      data: {
        status: "ACTIVE",
        pausedAt: null,
        totalPausedSeconds: newTotalPausedSeconds,
      },
    }),
    prisma.poolTable.update({
      where: { id },
      data: { status: "RUNNING" },
    }),
  ]);

  return NextResponse.json({ session: updated });
}
