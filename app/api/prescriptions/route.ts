import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  patientId: z.string(),
  pharmacyId: z.string().optional(),
  diagnosis: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    medicationName: z.string(),
    dosage: z.string(),
    form: z.string(),
    frequency: z.string(),
    duration: z.string(),
    refills: z.number().int().min(0).default(0),
    instructions: z.string().optional(),
    foodInteractions: z.string().optional(),
    missedDoseInstructions: z.string().optional(),
  })),
  sendToPharmacy: z.boolean().default(false),
});

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (s.role === "PATIENT") {
    const patient = await prisma.patient.findUnique({ where: { userId: s.sub } });
    if (!patient) return NextResponse.json([]);
    const rxList = await prisma.prescription.findMany({
      where: { patientId: patient.id },
      include: {
        doctor: { include: { user: { select: { fullName: true } } } },
        items: true,
        order: true,
      },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json(rxList);
  }

  if (s.role === "DOCTOR") {
    const doctor = await prisma.doctor.findUnique({ where: { userId: s.sub } });
    if (!doctor) return NextResponse.json([]);
    const rxList = await prisma.prescription.findMany({
      where: { doctorId: doctor.id },
      include: {
        patient: { include: { user: { select: { fullName: true } } } },
        items: true,
        order: true,
      },
      orderBy: { issuedAt: "desc" },
    });
    return NextResponse.json(rxList);
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "DOCTOR") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const doctor = await prisma.doctor.findUnique({ where: { userId: s.sub } });
  if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

  const { patientId, pharmacyId, diagnosis, notes, items, sendToPharmacy } = parsed.data;

  const rx = await prisma.prescription.create({
    data: {
      patientId,
      doctorId: doctor.id,
      pharmacyId: pharmacyId || null,
      diagnosis,
      notes,
      status: sendToPharmacy ? "SENT_TO_PHARMACY" : "DRAFT",
      items: { create: items },
    },
    include: { items: true, patient: { include: { user: true } } },
  });

  if (sendToPharmacy && pharmacyId) {
    await prisma.pharmacyOrder.create({
      data: { prescriptionId: rx.id, pharmacyId, status: "INCOMING" },
    });

    await prisma.notification.create({
      data: {
        userId: rx.patient.userId,
        type: "prescription",
        title: "Prescription Sent",
        message: `Your doctor has sent a new prescription to your pharmacy.`,
      },
    });
  }

  return NextResponse.json(rx, { status: 201 });
}
