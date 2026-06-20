import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const rx = await prisma.prescription.findUnique({
    where: { id },
    include: {
      doctor: { include: { user: { select: { fullName: true, avatarUrl: true } } } },
      patient: { include: { user: { select: { fullName: true } } } },
      items: true,
      order: { include: { pharmacy: true } },
    },
  });

  if (!rx) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(rx);
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const rx = await prisma.prescription.update({
    where: { id },
    data: { status: body.status },
    include: { patient: { include: { user: true } } },
  });

  return NextResponse.json(rx);
}
