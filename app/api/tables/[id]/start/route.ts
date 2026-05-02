import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const customerName: string | undefined = body.customerName;

  const table = await prisma.poolTable.findUnique({ where: { id } });
  if (!table) {
    return NextResponse.json({ error: "Table not found" }, { status: 404 });
  }
  if (table.status !== "AVAILABLE") {
    return NextResponse.json(
      { error: "Table is not available" },
      { status: 400 }
    );
  }

  const [tableSession] = await prisma.$transaction([
    prisma.tableSession.create({
      data: {
        poolTableId: id,
        hourlyRate: table.hourlyRate,
        status: "ACTIVE",
        customerName: customerName ?? null,
        createdById: session.user.id,
      },
    }),
    prisma.poolTable.update({
      where: { id },
      data: { status: "RUNNING" },
    }),
  ]);

  return NextResponse.json({ session: tableSession });
}
