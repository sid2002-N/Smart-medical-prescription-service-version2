"use client";
import { useState, useEffect } from "react";
import { Shell } from "./Core";
import { Icon } from "./Icon";

export function DoctorProfile({ id }: { id: string }) {
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const [error, setError] = useState("");

  const slots = ["9:00 AM", "10:30 AM", "1:00 PM", "2:30 PM", "4:00 PM"];

  useEffect(() => {
    fetch(`/api/doctors/${id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { setDoctor(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  async function bookAppointment() {
    if (!selectedSlot || !doctor) return;
    setBooking(true);
    setError("");
    try {
      // Book for next Tuesday at the selected slot
      const next = new Date();
      next.setDate(next.getDate() + ((7 - next.getDay() + 2) % 7 || 7));
      const [hourStr, period] = selectedSlot.split(" ");
      const [h, m] = hourStr.split(":");
      let hour = parseInt(h);
      if (period === "PM" && hour !== 12) hour += 12;
      if (period === "AM" && hour === 12) hour = 0;
      next.setHours(hour, parseInt(m), 0, 0);

      const r = await fetch("/api/appointments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ doctorId: doctor.id, scheduledAt: next.toISOString(), type: "In-person" }),
      });

      if (r.ok) {
        setBooked(true);
      } else {
        const err = await r.json();
        setError(err.error || "Booking failed. Please try again.");
      }
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return (
      <Shell active="schedule">
        <main className="page">
          <p className="muted">Loading doctor profile…</p>
        </main>
      </Shell>
    );
  }

  if (!doctor) {
    return (
      <Shell active="schedule">
        <main className="page">
          <div className="empty">
            <p>Doctor not found.</p>
            <a href="/specialists" className="btn btn-primary">Back to specialists</a>
          </div>
        </main>
      </Shell>
    );
  }

  const name = doctor.user?.fullName || "Unknown Doctor";
  const initials = name.split(" ").filter((w: string) => w).map((w: string) => w[0]).join("").slice(0, 2);

  return (
    <Shell active="schedule">
      <main className="page">
        <a href="/specialists" className="muted">← Back to specialists</a>
        <section className="card profile-hero" style={{ marginTop: 16 }}>
          <div className="profile-big-avatar">{initials}</div>
          <div>
            <span className="pill"><Icon name="verified" />Verified specialist</span>
            <h1 className="title">{name}</h1>
            <p className="subtitle">{doctor.specialty} · {doctor.hospital}</p>
            <p>★ <b>{doctor.rating.toFixed(1)}</b> <span className="muted">from {doctor.reviewCount} reviews</span></p>
          </div>
          {booked ? (
            <span className="pill"><Icon name="check_circle" />Appointment requested</span>
          ) : (
            <button className="btn btn-primary" onClick={bookAppointment} disabled={!selectedSlot || booking}>
              {booking ? "Booking…" : selectedSlot ? `Book ${selectedSlot}` : "Select a time"}
            </button>
          )}
        </section>
        <div className="grid profile-columns">
          <section className="card">
            <h2 className="section-title">About {name.replace("Dr. ", "")}</h2>
            <p className="subtitle">{doctor.summary || "Specialist dedicated to patient-centered care."}</p>
            <div className="grid stats">
              {[
                ["workspace_premium", `${doctor.yearsExperience}+`, "Years experience"],
                ["groups", String(doctor.reviewCount + 720), "Patients cared for"],
                ["star", String(doctor.rating.toFixed(1)), "Average rating"],
              ].map((x) => (
                <div className="stat" key={x[2]}>
                  <span className="stat-icon"><Icon name={x[0]} /></span>
                  <div><b>{x[1]}</b><span className="muted">{x[2]}</span></div>
                </div>
              ))}
            </div>
            <h2 className="section-title" style={{ marginTop: 24 }}>Patient approach</h2>
            <p className="subtitle">Appointments are unhurried and collaborative. You leave with a clear plan and plain-language summary.</p>
          </section>
          <aside className="card">
            <h2 className="section-title">Next available</h2>
            <p className="muted">Tuesday, {new Date(Date.now() + 2 * 86400000).toLocaleDateString("en-US", { month: "long", day: "numeric" })}</p>
            <div className="chips">
              {slots.map((t) => (
                <button
                  onClick={() => setSelectedSlot(t)}
                  className={`chip ${selectedSlot === t ? "active" : ""}`}
                  key={t}
                >
                  {t}
                </button>
              ))}
            </div>
            {error && <p className="pill red" style={{ marginTop: 8 }}>{error}</p>}
            {booked && (
              <div className="pill" style={{ marginTop: 8 }}>
                <Icon name="check_circle" />Appointment booked — check your notifications
              </div>
            )}
            <div className="doctor-meta" style={{ marginTop: 16 }}>
              <span>Consultation fee</span>
              <b>${doctor.fee}</b>
            </div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={bookAppointment} disabled={!selectedSlot || booking || booked}>
              {booked ? "Booked ✓" : booking ? "Confirming…" : "Confirm appointment"}
            </button>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
