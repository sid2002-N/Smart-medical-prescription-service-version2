import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = u.searchParams.get("search") || "";
  const specialty = u.searchParams.get("specialty") || "";

  const doctors = await prisma.doctor.findMany({
    where: {
      ...(specialty ? { specialty } : {}),
      ...(q ? { user: { fullName: { contains: q } } } : {}),
    },
    include: {
      user: { select: { fullName: true, avatarUrl: true, email: true } },
    },
    orderBy: { rating: "desc" },
  });

  return NextResponse.json(doctors);
}
