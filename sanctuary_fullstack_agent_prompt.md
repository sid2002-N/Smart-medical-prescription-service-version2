# Sanctuary — AI-Powered Medical Prescription Platform
## Full-Stack Development Agent Prompt

---

## MISSION

Build **Sanctuary**, a HIPAA-conscious smart medical prescription web application with three distinct user roles: **Patient**, **Doctor**, and **Pharmacy**. The app has already been fully designed in HTML mockups — your job is to faithfully implement those designs as a production-grade, database-backed, AI-integrated web application.

---

## DESIGN SYSTEM (MANDATORY — DO NOT DEVIATE)

Every UI screen must replicate the provided mockups exactly. Extract these tokens and apply them globally:

**Color Palette (Tailwind custom tokens):**
```js
colors: {
  primary: "#016064",
  "primary-container": "#2c797d",
  "primary-fixed": "#a6eff3",
  "primary-fixed-dim": "#8ad3d7",
  secondary: "#006876",
  "secondary-container": "#69e8fe",
  "secondary-fixed": "#9eefff",
  "secondary-fixed-dim": "#55d7ed",
  tertiary: "#005b8e",
  "tertiary-container": "#0074b3",
  "tertiary-fixed": "#cee5ff",
  "tertiary-fixed-dim": "#96ccff",
  surface: "#f8fafb",
  "surface-container-lowest": "#ffffff",
  "surface-container-low": "#f2f4f5",
  "surface-container": "#eceeef",
  "surface-container-high": "#e6e8e9",
  "surface-container-highest": "#e1e3e4",
  "on-surface": "#191c1d",
  "on-surface-variant": "#3e494a",
  "outline": "#6e797a",
  "outline-variant": "#bdc9ca",
  error: "#ba1a1a",
  "error-container": "#ffdad6",
  "on-primary": "#ffffff",
  "on-secondary": "#ffffff",
  "on-tertiary": "#ffffff",
  "on-primary-container": "#cafcff",
  "on-secondary-container": "#006774",
  "on-tertiary-container": "#ecf4ff",
  "inverse-surface": "#2e3132",
  "inverse-on-surface": "#eff1f2",
  "inverse-primary": "#8ad3d7",
}
```

**Typography:**
- Headlines: `Manrope` (weights 700, 800) — page titles, card headers, doctor names
- Body/Labels: `Inter` (weights 400, 500, 600) — form labels, descriptions, table content

**Corner Radius:** `rounded-2xl` (1rem), `rounded-3xl` (1.5rem), `rounded-[2rem]`, `rounded-[2.5rem]` — use generously, never sharp corners on cards

**Elevation:** Use `shadow-[0px_20px_40px_rgba(0,32,33,0.06)]` for card shadows, `shadow-lg shadow-primary/20` for CTAs

**Gradient primary button:** `bg-gradient-to-br from-primary to-primary-container`

**Icons:** Google Material Symbols Outlined only — load from CDN:
`https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1`

**Glass effect:** `background: rgba(255,255,255,0.8); backdrop-filter: blur(12px);`

---

## TECH STACK

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS v3 with custom design tokens above |
| Database | PostgreSQL via Prisma ORM |
| Authentication | NextAuth.js v5 with Credentials + Google OAuth |
| AI Integration | Anthropic Claude API (`claude-sonnet-4-6`) |
| File Storage | AWS S3 (or Cloudinary) for medical docs, avatars, CVs |
| Real-time | Pusher or Supabase Realtime (notifications, appointment status) |
| Email | Resend or Nodemailer (appointment confirmations, OTP) |
| Maps | Google Maps JavaScript API (pharmacy registration) |
| Validation | Zod (server) + React Hook Form (client) |
| State | Zustand or React Context |
| Testing | Vitest + Playwright (E2E) |

---

## DATABASE SCHEMA (Prisma)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  PATIENT
  DOCTOR
  PHARMACY
  ADMIN
}

enum AppointmentStatus {
  PENDING
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum PrescriptionStatus {
  DRAFT
  SENT_TO_PHARMACY
  PROCESSING
  READY_FOR_PICKUP
  DISPENSED
  CANCELLED
}

enum OrderStatus {
  INCOMING
  VERIFIED
  DISPENSING
  READY
  COMPLETED
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String?
  role          Role
  isVerified    Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  patient       Patient?
  doctor        Doctor?
  pharmacy      Pharmacy?
  notifications Notification[]
  sessions      Session[]
}

model Patient {
  id                String        @id @default(cuid())
  userId            String        @unique
  user              User          @relation(fields: [userId], references: [id])
  fullName          String
  dateOfBirth       DateTime
  gender            String
  phone             String
  emergencyContact  String?
  insuranceProvider String?
  avatarUrl         String?
  bloodType         String?
  allergies         String[]
  chronicConditions String[]
  appointments      Appointment[]
  prescriptions     Prescription[]
  medicalRecords    MedicalRecord[]
}

model Doctor {
  id               String        @id @default(cuid())
  userId           String        @unique
  user             User          @relation(fields: [userId], references: [id])
  fullName         String
  licenseNumber    String        @unique
  licenseDocUrl    String?
  hospital         String
  specialties      String[]
  yearsExperience  Int
  professionalSummary String?
  cvUrl            String?
  avatarUrl        String?
  rating           Float         @default(0)
  reviewCount      Int           @default(0)
  isVerified       Boolean       @default(false)
  consultationFee  Float?
  availability     Json?         // e.g. { monday: ["09:00","10:00",...], ... }
  appointments     Appointment[]
  prescriptions    Prescription[]
}

model Pharmacy {
  id             String   @id @default(cuid())
  userId         String   @unique
  user           User     @relation(fields: [userId], references: [id])
  name           String
  licenseNumber  String   @unique
  phone          String
  address        String
  city           String
  zipCode        String
  latitude       Float?
  longitude      Float?
  yearEstablished Int?
  isVerified     Boolean  @default(false)
  inventory      Inventory[]
  orders         PharmacyOrder[]
}

model Appointment {
  id          String            @id @default(cuid())
  patientId   String
  doctorId    String
  patient     Patient           @relation(fields: [patientId], references: [id])
  doctor      Doctor            @relation(fields: [doctorId], references: [id])
  scheduledAt DateTime
  status      AppointmentStatus @default(PENDING)
  type        String            // "in-person" | "video" | "phone"
  notes       String?
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt
}

model Prescription {
  id           String             @id @default(cuid())
  patientId    String
  doctorId     String
  pharmacyId   String?
  patient      Patient            @relation(fields: [patientId], references: [id])
  doctor       Doctor             @relation(fields: [doctorId], references: [id])
  status       PrescriptionStatus @default(DRAFT)
  medications  PrescriptionItem[]
  diagnosis    String?
  notes        String?
  issuedAt     DateTime           @default(now())
  expiresAt    DateTime?
  dispensedAt  DateTime?
  order        PharmacyOrder?
}

model PrescriptionItem {
  id             String       @id @default(cuid())
  prescriptionId String
  prescription   Prescription @relation(fields: [prescriptionId], references: [id])
  medicationName String
  dosage         String       // e.g. "20mg"
  form           String       // "Oral Tablet", "Capsule", etc.
  frequency      String       // "1 Tablet Daily"
  duration       String       // "30 Day Supply"
  refills        Int          @default(0)
  instructions   String?
  foodInteractions String?
  missedDoseInstructions String?
}

model MedicalRecord {
  id        String   @id @default(cuid())
  patientId String
  patient   Patient  @relation(fields: [patientId], references: [id])
  type      String   // "lab_result", "imaging", "visit_summary", etc.
  title     String
  fileUrl   String?
  date      DateTime
  notes     String?
  createdAt DateTime @default(now())
}

model Inventory {
  id           String    @id @default(cuid())
  pharmacyId   String
  pharmacy     Pharmacy  @relation(fields: [pharmacyId], references: [id])
  medicationName String
  genericName  String?
  stock        Int
  unit         String    // "tablets", "ml", etc.
  batchNumber  String?
  expiresAt    DateTime?
  reorderLevel Int       @default(10)
  updatedAt    DateTime  @updatedAt
}

model PharmacyOrder {
  id             String       @id @default(cuid())
  prescriptionId String       @unique
  pharmacyId     String
  prescription   Prescription @relation(fields: [prescriptionId], references: [id])
  pharmacy       Pharmacy     @relation(fields: [pharmacyId], references: [id])
  status         OrderStatus  @default(INCOMING)
  binNumber      String?
  readyAt        DateTime?
  completedAt    DateTime?
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt
}

model Notification {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  type      String   // "medication_reminder" | "appointment" | "lab_result" | "security" | "prescription"
  title     String
  message   String
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
}
```

---

## APPLICATION ROUTES & SCREENS

Implement all 14 screens from the provided mockups. Route map:

### Public Routes (no auth)
| Route | Screen | File |
|---|---|---|
| `/` | Role Selection Login | `role_selection_login.html` |
| `/register` | Account Signup – Role Selection | `account_signup-role_selection_with_button.html` |
| `/register/patient` | Patient Registration / Onboarding | `patient_registeration.html` |
| `/register/doctor` | Doctor Registration – Credential Verification | `doctor_registeration.html` |
| `/register/pharmacy` | Pharmacy Registration – Map Pinpoint | `pharmacy_registeration.html` |

### Patient Routes (role: PATIENT)
| Route | Screen | File |
|---|---|---|
| `/dashboard` | Patient Dashboard & Booking | `patient_dashboard_booking.html` |
| `/specialists` | Find a Specialist | `find_a_specialist.html` |
| `/specialists/[id]` | Doctor Profile | `doctors_profile.html` |
| `/prescriptions/[id]` | Prescription Detail + AI Assistant | `prescription_ai_assistant_patient.html` |
| `/profile` | Patient Profile | `patient_profile.html` |
| `/notifications` | Notification History | `notification_History.html` |

### Doctor Routes (role: DOCTOR)
| Route | Screen | File |
|---|---|---|
| `/doctor/appointments` | Doctor Appointment Manager | `docotrs_appointment_manager.html` |
| `/doctor/prescriptions/new` | Prescription Builder | `prescription_builder_doctor.html` |

### Pharmacy Routes (role: PHARMACY)
| Route | Screen | File |
|---|---|---|
| `/pharmacy/operations` | Pharmacy Inventory & Order Manager | `pharmacy_inventory_order_manager.html` |

---

## FEATURE SPECIFICATIONS

### 1. Authentication System
- Role-based login on a single page — user selects role (Patient / Doctor / Pharmacy), then enters credentials
- JWT session stored in HTTP-only cookie
- Google OAuth as secondary option
- Multi-step registration with progress bar (Step 1 role select → Step 2 profile → Step 3 credentials)
- Doctor accounts go into **pending verification** state after registration; admin must approve
- Pharmacy accounts similarly require license verification before activation

### 2. Patient Dashboard (`/dashboard`)
- "Good morning/afternoon/evening, [name]" greeting based on time of day
- Featured "Next Appointment" card with doctor name, specialty, time, and quick action buttons (Join / Reschedule / Cancel)
- Vital stats summary cards (heart rate, steps, etc.) — can be mock data initially
- Active prescriptions quick-view strip
- "Book New Appointment" CTA linking to `/specialists`
- Medication reminders section

### 3. Find a Specialist (`/specialists`)
- Text search bar with real-time filtering against doctor database
- Category filter chips: Cardiology, Dermatology, Neurology, Pediatrics, Orthopedics, etc.
- Doctor cards showing: avatar, name, specialty, hospital, rating, fee, availability badge
- Clicking a card navigates to `/specialists/[id]`

### 4. Doctor Profile (`/specialists/[id]`)
- Hero section: full name, specialty, hospital, verified badge, rating
- "Book Appointment" CTA with date/time slot picker modal
- Bio, education, years of experience
- Patient reviews section
- Availability calendar

### 5. Patient Profile (`/profile`)
- Personal info section (name, DOB, gender, blood type)
- Medical records list with file download links
- Active prescriptions list
- Allergies and chronic conditions chips
- Insurance information card
- Edit profile button

### 6. Doctor Appointment Manager (`/doctor/appointments`)
- Daily schedule header with date navigation (prev/next day)
- Two-column layout: appointment list (left) + detail panel (right)
- Appointment cards with patient name, time, type badge (In-Person / Video), status indicator
- Active/In-Progress card with prominent styling and "Start Consultation" / "Write Prescription" CTAs
- Quick stats: total today, completed, pending, next slot

### 7. Prescription Builder (`/doctor/prescriptions/new`)
- Patient selector (search by name or ID)
- Medication search with autocomplete — query a medication database (use a free API like OpenFDA or a seeded internal list)
- For each medication added: dosage, form, frequency, duration, refill count, special instructions fields
- Diagnosis field
- Doctor notes area
- "Send to Pharmacy" action — triggers `PrescriptionStatus.SENT_TO_PHARMACY` and creates `PharmacyOrder`
- "Save as Draft" action

### 8. Prescription Detail + AI Assistant (`/prescriptions/[id]`)
- Left column: full medication details (dosage, quantity, refills, prescribing doctor, pharmacy location)
- Food & drink interactions card
- Missed dose instructions card
- Right column: **Sanctuary AI** panel (see AI spec below)
- Order tracking timeline: Sent → Verified → Ready for Pickup / Dispensed

### 9. Sanctuary AI — Prescription Assistant
This is the centrepiece AI feature. Implement it as a real streaming chat using the Anthropic API:

```typescript
// System prompt for AI
const PRESCRIPTION_AI_SYSTEM_PROMPT = `
You are Sanctuary AI, a compassionate and knowledgeable medical information assistant 
embedded inside the Sanctuary healthcare platform. You help patients understand their 
prescriptions clearly and safely.

You have access to the following prescription context:
{PRESCRIPTION_CONTEXT}

Rules you must always follow:
1. Explain medications in plain, warm, non-alarming language
2. Always remind patients to follow their doctor's instructions
3. For drug interactions and serious side effects, be clear but not frightening
4. Never diagnose or recommend changing dosages — that is the doctor's role
5. If a patient asks something outside your scope (dosage changes, stopping meds), 
   kindly redirect them to contact their doctor through the platform
6. Keep responses concise — 2-4 sentences unless more detail is clearly needed
7. Always end responses that discuss side effects or risks with:
   "Always consult Dr. [doctor_name] before making any changes to your medication."
`;
```

Suggested quick-action questions (pre-populated chips):
- "What are the common side effects?"
- "Can I take this with Ibuprofen?"
- "Why was this prescribed for me?"
- "Is it safe to take on an empty stomach?"
- "What happens if I miss a dose?"

Stream responses token-by-token using the Anthropic streaming API. Show a typing indicator while streaming.

### 10. Pharmacy Inventory & Order Manager (`/pharmacy/operations`)
- Left panel: **Incoming Orders** list — prescription orders sorted by time received
- Each order card: patient name, medication list, doctor name, timestamp, status badge
- Order detail slide-in panel on click: full prescription details, patient info, status update buttons
- Right panel: **Inventory** table — medication name, stock count, batch, expiry, reorder alert
- Low-stock items highlighted in error color
- "Mark as Ready" / "Mark as Dispensed" buttons update prescription status in real-time
- When status changes → push notification to patient's device

### 11. Notification System
- Notifications stored in DB with `type`, `title`, `message`, `isRead`, `createdAt`
- Notification types with matching icons:
  - `medication_reminder` → pill icon (teal)
  - `appointment` → calendar icon (secondary)
  - `lab_result` → lab_research icon (tertiary)
  - `prescription` → prescriptions icon (primary)
  - `security` → shield icon (error)
- Bell icon in header shows unread count badge
- `/notifications` page groups by Today / Yesterday / Earlier
- Mark-all-read button
- Real-time push via Pusher when pharmacy updates prescription status

---

## API ROUTES (Next.js App Router)

```
POST   /api/auth/register          — Create user (role-specific data)
POST   /api/auth/login             — Return JWT, set cookie
POST   /api/auth/logout            — Clear session
GET    /api/auth/me                — Current user + profile

GET    /api/doctors                — List doctors (with ?specialty= ?search= filters)
GET    /api/doctors/[id]           — Single doctor profile
GET    /api/doctors/[id]/slots     — Available appointment slots

GET    /api/appointments           — List (scoped by role: doctor sees their list, patient sees theirs)
POST   /api/appointments           — Book appointment
PATCH  /api/appointments/[id]      — Update status

GET    /api/prescriptions          — List (scoped by role)
POST   /api/prescriptions          — Create (doctor only)
GET    /api/prescriptions/[id]     — Get single prescription
PATCH  /api/prescriptions/[id]     — Update status (pharmacy or doctor)

POST   /api/ai/prescription-chat   — Stream AI chat response for a prescription
       Body: { prescriptionId, messages: [{role, content}] }

GET    /api/notifications          — Get user notifications
PATCH  /api/notifications/read-all — Mark all as read

GET    /api/pharmacy/orders        — Get pharmacy's incoming orders
PATCH  /api/pharmacy/orders/[id]   — Update order status

GET    /api/pharmacy/inventory     — Get pharmacy inventory
POST   /api/pharmacy/inventory     — Add inventory item
PATCH  /api/pharmacy/inventory/[id] — Update stock

POST   /api/upload                 — Presigned S3 URL for document uploads
```

---

## MIDDLEWARE & SECURITY

```typescript
// middleware.ts
// Protect all routes based on role:
const ROLE_ROUTES = {
  PATIENT: ['/dashboard', '/specialists', '/prescriptions', '/profile'],
  DOCTOR:  ['/doctor'],
  PHARMACY: ['/pharmacy'],
}

// Redirect unauthenticated users to /
// Redirect wrong-role users to their own dashboard
// Add security headers (X-Frame-Options, CSP, etc.)
```

---

## ENVIRONMENT VARIABLES

```env
# Database
DATABASE_URL=postgresql://...

# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Anthropic AI
ANTHROPIC_API_KEY=

# File Storage
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=
AWS_REGION=

# Real-time
PUSHER_APP_ID=
PUSHER_KEY=
PUSHER_SECRET=
PUSHER_CLUSTER=
NEXT_PUBLIC_PUSHER_KEY=
NEXT_PUBLIC_PUSHER_CLUSTER=

# Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=

# Email
RESEND_API_KEY=
```

---

## PROJECT STRUCTURE

```
sanctuary/
├── app/
│   ├── (auth)/
│   │   ├── page.tsx                        # Login — role_selection_login
│   │   ├── register/
│   │   │   ├── page.tsx                    # Role selection signup
│   │   │   ├── patient/page.tsx            # Patient onboarding
│   │   │   ├── doctor/page.tsx             # Doctor credential verification
│   │   │   └── pharmacy/page.tsx           # Pharmacy map registration
│   ├── (patient)/
│   │   ├── dashboard/page.tsx              # Patient dashboard
│   │   ├── specialists/
│   │   │   ├── page.tsx                    # Find a specialist
│   │   │   └── [id]/page.tsx               # Doctor profile
│   │   ├── prescriptions/
│   │   │   └── [id]/page.tsx               # Prescription + AI assistant
│   │   ├── profile/page.tsx                # Patient profile
│   │   └── notifications/page.tsx          # Notification history
│   ├── (doctor)/
│   │   ├── doctor/
│   │   │   ├── appointments/page.tsx       # Appointment manager
│   │   │   └── prescriptions/new/page.tsx  # Prescription builder
│   ├── (pharmacy)/
│   │   └── pharmacy/
│   │       └── operations/page.tsx         # Inventory & orders
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── appointments/route.ts
│   │   ├── doctors/route.ts
│   │   ├── prescriptions/route.ts
│   │   ├── ai/prescription-chat/route.ts   # Streaming AI endpoint
│   │   ├── pharmacy/orders/route.ts
│   │   ├── pharmacy/inventory/route.ts
│   │   ├── notifications/route.ts
│   │   └── upload/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                                 # Reusable: Button, Card, Input, Badge, Modal
│   ├── layout/
│   │   ├── TopAppBar.tsx
│   │   ├── BottomNavBar.tsx                # Role-aware nav
│   │   └── Sidebar.tsx
│   ├── auth/
│   │   ├── RoleSelector.tsx
│   │   └── LoginForm.tsx
│   ├── patient/
│   │   ├── AppointmentCard.tsx
│   │   ├── PrescriptionCard.tsx
│   │   └── VitalStats.tsx
│   ├── doctor/
│   │   ├── AppointmentList.tsx
│   │   ├── PrescriptionBuilder.tsx
│   │   └── MedicationSearch.tsx
│   ├── pharmacy/
│   │   ├── OrderCard.tsx
│   │   └── InventoryTable.tsx
│   ├── ai/
│   │   └── PrescriptionAIChat.tsx          # Streaming AI chat component
│   └── notifications/
│       └── NotificationCard.tsx
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── anthropic.ts                        # AI client setup
│   ├── s3.ts
│   ├── pusher.ts
│   └── validators/                         # Zod schemas
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                             # Seed with realistic demo data
├── middleware.ts
├── tailwind.config.ts                      # Full design token config
└── next.config.ts
```

---

## SEED DATA

Create `prisma/seed.ts` with realistic demo data:

**Demo accounts (auto-login buttons on login page for quick demo):**
| Role | Email | Password | Notes |
|---|---|---|---|
| Patient | sarah@demo.com | demo1234 | Sarah Jenkins, has active prescriptions |
| Doctor | dr.rodriguez@demo.com | demo1234 | Dr. Elena Rodriguez, Cardiologist, 3 appointments today |
| Pharmacy | cvs.west@demo.com | demo1234 | CVS Pharmacy West Side, has incoming orders |

Seed at least:
- 5 doctors with different specialties
- 3 patients with medical history
- 2 pharmacies
- 10 appointments (mix of statuses)
- 5 prescriptions (mix of statuses, including one `READY_FOR_PICKUP` for Sarah)
- Pharmacy inventory with 15 medications (2 low-stock to trigger alerts)
- 8 notifications per user

---

## AI STREAMING IMPLEMENTATION

```typescript
// app/api/ai/prescription-chat/route.ts
import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";

export async function POST(req: NextRequest) {
  const { prescriptionId, messages } = await req.json();

  // Fetch full prescription context
  const prescription = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: {
      medications: true,
      doctor: true,
      patient: true,
    },
  });

  if (!prescription) {
    return new Response("Prescription not found", { status: 404 });
  }

  const context = `
    Patient: ${prescription.patient.fullName}
    Prescribed by: Dr. ${prescription.doctor.fullName}
    Medications: ${prescription.medications.map(m =>
      `${m.medicationName} ${m.dosage} — ${m.frequency} for ${m.duration}. 
       Food interactions: ${m.foodInteractions ?? 'none noted'}.
       Missed dose: ${m.missedDoseInstructions ?? 'consult doctor'}.`
    ).join('\n')}
    Diagnosis: ${prescription.diagnosis ?? 'not disclosed to AI'}
    Doctor notes: ${prescription.notes ?? 'none'}
  `;

  const client = new Anthropic();

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 512,
    system: PRESCRIPTION_AI_SYSTEM_PROMPT.replace("{PRESCRIPTION_CONTEXT}", context),
    messages: messages,
  });

  // Return a ReadableStream for SSE
  const readableStream = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          controller.enqueue(
            new TextEncoder().encode(`data: ${JSON.stringify({ text: chunk.delta.text })}\n\n`)
          );
        }
      }
      controller.enqueue(new TextEncoder().encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(readableStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
```

---

## BOTTOM NAV BAR — ROLE-AWARE

The bottom navigation changes based on role. Use the same `BottomNavBar` component with conditional rendering:

**Patient nav:** Home | Schedule | Meds (active varies) | Profile

**Doctor nav:** Schedule | Patients | Prescriptions | Profile

**Pharmacy nav:** Orders | Inventory | Profile

---

## REAL-TIME PRESCRIPTION STATUS UPDATES

When pharmacy marks an order "Ready for Pickup":
1. Update `PharmacyOrder.status` to `READY` and `Prescription.status` to `READY_FOR_PICKUP`
2. Create a `Notification` for the patient: type `prescription`, title "Prescription Ready", message "Your [medication] prescription is ready at [pharmacy]. Bin #[X]."
3. Trigger Pusher event on channel `private-user-{patientId}` with event `prescription.ready`
4. Patient's open tab receives event and shows a toast notification + updates tracking timeline without page refresh

---

## RESPONSIVE BEHAVIOR

- Mobile-first design (base styles)
- All screens work at 375px minimum width
- Bottom nav visible on mobile, may collapse to sidebar on desktop (≥1024px)
- Cards use single-column on mobile, bento grid on desktop
- Forms stack vertically on mobile, go side-by-side on tablet+

---

## ACCESSIBILITY

- All interactive elements have visible focus states using `ring-2 ring-primary/40`
- Images have descriptive `alt` attributes
- Form inputs have associated `<label>` elements
- Color is never the only means of conveying information (always pair with icon or text)
- Minimum touch target size: 44×44px

---

## IMPLEMENTATION ORDER

Build in this sequence to enable incremental testing:

1. **Project scaffold** — Next.js + Tailwind config with design tokens + font imports
2. **Database** — Prisma schema + migrations + seed script
3. **Auth** — Login/Register pages + NextAuth + role-based middleware
4. **Layout components** — TopAppBar + BottomNavBar (role-aware) + page shell
5. **Patient flow** — Dashboard → Find Specialist → Doctor Profile → Book Appointment
6. **Doctor flow** — Appointment Manager → Prescription Builder → Send to Pharmacy
7. **Pharmacy flow** — Order Manager → Update status → Inventory view
8. **Prescription detail** — Patient-facing prescription page with tracking timeline
9. **AI chat** — Streaming Anthropic integration in prescription detail page
10. **Notifications** — Bell icon + notification history + Pusher real-time events
11. **File uploads** — S3 integration for medical docs, CVs, avatars
12. **Polish** — Animations, loading skeletons, error states, empty states

---

## NOTES

- All pages must exactly match the mockup HTML for colors, spacing, typography, and component shapes — do not improvise the design
- Use `next/image` for all images with appropriate `width`, `height`, and `priority` props
- Never store medical data in localStorage or sessionStorage
- All API routes must validate the session and check role permissions before accessing data
- The AI chat must never be accessible without an authenticated session
- Add `loading.tsx` skeleton files for every route segment

---

*This prompt was generated from 14 HTML design mockups for the Sanctuary healthcare platform.*
