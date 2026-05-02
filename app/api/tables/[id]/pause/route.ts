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
    where: { poolTableId: id, status: "ACTIVE" },
  });

  if (!activeSession) {
    return NextResponse.json(
      { error: "No active session found for this table" },
      { status: 400 }
    );
  }

  const [updated] = await prisma.$transaction([
    prisma.tableSession.update({
      where: { id: activeSession.id },
      data: {
        status: "PAUSED",
        pausedAt: new Date(),
      },
    }),
    prisma.poolTable.update({
      where: { id },
      data: { status: "PAUSED" },
    }),
  ]);

  return NextResponse.json({ session: updated });
}
