import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s || s.role !== "PHARMACY") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const item = await prisma.inventory.update({
    where: { id },
    data: {
      ...(typeof body.stock === "number" ? { stock: body.stock } : {}),
      ...(body.medicationName ? { medicationName: body.medicationName } : {}),
      updatedAt: new Date(),
    },
  });
  return NextResponse.json(item);
}
