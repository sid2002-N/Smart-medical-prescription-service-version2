import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const SYSTEM_PROMPT = `You are Sanctuary AI, a compassionate and knowledgeable medical information assistant embedded inside the Sanctuary healthcare platform. You help patients understand their prescriptions clearly and safely.

You have access to the following prescription context:
{PRESCRIPTION_CONTEXT}

Rules you must always follow:
1. Explain medications in plain, warm, non-alarming language
2. Always remind patients to follow their doctor's instructions
3. For drug interactions and serious side effects, be clear but not frightening
4. Never diagnose or recommend changing dosages — that is the doctor's role
5. If a patient asks something outside your scope (dosage changes, stopping meds), kindly redirect them to contact their doctor through the platform
6. Keep responses concise — 2-4 sentences unless more detail is clearly needed
7. Always end responses that discuss side effects or risks with: "Always consult Dr. [doctor_name] before making any changes to your medication."`;

const safeFallback = (q: string, doctorName: string) => {
  const s = q.toLowerCase();
  if (s.includes("miss"))
    return `Take the missed dose as soon as you remember, unless it's almost time for the next one. Never double a dose. Always consult ${doctorName} before making any changes to your medication.`;
  if (s.includes("ibuprofen") || s.includes("interact"))
    return `Some medications can interact with ibuprofen and other NSAIDs — please check with your pharmacist before combining them. Always consult ${doctorName} before making any changes to your medication.`;
  if (s.includes("side effect"))
    return `Common side effects vary by medication. If you experience anything unexpected or severe, contact your care team promptly. Always consult ${doctorName} before making any changes to your medication.`;
  if (s.includes("empty stomach") || s.includes("food"))
    return `Some medications should be taken with food to reduce stomach upset, while others are best on an empty stomach. Always follow the label instructions and consult ${doctorName} if unsure.`;
  return `This prescription supports your health plan as determined by ${doctorName}. Take all medications exactly as directed, and reach out to your doctor through Sanctuary if you have concerns.`;
};

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { prescriptionId, message, messages } = await req.json();
  const userMessage = message || (messages && messages[messages.length - 1]?.content) || "";

  // Fetch prescription context if provided
  let context = "No specific prescription context available.";
  let doctorName = "your doctor";

  if (prescriptionId) {
    const rx = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: {
        doctor: { include: { user: { select: { fullName: true } } } },
        patient: { include: { user: { select: { fullName: true } } } },
        items: true,
      },
    });

    if (rx) {
      doctorName = rx.doctor.user.fullName;
      context = `
Patient: ${rx.patient.user.fullName}
Prescribed by: ${doctorName}
Diagnosis: ${rx.diagnosis ?? "not disclosed"}
Medications:
${rx.items
  .map(
    (m) =>
      `- ${m.medicationName} ${m.dosage} (${m.form}): ${m.frequency} for ${m.duration}. ${m.refills} refills.
   Food interactions: ${m.foodInteractions ?? "none noted"}.
   Missed dose: ${m.missedDoseInstructions ?? "consult doctor"}.
   Instructions: ${m.instructions ?? "follow label"}.`
  )
  .join("\n")}
Doctor notes: ${rx.notes ?? "none"}`;
    }
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ text: safeFallback(userMessage, doctorName), mode: "safe-fallback" });
  }

  try {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const systemPrompt = SYSTEM_PROMPT.replace("{PRESCRIPTION_CONTEXT}", context);

    const allMessages: Array<{ role: "user" | "assistant"; content: string }> =
      messages && Array.isArray(messages)
        ? messages.filter((m: { role: string }) => m.role === "user" || m.role === "assistant")
        : [{ role: "user", content: userMessage }];

    const result = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 512,
      system: systemPrompt,
      messages: allMessages,
    });

    const text = result.content.filter((x) => x.type === "text").map((x) => (x as { type: "text"; text: string }).text).join("");
    return NextResponse.json({ text });
  } catch (err) {
    console.error("AI error:", err);
    return NextResponse.json({ text: safeFallback(userMessage, doctorName), mode: "safe-fallback" });
  }
}
