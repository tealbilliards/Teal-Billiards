import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const { productId, name, unitPrice, quantity = 1 } = body;

  if (!name || unitPrice == null) {
    return NextResponse.json({ error: "name and unitPrice are required" }, { status: 400 });
  }

  const tab = await prisma.tab.findUnique({ where: { id } });
  if (!tab) return NextResponse.json({ error: "Tab not found" }, { status: 404 });
  if (tab.status === "PAID" || tab.status === "CANCELLED") {
    return NextResponse.json({ error: "Tab is already closed" }, { status: 400 });
  }

  // Create the item
  await prisma.tabItem.create({
    data: {
      tabId: id,
      productId: productId ?? null,
      name,
      quantity,
      unitPrice,
      total: unitPrice * quantity,
    },
  });

  // Recalculate tab totals
  const allItems = await prisma.tabItem.findMany({ where: { tabId: id } });
  const subtotal = allItems.reduce((sum: number, item: { total: number }) => sum + item.total, 0);
  const total = Math.max(0, subtotal - tab.discount + tab.tax);

  const updatedTab = await prisma.tab.update({
    where: { id },
    data: { subtotal, total, status: "OPEN" },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ tab: updatedTab });
}
