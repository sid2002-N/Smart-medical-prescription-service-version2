"use client";
import { useMemo, useState, useEffect } from "react";
import { Shell } from "./Core";
import { Icon } from "./Icon";
import { useAuth } from "@/lib/useAuth";

/* ─── Dashboard ─── */
export function Dashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.fullName?.split(" ")[0] || "there";

  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    Promise.all([
      fetch("/api/appointments").then((r) => r.ok ? r.json() : []),
      fetch("/api/prescriptions").then((r) => r.ok ? r.json() : []),
    ]).then(([appts, rxList]) => {
      setAppointments(appts);
      setPrescriptions(rxList);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const nextAppt = appointments.find((a) => ["PENDING", "CONFIRMED"].includes(a.status));
  const activeRx = prescriptions.filter((r) => !["DISPENSED", "CANCELLED"].includes(r.status));

  return (
    <Shell active="home">
      <main className="page">
        <span className="eyebrow">{dateStr}</span>
        <h1 className="title">{greeting}, {firstName}.</h1>
        <p className="subtitle">Here is what is happening with your care today.</p>
        <div className="grid dashboard-grid">
          <div>
            {nextAppt ? (
              <NextApptCard appt={nextAppt} />
            ) : (
              <section className="hero-card">
                <span className="pill"><Icon name="event_available" />No upcoming appointments</span>
                <h2>Book your next visit</h2>
                <p>Connect with a specialist at your convenience.</p>
                <div className="hero-actions">
                  <a href="/specialists" className="btn btn-outline"><Icon name="search" />Find a specialist</a>
                </div>
              </section>
            )}
            <HealthStats />
          </div>
          <aside className="grid">
            <MedicationList prescriptions={activeRx} loading={loading} />
            <section className="card">
              <span className="eyebrow">Find care</span>
              <h2 className="section-title">Need another specialist?</h2>
              <p className="subtitle">Browse verified clinicians and book a time that works for you.</p>
              <a href="/specialists" className="btn btn-primary"><Icon name="search" />Find a specialist</a>
            </section>
          </aside>
        </div>
      </main>
    </Shell>
  );
}

function NextApptCard({ appt }: { appt: any }) {
  const doctorName = appt.doctor?.user?.fullName || "Your Doctor";
  const specialty = appt.doctor?.specialty || "";
  const scheduledAt = new Date(appt.scheduledAt);
  const timeStr = scheduledAt.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return (
    <section className="hero-card">
      <span className="pill"><Icon name="event_available" />Next appointment</span>
      <h2>{doctorName}</h2>
      <p>{specialty} · {timeStr} · {appt.type}</p>
      <div className="hero-actions">
        {appt.type === "Video" && (
          <button className="btn btn-outline"><Icon name="videocam" />Join visit</button>
        )}
        <button className="btn btn-outline">Reschedule</button>
      </div>
    </section>
  );
}

function HealthStats() {
  return (
    <section className="card" style={{ marginTop: 22 }}>
      <h2 className="section-title">Health snapshot</h2>
      <div className="grid stats">
        {[["favorite", "72", "BPM"], ["directions_walk", "6,240", "Steps"], ["water_drop", "118/76", "Blood pressure"]].map((x) => (
          <div className="stat" key={x[2]}>
            <span className="stat-icon"><Icon name={x[0]} /></span>
            <div><b>{x[1]}</b><span className="muted">{x[2]}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function MedicationList({ prescriptions, loading }: { prescriptions: any[]; loading: boolean }) {
  const allMeds = prescriptions.flatMap((r: any) => r.items || []).slice(0, 4);
  return (
    <section className="card">
      <h2 className="section-title">Today&apos;s medications</h2>
      {loading ? (
        <p className="muted">Loading…</p>
      ) : allMeds.length === 0 ? (
        <p className="muted">No active medications.</p>
      ) : (
        <div className="list">
          {allMeds.map((m: any, i: number) => (
            <div className="list-item" key={m.id || m.medicationName}>
              <span className="stat-icon"><Icon name="pill" /></span>
              <div className="grow">
                <b>{m.medicationName} {m.dosage}</b>
                <div className="muted">{i === 0 ? "8:00 AM" : "8:00 PM"} · {m.frequency}</div>
              </div>
              <Icon name={i === 0 ? "check_circle" : "schedule"} />
            </div>
          ))}
        </div>
      )}
      {prescriptions.length > 0 && (
        <a className="btn btn-soft" href={`/prescriptions/${prescriptions[0].id}`}>View prescription</a>
      )}
    </section>
  );
}

/* ─── Specialists ─── */
export function Specialists() {
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [dbDoctors, setDbDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (specialty !== "All") params.set("specialty", specialty);
    fetch(`/api/doctors?${params}`).then((r) => r.json()).then(setDbDoctors).catch(() => {}).finally(() => setLoading(false));
  }, [search, specialty]);

  return (
    <Shell active="schedule">
      <main className="page">
        <span className="eyebrow">Trusted clinical network</span>
        <h1 className="title">Find your specialist</h1>
        <p className="subtitle">Carefully vetted experts, ready to listen.</p>
        <div className="search-row">
          <div className="search">
            <Icon name="search" />
            <input className="input" placeholder="Search by doctor, specialty, or hospital" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-outline"><Icon name="tune" />Filters</button>
        </div>
        <div className="chips">
          {["All", "Cardiology", "Dermatology", "Neurology", "Pediatrics", "Orthopedics"].map((s) => (
            <button className={`chip ${specialty === s ? "active" : ""}`} onClick={() => setSpecialty(s)} key={s}>{s}</button>
          ))}
        </div>
        <div className="grid doctor-grid">
          {loading ? (
            <p className="muted">Loading specialists…</p>
          ) : dbDoctors.length === 0 ? (
            <p className="muted">No specialists found.</p>
          ) : (
            dbDoctors.map((d) => <DoctorCard key={d.id} doctor={d} />)
          )}
        </div>
      </main>
    </Shell>
  );
}

function DoctorCard({ doctor: d }: { doctor: any }) {
  const name = d.user?.fullName || d.fullName || "Unknown Doctor";
  const initials = name.split(" ").filter((w: string) => w).map((w: string) => w[0]).join("").slice(0, 2);
  return (
    <article className="card doctor-card">
      <div className="doctor-cover">
        <div className="doctor-avatar">{initials}</div>
      </div>
      <div className="doctor-content">
        <span className="pill"><Icon name="verified" />{d.specialty}</span>
        <h3>{name}</h3>
        <p className="muted">{d.hospital}</p>
        <div className="doctor-meta">
          <span>★ <b>{d.rating.toFixed(1)}</b> <span className="muted">({d.reviewCount})</span></span>
          <b>${d.fee}</b>
        </div>
        <a className="btn btn-primary" href={`/specialists/${d.id}`}>View availability</a>
      </div>
    </article>
  );
}
