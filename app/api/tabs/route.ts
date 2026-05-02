import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const tabs = await prisma.tab.findMany({
    where: { status: { in: ["OPEN", "HELD"] } },
    include: { items: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ tabs });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const customerName: string = body.customerName?.trim() || "Guest";
  const tableSessionId: string | undefined = body.tableSessionId;

  const tab = await prisma.tab.create({
    data: {
      customerName,
      tableSessionId: tableSessionId ?? null,
      status: "OPEN",
      createdById: session.user.id,
    },
    include: { items: true },
  });

  return NextResponse.json({ tab }, { status: 201 });
}
