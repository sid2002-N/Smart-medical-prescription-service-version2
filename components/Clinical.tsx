"use client";
import { useState, useEffect } from "react";
import { Shell } from "./Core";
import { Icon } from "./Icon";
import { useAuth } from "@/lib/useAuth";

/* ─── Doctor Appointments ─── */
export function Appointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    fetch("/api/appointments")
      .then((r) => r.ok ? r.json() : [])
      .then((appts) => { setAppointments(appts); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const todayAppts = appointments.filter((a) => {
    const d = new Date(a.scheduledAt);
    return d.toDateString() === today.toDateString();
  });

  const completed = todayAppts.filter((a) => a.status === "COMPLETED").length;
  const remaining = todayAppts.filter((a) => ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(a.status)).length;

  async function updateStatus(id: string, status: string) {
    const r = await fetch(`/api/appointments/${id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status }) });
    if (r.ok) {
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    }
  }

  return (
    <Shell active="schedule">
      <main className="page">
        <span className="eyebrow">Clinical workspace</span>
        <h1 className="title">Today&apos;s appointments</h1>
        <div className="grid stats">
          {[["calendar_today", String(todayAppts.length), "Total today"], ["check_circle", String(completed), "Completed"], ["schedule", String(remaining), "Remaining"]].map((x) => (
            <div className="card stat" key={x[2]}>
              <span className="stat-icon"><Icon name={x[0]} /></span>
              <div><b>{x[1]}</b><span className="muted">{x[2]}</span></div>
            </div>
          ))}
        </div>
        <div className="grid schedule-grid">
          <section className="card">
            <div className="doctor-meta">
              <h2 className="section-title">{dateStr}</h2>
              <button className="btn btn-outline">Today</button>
            </div>
            {loading ? (
              <p className="muted" style={{ padding: 20 }}>Loading appointments…</p>
            ) : todayAppts.length === 0 ? (
              <p className="muted" style={{ padding: 20 }}>No appointments today.</p>
            ) : (
              <div className="list">
                {todayAppts.map((a, i) => {
                  const t = new Date(a.scheduledAt);
                  const timeStr = t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
                  const patientName = a.patient?.user?.fullName || "Unknown";
                  return (
                    <button className={`appt ${selected === i ? "active" : ""}`} onClick={() => setSelected(i)} key={a.id}>
                      <span className="appt-time">{timeStr}</span>
                      <span>
                        <b>{patientName}</b>
                        <small className="muted">{a.type} · {a.status.replace("_", " ")}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
          {todayAppts[selected] ? (
            <AppointmentDetail appt={todayAppts[selected]} onUpdateStatus={updateStatus} />
          ) : (
            <section className="card">
              <p className="muted">Select an appointment to view details.</p>
            </section>
          )}
        </div>
      </main>
    </Shell>
  );
}

function AppointmentDetail({ appt, onUpdateStatus }: { appt: any; onUpdateStatus: (id: string, status: string) => void }) {
  const patientName = appt.patient?.user?.fullName || "Unknown";
  const initials = patientName.split(" ").map((w: string) => w[0]).join("").slice(0, 2);
  const patient = appt.patient;

  return (
    <section className="card">
      <span className="pill"><Icon name="fiber_manual_record" />{appt.status.replace(/_/g, " ")}</span>
      <div className="detail-patient">
        <span className="profile-big-avatar">{initials}</span>
        <div>
          <h2 className="section-title">{patientName}</h2>
          <p className="muted">
            {patient?.gender || "—"} · {patient?.bloodType || "—"} · {patient?.insuranceProvider || "No insurance on file"}
          </p>
        </div>
      </div>
      {appt.notes && (
        <>
          <h3>Visit notes</h3>
          <p className="subtitle">{appt.notes}</p>
        </>
      )}
      <h3>Appointment type</h3>
      <p className="subtitle">{appt.type} consultation</p>
      <div className="hero-actions">
        {appt.status !== "COMPLETED" && (
          <button className="btn btn-primary" onClick={() => onUpdateStatus(appt.id, "IN_PROGRESS")}>
            <Icon name="stethoscope" />Start consultation
          </button>
        )}
        {appt.status !== "COMPLETED" && (
          <button className="btn btn-soft" onClick={() => onUpdateStatus(appt.id, "COMPLETED")}>
            <Icon name="check" />Mark complete
          </button>
        )}
        <a href="/doctor/prescriptions/new" className="btn btn-soft">
          <Icon name="prescriptions" />Write prescription
        </a>
      </div>
    </section>
  );
}

/* ─── Prescription Builder ─── */
export function Builder() {
  const [items, setItems] = useState([{ medicationName: "Lisinopril", dosage: "10 mg", form: "Oral tablet", frequency: "Once daily", duration: "30 days", refills: 2, instructions: "Take at the same time each day." }]);
  const [diagnosis, setDiagnosis] = useState("Hypertension management");
  const [notes, setNotes] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [selectedPharmacyId, setSelectedPharmacyId] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch patients for selector
  useEffect(() => {
    fetch("/api/doctors").then(() => {}).catch(() => {});
    // For demo, use a static list
    setPatients([{ id: "demo-patient", name: "Sarah Jenkins", ref: "PT-00412" }]);
    setSelectedPatientId("demo-patient");
    setPharmacies([{ id: "demo-pharmacy", name: "Sanctuary West Pharmacy" }]);
    setSelectedPharmacyId("demo-pharmacy");
  }, []);

  function addMed() {
    setItems((x) => [...x, { medicationName: "", dosage: "", form: "Oral tablet", frequency: "Once daily", duration: "30 days", refills: 0, instructions: "" }]);
  }

  function removeMed(i: number) {
    setItems((x) => x.filter((_, j) => j !== i));
  }

  function updateMed(i: number, field: string, value: string | number) {
    setItems((x) => x.map((m, j) => j === i ? { ...m, [field]: value } : m));
  }

  async function send(sendToPharmacy: boolean) {
    setLoading(true);
    try {
      const r = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ patientId: selectedPatientId, pharmacyId: sendToPharmacy ? selectedPharmacyId : undefined, diagnosis, notes, items, sendToPharmacy }),
      });
      if (r.ok) {
        setSaved(sendToPharmacy ? "Sent securely to pharmacy ✓" : "Draft saved ✓");
      } else {
        setSaved("Error — please try again");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell active="prescriptions">
      <main className="page">
        <span className="eyebrow">New prescription</span>
        <h1 className="title">Build treatment plan</h1>
        <div className="grid builder">
          <section className="card">
            <label className="field">
              Patient
              <input className="input" value={patients[0]?.name ? `${patients[0].name} · ${patients[0].ref}` : "Sarah Jenkins · PT-00412"} readOnly />
            </label>
            <label className="field">
              Diagnosis
              <input className="input" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} />
            </label>
            <h2 className="section-title">Medications</h2>
            {items.map((m, i) => (
              <div className="med-card" key={i}>
                <div className="doctor-meta">
                  <input className="input" placeholder="Medication name" value={m.medicationName} onChange={(e) => updateMed(i, "medicationName", e.target.value)} style={{ flex: 1 }} />
                  <button className="icon-btn" onClick={() => removeMed(i)}><Icon name="delete" /></button>
                </div>
                <div className="form-grid">
                  <input className="input" placeholder="Dosage (e.g. 10mg)" value={m.dosage} onChange={(e) => updateMed(i, "dosage", e.target.value)} />
                  <input className="input" placeholder="Form" value={m.form} onChange={(e) => updateMed(i, "form", e.target.value)} />
                  <input className="input" placeholder="Frequency" value={m.frequency} onChange={(e) => updateMed(i, "frequency", e.target.value)} />
                  <input className="input" placeholder="Duration" value={m.duration} onChange={(e) => updateMed(i, "duration", e.target.value)} />
                </div>
                <textarea className="input textarea" placeholder="Special instructions" value={m.instructions} onChange={(e) => updateMed(i, "instructions", e.target.value)} />
              </div>
            ))}
            <button className="btn btn-soft" onClick={addMed}><Icon name="add" />Add medication</button>
          </section>
          <aside className="card">
            <h2 className="section-title">Review and send</h2>
            <p className="subtitle">The pharmacy will verify stock and notify the patient as the order progresses.</p>
            <label className="field">
              Pharmacy
              <select className="input" value={selectedPharmacyId} onChange={(e) => setSelectedPharmacyId(e.target.value)}>
                <option value="demo-pharmacy">Sanctuary West Pharmacy</option>
              </select>
            </label>
            <label className="field">
              Notes
              <textarea className="input textarea" placeholder="Notes for patient or pharmacist" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>
            <button className="btn btn-outline" onClick={() => send(false)} disabled={loading}>Save draft</button>
            <button className="btn btn-primary" onClick={() => send(true)} disabled={loading}>
              {loading ? "Sending…" : "Send to pharmacy"}
            </button>
            {saved && <span className="pill">{saved}</span>}
          </aside>
        </div>
      </main>
    </Shell>
  );
}
