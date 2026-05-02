import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, itemId } = await params;
  const body = await req.json().catch(() => ({}));
  const quantity: number = body.quantity;

  if (!quantity || quantity < 1) {
    return NextResponse.json({ error: "quantity must be >= 1" }, { status: 400 });
  }

  const item = await prisma.tabItem.findUnique({ where: { id: itemId } });
  if (!item) return NextResponse.json({ error: "Item not found" }, { status: 404 });

  const tab = await prisma.tab.findUnique({ where: { id } });
  if (!tab) return NextResponse.json({ error: "Tab not found" }, { status: 404 });

  await prisma.tabItem.update({
    where: { id: itemId },
    data: { quantity, total: item.unitPrice * quantity },
  });

  const allItems = await prisma.tabItem.findMany({ where: { tabId: id } });
  const subtotal = allItems.reduce((sum: number, i: { total: number }) => sum + i.total, 0);
  const total = Math.max(0, subtotal - tab.discount + tab.tax);

  const updatedTab = await prisma.tab.update({
    where: { id },
    data: { subtotal, total },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ tab: updatedTab });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, itemId } = await params;

  const tab = await prisma.tab.findUnique({ where: { id } });
  if (!tab) return NextResponse.json({ error: "Tab not found" }, { status: 404 });

  await prisma.tabItem.delete({ where: { id: itemId } });

  const allItems2 = await prisma.tabItem.findMany({ where: { tabId: id } });
  const subtotal2 = allItems2.reduce((sum: number, i: { total: number }) => sum + i.total, 0);
  const total2 = Math.max(0, subtotal2 - tab.discount + tab.tax);

  const updatedTab2 = await prisma.tab.update({
    where: { id },
    data: { subtotal: subtotal2, total: total2 },
    include: { items: { orderBy: { createdAt: "asc" } } },
  });

  return NextResponse.json({ tab: updatedTab2 });
}
