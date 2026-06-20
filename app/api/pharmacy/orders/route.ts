import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "PHARMACY") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pharmacy = await prisma.pharmacy.findUnique({ where: { userId: s.sub } });
  if (!pharmacy) return NextResponse.json([]);

  const orders = await prisma.pharmacyOrder.findMany({
    where: { pharmacyId: pharmacy.id },
    include: {
      prescription: {
        include: {
          doctor: { include: { user: { select: { fullName: true } } } },
          patient: { include: { user: { select: { fullName: true } } } },
          items: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}
