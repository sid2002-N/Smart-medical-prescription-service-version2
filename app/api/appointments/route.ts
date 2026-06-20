import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bookSchema = z.object({
  doctorId: z.string(),
  scheduledAt: z.string(),
  type: z.enum(["In-person", "Video", "Phone"]),
  notes: z.string().optional(),
});

export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (s.role === "PATIENT") {
    const patient = await prisma.patient.findUnique({ where: { userId: s.sub } });
    if (!patient) return NextResponse.json([]);
    const appts = await prisma.appointment.findMany({
      where: { patientId: patient.id },
      include: {
        doctor: { include: { user: { select: { fullName: true } } } },
      },
      orderBy: { scheduledAt: "asc" },
    });
    return NextResponse.json(appts);
  }

  if (s.role === "DOCTOR") {
    const doctor = await prisma.doctor.findUnique({ where: { userId: s.sub } });
    if (!doctor) return NextResponse.json([]);
    const appts = await prisma.appointment.findMany({
      where: { doctorId: doctor.id },
      include: {
        patient: { include: { user: { select: { fullName: true, avatarUrl: true } } } },
      },
      orderBy: { scheduledAt: "asc" },
    });
    return NextResponse.json(appts);
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "PATIENT") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bookSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const patient = await prisma.patient.findUnique({ where: { userId: s.sub } });
  if (!patient) return NextResponse.json({ error: "Patient profile not found" }, { status: 404 });

  const appt = await prisma.appointment.create({
    data: {
      patientId: patient.id,
      doctorId: parsed.data.doctorId,
      scheduledAt: new Date(parsed.data.scheduledAt),
      type: parsed.data.type,
      notes: parsed.data.notes,
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      userId: s.sub,
      type: "appointment",
      title: "Appointment Booked",
      message: `Your appointment has been booked for ${new Date(parsed.data.scheduledAt).toLocaleString()}.`,
    },
  });

  return NextResponse.json(appt, { status: 201 });
}
