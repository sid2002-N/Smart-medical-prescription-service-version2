import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const patchSchema = z.object({
  status: z.enum(["INCOMING", "VERIFIED", "DISPENSING", "READY", "COMPLETED"]),
  binNumber: z.string().optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  if (!s || s.role !== "PHARMACY") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid status" }, { status: 400 });

  const order = await prisma.pharmacyOrder.update({
    where: { id },
    data: {
      status: parsed.data.status,
      ...(parsed.data.binNumber ? { binNumber: parsed.data.binNumber } : {}),
      updatedAt: new Date(),
    },
    include: {
      prescription: {
        include: {
          patient: { include: { user: true } },
          items: true,
        },
      },
      pharmacy: true,
    },
  });

  // Map order status to prescription status
  const statusMap: Record<string, "SENT_TO_PHARMACY" | "PROCESSING" | "READY_FOR_PICKUP" | "DISPENSED"> = {
    INCOMING: "SENT_TO_PHARMACY",
    VERIFIED: "PROCESSING",
    DISPENSING: "PROCESSING",
    READY: "READY_FOR_PICKUP",
    COMPLETED: "DISPENSED",
  };

  const rxStatus = statusMap[parsed.data.status];
  if (rxStatus) {
    await prisma.prescription.update({
      where: { id: order.prescriptionId },
      data: { status: rxStatus },
    });
  }

  // Notify patient when prescription is ready or dispensed
  if (parsed.data.status === "READY" || parsed.data.status === "COMPLETED") {
    const medNames = order.prescription.items.map((i) => i.medicationName).join(", ");
    const title = parsed.data.status === "READY" ? "Prescription Ready for Pickup" : "Prescription Dispensed";
    const message =
      parsed.data.status === "READY"
        ? `Your prescription (${medNames}) is ready at ${order.pharmacy.name}${order.binNumber ? `. Bin #${order.binNumber}` : ""}.`
        : `Your prescription (${medNames}) has been dispensed.`;

    await prisma.notification.create({
      data: {
        userId: order.prescription.patient.userId,
        type: "prescription",
        title,
        message,
      },
    });
  }

  return NextResponse.json(order);
}
