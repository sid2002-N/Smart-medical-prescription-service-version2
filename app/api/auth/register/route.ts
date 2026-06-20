import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { createToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().min(2),
  role: z.enum(["PATIENT", "DOCTOR", "PHARMACY"]),
  phone: z.string().optional(),
  // Patient fields
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  bloodType: z.string().optional(),
  insuranceProvider: z.string().optional(),
  // Doctor fields
  licenseNumber: z.string().optional(),
  hospital: z.string().optional(),
  specialty: z.string().optional(),
  yearsExperience: z.number().optional(),
  // Pharmacy fields
  pharmacyName: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  pharmacyLicense: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message || "Invalid data" }, { status: 400 });
  }

  const { email, password, fullName, role, phone, ...rest } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      passwordHash,
      fullName,
      role,
      phone: phone || null,
      isVerified: role === "PATIENT", // Doctors and pharmacies need admin approval
      ...(role === "PATIENT"
        ? {
            patient: {
              create: {
                dateOfBirth: rest.dateOfBirth ? new Date(rest.dateOfBirth) : null,
                gender: rest.gender || null,
                bloodType: rest.bloodType || null,
                insuranceProvider: rest.insuranceProvider || null,
              },
            },
          }
        : role === "DOCTOR"
        ? {
            doctor: {
              create: {
                licenseNumber: rest.licenseNumber || `TMP-${Date.now()}`,
                hospital: rest.hospital || "",
                specialty: rest.specialty || "",
                yearsExperience: rest.yearsExperience || 0,
              },
            },
          }
        : {
            pharmacy: {
              create: {
                licenseNumber: rest.pharmacyLicense || `TMP-${Date.now()}`,
                name: rest.pharmacyName || fullName,
                address: rest.address || "",
                city: rest.city || "",
              },
            },
          }),
    },
  });

  const token = await createToken({ sub: user.id, email: user.email, role: user.role as "PATIENT" | "DOCTOR" | "PHARMACY" });
  const res = NextResponse.json({ user: { id: user.id, email: user.email, role: user.role, name: user.fullName } }, { status: 201 });
  res.cookies.set("sanctuary_session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/",
    maxAge: 604800,
  });
  return res;
}
