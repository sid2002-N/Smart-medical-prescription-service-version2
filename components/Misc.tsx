"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Brand, Shell } from "./Core";
import { Icon } from "./Icon";
import { useAuth } from "@/lib/useAuth";

/* ─── Register ─── */
export function Register() {
  const router = useRouter();
  const [role, setRole] = useState<"PATIENT" | "DOCTOR" | "PHARMACY">("PATIENT");
  const [form, setForm] = useState({ fullName: "", email: "", password: "", phone: "", dateOfBirth: "", gender: "", bloodType: "", licenseNumber: "", hospital: "", specialty: "", pharmacyName: "", address: "", city: "", pharmacyLicense: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(field: string, value: string) { setForm((f) => ({ ...f, [field]: value })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, role }),
      });
      if (r.ok) {
        router.push(role === "PATIENT" ? "/dashboard" : role === "DOCTOR" ? "/doctor/appointments" : "/pharmacy/operations");
      } else {
        const data = await r.json();
        setError(data.error || "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="registration">
      <Brand />
      <div className="progress">
        <span className="done" />
        <span className="done" />
        <span />
      </div>
      <span className="eyebrow">Account setup</span>
      <h1 className="title">Tell us about you.</h1>
      <div className="role-grid">
        {(["PATIENT", "DOCTOR", "PHARMACY"] as const).map((r) => (
          <button className={`role-card ${role === r ? "active" : ""}`} onClick={() => setRole(r)} key={r}>
            <Icon name={r === "PATIENT" ? "person" : r === "DOCTOR" ? "medical_services" : "medication"} />
            <strong>{r[0] + r.slice(1).toLowerCase()}</strong>
            <span className="muted">{r === "PATIENT" ? "Manage my health" : r === "DOCTOR" ? "Clinical care" : "Order fulfillment"}</span>
          </button>
        ))}
      </div>
      <form className="card form-stack" onSubmit={submit}>
        <div className="grid register-grid">
          <label className="field">Full name<input className="input" required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} /></label>
          <label className="field">Email<input className="input" type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
          <label className="field">Phone<input className="input" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
          {role === "PATIENT" && (
            <>
              <label className="field">Date of birth<input className="input" type="date" value={form.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} /></label>
              <label className="field">Gender<select className="input" value={form.gender} onChange={(e) => set("gender", e.target.value)}><option value="">Select</option><option>Male</option><option>Female</option><option>Non-binary</option><option>Prefer not to say</option></select></label>
              <label className="field">Blood type<select className="input" value={form.bloodType} onChange={(e) => set("bloodType", e.target.value)}><option value="">Select</option>{["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(t => <option key={t}>{t}</option>)}</select></label>
            </>
          )}
          {role === "DOCTOR" && (
            <>
              <label className="field">License number<input className="input" required value={form.licenseNumber} onChange={(e) => set("licenseNumber", e.target.value)} /></label>
              <label className="field">Hospital / clinic<input className="input" required value={form.hospital} onChange={(e) => set("hospital", e.target.value)} /></label>
              <label className="field">Specialty<input className="input" required value={form.specialty} onChange={(e) => set("specialty", e.target.value)} /></label>
            </>
          )}
          {role === "PHARMACY" && (
            <>
              <label className="field">Pharmacy name<input className="input" required value={form.pharmacyName} onChange={(e) => set("pharmacyName", e.target.value)} /></label>
              <label className="field">License number<input className="input" required value={form.pharmacyLicense} onChange={(e) => set("pharmacyLicense", e.target.value)} /></label>
              <label className="field">Address<input className="input" required value={form.address} onChange={(e) => set("address", e.target.value)} /></label>
              <label className="field">City<input className="input" required value={form.city} onChange={(e) => set("city", e.target.value)} /></label>
            </>
          )}
        </div>
        <label className="field">Password<input className="input" type="password" minLength={8} required value={form.password} onChange={(e) => set("password", e.target.value)} /></label>
        {error && <div className="pill red">{error}</div>}
        {role !== "PATIENT" && (
          <p className="muted" style={{ fontSize: 13 }}>⚠ {role === "DOCTOR" ? "Doctor" : "Pharmacy"} accounts require admin verification before activation.</p>
        )}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Creating account…" : "Create secure account"}</button>
        <p className="muted">Already have an account? <a href="/">Sign in</a></p>
      </form>
    </main>
  );
}

/* ─── Profile ─── */
export function Profile() {
  const { user } = useAuth();
  const [patientData, setPatientData] = useState<any>(null);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    // Load patient-specific data
    if (user.role === "PATIENT") {
      fetch("/api/prescriptions").then((r) => r.ok ? r.json() : []).then(setPrescriptions);
    }
  }, [user]);

  const name = user?.fullName || "Unknown User";
  const initials = name.split(" ").map((w) => w[0]).join("").slice(0, 2);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  // Dummy medical records for demo
  const demoRecords = [
    { id: "1", title: "Annual blood panel", date: "2026-05-12", type: "lab_result" },
    { id: "2", title: "Cardiology follow-up", date: "2026-04-03", type: "visit_summary" },
  ];

  const activeMeds = prescriptions.flatMap((r: any) => r.items || []).slice(0, 4);

  return (
    <Shell active="profile">
      <main className="page">
        <section className="card profile-hero">
          <div className="profile-big-avatar">{initials}</div>
          <div>
            <span className="eyebrow">Your profile</span>
            <h1 className="title">{name}</h1>
            <p className="subtitle">{user?.email}</p>
          </div>
          <button className="btn btn-outline" onClick={logout}><Icon name="logout" />Sign out</button>
        </section>
        <div className="grid profile-columns">
          <section className="card">
            <h2 className="section-title">Health overview</h2>
            {user?.role === "PATIENT" && (
              <>
                <h3>Allergies</h3>
                <div className="chips">
                  <span className="pill red">Penicillin</span>
                  <span className="pill red">Shellfish</span>
                </div>
                <h3>Chronic conditions</h3>
                <span className="pill">Mild asthma</span>
                <h3>Medical records</h3>
                {demoRecords.map((r, i) => (
                  <div className="list-item" key={r.id}>
                    <span className="stat-icon"><Icon name={i ? "clinical_notes" : "lab_research"} /></span>
                    <div className="grow">
                      <b>{r.title}</b>
                      <p className="muted">{new Date(r.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
                    </div>
                    <Icon name="download" />
                  </div>
                ))}
              </>
            )}
            {user?.role === "DOCTOR" && (
              <>
                <h3>License</h3>
                <p className="muted">Medical professional</p>
                <h3>Contact</h3>
                <p className="muted">{user.phone || "Not provided"}</p>
              </>
            )}
          </section>
          <aside className="grid">
            {user?.role === "PATIENT" && (
              <>
                <section className="card">
                  <h2 className="section-title">Insurance</h2>
                  <p className="eyebrow">Aetna Health Plus</p>
                  <b>Member ID · AHP-2841-9930</b>
                </section>
                <section className="card">
                  <h2 className="section-title">Active medications</h2>
                  {activeMeds.length === 0 ? (
                    <p className="muted">No active medications.</p>
                  ) : (
                    activeMeds.map((m: any) => (
                      <div className="list-item" key={m.id}>
                        <Icon name="pill" />
                        <div>
                          <b>{m.medicationName} {m.dosage}</b>
                          <p className="muted">{m.frequency}</p>
                        </div>
                      </div>
                    ))
                  )}
                </section>
              </>
            )}
          </aside>
        </div>
      </main>
    </Shell>
  );
}

/* ─── Notifications ─── */
export function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.ok ? r.json() : [])
      .then((n) => { setNotifications(n); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications/read-all", { method: "PATCH" });
    setNotifications((n) => n.map((x) => ({ ...x, isRead: true })));
  }

  const typeIcon: Record<string, string> = {
    prescription: "prescriptions",
    appointment: "calendar_month",
    medication_reminder: "pill",
    lab_result: "lab_research",
    security: "shield",
  };

  const now = Date.now();
  const today = notifications.filter((n) => now - new Date(n.createdAt).getTime() < 86400000);
  const yesterday = notifications.filter((n) => {
    const age = now - new Date(n.createdAt).getTime();
    return age >= 86400000 && age < 172800000;
  });
  const earlier = notifications.filter((n) => now - new Date(n.createdAt).getTime() >= 172800000);

  const renderGroup = (label: string, items: any[]) =>
    items.length > 0 ? (
      <section className="card notice-group" key={label} style={{ marginTop: 20 }}>
        <h2 className="section-title">{label}</h2>
        {items.map((n) => (
          <div className="notice" key={n.id}>
            <span className="stat-icon"><Icon name={typeIcon[n.type] || "notifications"} /></span>
            <div className="grow">
              <b>{n.title}</b>
              <p className="muted">{n.message}</p>
              <p className="muted" style={{ fontSize: 11 }}>{new Date(n.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
            </div>
            {!n.isRead && <span className="pill">New</span>}
          </div>
        ))}
      </section>
    ) : null;

  return (
    <Shell>
      <main className="page">
        <div className="doctor-meta">
          <div>
            <span className="eyebrow">Updates</span>
            <h1 className="title">Notifications</h1>
          </div>
          <button className="btn btn-soft" onClick={markAllRead}>Mark all read</button>
        </div>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : notifications.length === 0 ? (
          <div className="empty card" style={{ marginTop: 20 }}>
            <Icon name="notifications_none" />
            <p>No notifications yet.</p>
          </div>
        ) : (
          <>
            {renderGroup("Today", today)}
            {renderGroup("Yesterday", yesterday)}
            {renderGroup("Earlier", earlier)}
          </>
        )}
      </main>
    </Shell>
  );
}
