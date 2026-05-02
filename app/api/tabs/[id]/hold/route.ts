import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const tab = await prisma.tab.findUnique({ where: { id } });
  if (!tab) return NextResponse.json({ error: "Tab not found" }, { status: 404 });

  const updated = await prisma.tab.update({
    where: { id },
    data: { status: "HELD" },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ tab: updated });
}
