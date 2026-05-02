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

  const activeSession = await prisma.tableSession.findFirst({
    where: {
      poolTableId: id,
      status: { in: ["ACTIVE", "PAUSED"] },
    },
  });

  if (!activeSession) {
    return NextResponse.json(
      { error: "No active or paused session found for this table" },
      { status: 400 }
    );
  }

  const now = new Date();

  // If session was paused, accumulate the paused time before stopping
  let totalPausedSeconds = activeSession.totalPausedSeconds;
  if (activeSession.status === "PAUSED" && activeSession.pausedAt) {
    const additionalPausedSeconds = Math.floor(
      (now.getTime() - activeSession.pausedAt.getTime()) / 1000
    );
    totalPausedSeconds += additionalPausedSeconds;
  }

  const [updated] = await prisma.$transaction([
    prisma.tableSession.update({
      where: { id: activeSession.id },
      data: {
        status: "COMPLETED",
        endedAt: now,
        pausedAt: null,
        totalPausedSeconds,
      },
    }),
    prisma.poolTable.update({
      where: { id },
      data: { status: "AVAILABLE" },
    }),
  ]);

  return NextResponse.json({ session: updated });
}
