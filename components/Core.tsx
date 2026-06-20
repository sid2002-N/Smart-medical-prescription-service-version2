"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import { Icon } from "./Icon";

export type Role = "PATIENT" | "DOCTOR" | "PHARMACY";

// Static demo data used as fallbacks
export const doctors = [
  { id: "elena", name: "Dr. Elena Rodriguez", specialty: "Cardiology", hospital: "St. Joseph Medical Center", rating: 4.9, reviews: 128, fee: 180, initials: "ER", years: 14, summary: "Board-certified cardiologist focused on preventive heart care and confident, sustainable habits." },
  { id: "marcus", name: "Dr. Marcus Chen", specialty: "Dermatology", hospital: "Pacific Skin Institute", rating: 4.8, reviews: 96, fee: 145, initials: "MC", years: 11, summary: "Clinical dermatologist with a calm, patient-first approach." },
  { id: "aisha", name: "Dr. Aisha Patel", specialty: "Neurology", hospital: "Mercy Neuroscience Center", rating: 4.9, reviews: 84, fee: 165, initials: "AP", years: 9, summary: "Neurologist specializing in migraine care and movement disorders." },
  { id: "noah", name: "Dr. Noah Williams", specialty: "Pediatrics", hospital: "Children's Wellness Hospital", rating: 4.7, reviews: 143, fee: 130, initials: "NW", years: 16, summary: "Warm, family-centered care from infancy through adolescence." },
  { id: "sofia", name: "Dr. Sofia Laurent", specialty: "Orthopedics", hospital: "City Sports Medicine", rating: 4.8, reviews: 77, fee: 175, initials: "SL", years: 12, summary: "Orthopedic surgeon specializing in joint preservation and recovery." },
];

export const meds = [
  { name: "Lisinopril", dose: "10 mg", form: "Oral tablet", frequency: "Once daily", duration: "30 days", refills: 2 },
  { name: "Atorvastatin", dose: "20 mg", form: "Oral tablet", frequency: "Once nightly", duration: "30 days", refills: 2 },
];

export const inventory = ["Lisinopril", "Atorvastatin", "Metformin", "Amoxicillin", "Ibuprofen", "Albuterol", "Amlodipine", "Omeprazole", "Gabapentin", "Losartan", "Sertraline", "Azithromycin"].map(
  (name, i) => ({ name, stock: i === 2 ? 6 : i === 8 ? 4 : 38 + i * 7, batch: `B24-${110 + i}`, expiry: `${String((i % 9) + 2).padStart(2, "0")}/2027` })
);

export function Brand() {
  return (
    <a className="brand" href="/">
      <span className="brand-mark">
        <Icon name="health_and_safety" />
      </span>
      <span>Sanctuary</span>
    </a>
  );
}

export function Shell({ children, active = "home" }: { children: React.ReactNode; active?: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const role = (user?.role || "PATIENT") as Role;

  const patient: [string, string, string][] = [
    ["home", "home", "/dashboard"],
    ["calendar_month", "schedule", "/specialists"],
    ["medication", "meds", "/prescriptions/me"],
    ["person", "profile", "/profile"],
  ];
  const doctor: [string, string, string][] = [
    ["calendar_month", "schedule", "/doctor/appointments"],
    ["group", "patients", "/doctor/appointments"],
    ["prescriptions", "prescriptions", "/doctor/prescriptions/new"],
    ["person", "profile", "/profile"],
  ];
  const pharmacy: [string, string, string][] = [
    ["receipt_long", "orders", "/pharmacy/operations"],
    ["inventory_2", "inventory", "/pharmacy/operations"],
    ["person", "profile", "/profile"],
  ];

  const nav = role === "PATIENT" ? patient : role === "DOCTOR" ? doctor : pharmacy;

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
    : role === "PATIENT" ? "SJ" : role === "DOCTOR" ? "ER" : "MT";

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <div className="shell">
      <header className="topbar">
        <Brand />
        <div className="top-actions">
          <a className="icon-btn" href="/notifications" title="Notifications">
            <Icon name="notifications" />
            <NotifBadge />
          </a>
          <button className="avatar" onClick={logout} title="Sign out" style={{ border: 0, cursor: "pointer" }}>
            {initials}
          </button>
        </div>
      </header>
      {children}
      <nav className="bottom-nav">
        {nav.map(([icon, label, href]) => (
          <a key={label} href={href} className={`nav-item ${active === label ? "active" : ""}`}>
            <Icon name={icon} />
            <span>{label[0].toUpperCase() + label.slice(1)}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

function NotifBadge() {
  const { user } = useAuth();
  if (!user) return null;
  // Simple static badge — in production would fetch unread count
  return <span className="badge-dot">!</span>;
}
