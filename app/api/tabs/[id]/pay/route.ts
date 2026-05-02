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

  const method: "CASH" | "CARD" | "OTHER" =
    ["CASH", "CARD", "OTHER"].includes(body.method) ? body.method : "CASH";
  const discount: number = typeof body.discount === "number" ? body.discount : 0;
  const tax: number = typeof body.tax === "number" ? body.tax : 0;

  const tab = await prisma.tab.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!tab) return NextResponse.json({ error: "Tab not found" }, { status: 404 });
  if (tab.status === "PAID" || tab.status === "CANCELLED") {
    return NextResponse.json({ error: "Tab is already closed" }, { status: 400 });
  }
  if (tab.items.length === 0) {
    return NextResponse.json({ error: "Cannot pay an empty tab" }, { status: 400 });
  }

  const subtotal = tab.items.reduce((sum: number, item: { total: number }) => sum + item.total, 0);
  const total = Math.max(0, subtotal - discount + tax);
  const now = new Date();

  await prisma.$transaction([
    prisma.tab.update({
      where: { id },
      data: {
        status: "PAID",
        subtotal,
        discount,
        tax,
        total,
        closedById: session.user.id,
        closedAt: now,
      },
    }),
    prisma.payment.create({
      data: {
        tabId: id,
        amount: total,
        method,
        createdById: session.user.id,
      },
    }),
  ]);

  return NextResponse.json({ success: true, total });
}
