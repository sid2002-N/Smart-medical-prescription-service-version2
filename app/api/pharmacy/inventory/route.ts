import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const addSchema = z.object({
  medicationName: z.string(),
  stock: z.number().int().min(0),
  unit: z.string().default("tablets"),
  batchNumber: z.string().optional(),
  expiresAt: z.string().optional(),
  reorderLevel: z.number().int().min(0).default(10),
});

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== "PHARMACY") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pharmacy = await prisma.pharmacy.findUnique({ where: { userId: s.sub } });
  if (!pharmacy) return NextResponse.json([]);

  const inventory = await prisma.inventory.findMany({
    where: { pharmacyId: pharmacy.id },
    orderBy: { medicationName: "asc" },
  });
  return NextResponse.json(inventory);
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "PHARMACY") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pharmacy = await prisma.pharmacy.findUnique({ where: { userId: s.sub } });
  if (!pharmacy) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = addSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const item = await prisma.inventory.create({
    data: {
      pharmacyId: pharmacy.id,
      ...parsed.data,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
