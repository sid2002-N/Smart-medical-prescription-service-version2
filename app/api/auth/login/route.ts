import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  role: z.enum(["PATIENT", "DOCTOR", "PHARMACY"]),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Check your sign-in details." }, { status: 400 });
  }
  const { email, password, role } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return NextResponse.json({ error: "Email, password, or role is incorrect." }, { status: 401 });
  }
  if (user.role !== role) {
    return NextResponse.json({ error: "Email, password, or role is incorrect." }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Email, password, or role is incorrect." }, { status: 401 });
  }

  const token = await createToken({ sub: user.id, email: user.email, role: user.role as "PATIENT" | "DOCTOR" | "PHARMACY" | "ADMIN" });
  const res = NextResponse.json({ user: { id: user.id, email: user.email, role: user.role, name: user.fullName } });
  res.cookies.set("sanctuary_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/",
    maxAge: 604800,
  });
  return res;
}
