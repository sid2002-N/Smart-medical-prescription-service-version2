"use client";
import { useState, useEffect } from "react";
import { Shell } from "./Core";
import { Icon } from "./Icon";

export function Prescription({ id }: { id: string }) {
  const [rx, setRx] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState([{ role: "ai", text: "Hi! I can explain your prescription in plain language. What would you like to understand?" }]);
  const [text, setText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!id || id === "me") {
      // Load the patient's first active prescription
      fetch("/api/prescriptions").then((r) => r.ok ? r.json() : []).then((list) => {
        const active = list.find((r: any) => r.status !== "CANCELLED");
        if (active) setRx(active);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      fetch(`/api/prescriptions/${id}`).then((r) => r.ok ? r.json() : null).then((data) => { setRx(data); setLoading(false); }).catch(() => setLoading(false));
    }
  }, [id]);

  async function send(q = text) {
    if (!q.trim()) return;
    setMessages((x) => [...x, { role: "user", text: q }]);
    setText("");
    setAiLoading(true);
    try {
      const r = await fetch("/api/ai/prescription-chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prescriptionId: rx?.id, message: q }),
      });
      const data = await r.json();
      setMessages((x) => [...x, { role: "ai", text: data.text || "I'm sorry, I couldn't process that. Please try again." }]);
    } catch {
      setMessages((x) => [...x, { role: "ai", text: "I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setAiLoading(false);
    }
  }

  const doctorName = rx?.doctor?.user?.fullName || "your doctor";
  const issuedDate = rx?.issuedAt ? new Date(rx.issuedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";

  const timelineSteps = [
    { label: "Sent by doctor", done: true },
    { label: "Received by pharmacy", done: ["PROCESSING", "READY_FOR_PICKUP", "DISPENSED"].includes(rx?.status) },
    { label: "Verified and prepared", done: ["READY_FOR_PICKUP", "DISPENSED"].includes(rx?.status) },
    { label: rx?.status === "DISPENSED" ? "Dispensed ✓" : rx?.order?.binNumber ? `Ready at bin ${rx.order.binNumber}` : "Ready for pickup", done: ["READY_FOR_PICKUP", "DISPENSED"].includes(rx?.status) },
  ];

  if (loading) return <Shell active="meds"><main className="page"><p className="muted">Loading prescription…</p></main></Shell>;
  if (!rx) return <Shell active="meds"><main className="page"><div className="empty"><Icon name="receipt_long" /><p>No prescription found.</p><a href="/specialists" className="btn btn-primary">Book appointment</a></div></main></Shell>;

  return (
    <Shell active="meds">
      <main className="page">
        <span className="eyebrow">Prescription · {rx.id?.slice(0, 8).toUpperCase()}</span>
        <h1 className="title">Your treatment plan</h1>
        <p className="subtitle">Prescribed by {doctorName} · {issuedDate}</p>
        <div className="grid profile-columns">
          <section className="grid">
            <div className="card">
              <div className="doctor-meta">
                <h2 className="section-title">Medications</h2>
                <span className={`pill ${rx.status === "READY_FOR_PICKUP" ? "" : rx.status === "DISPENSED" ? "blue" : "warn"}`}>
                  <Icon name="circle" />{rx.status?.replace(/_/g, " ")}
                </span>
              </div>
              {(rx.items || []).map((m: any) => (
                <div className="med-card" key={m.id}>
                  <h3>{m.medicationName} <span className="muted">{m.dosage}</span></h3>
                  <p>{m.form} · {m.frequency} · {m.duration}</p>
                  {m.instructions && <p className="muted">{m.instructions}</p>}
                  {m.foodInteractions && (
                    <p className="muted"><Icon name="restaurant" /> {m.foodInteractions}</p>
                  )}
                  <span className="pill">{m.refills} refill{m.refills !== 1 ? "s" : ""} remaining</span>
                </div>
              ))}
              {rx.diagnosis && (
                <div className="med-card">
                  <h3>Diagnosis</h3>
                  <p className="muted">{rx.diagnosis}</p>
                </div>
              )}
            </div>
            <div className="card">
              <h2 className="section-title">Pickup progress</h2>
              <div className="timeline">
                {timelineSteps.map((step) => (
                  <div className={`timeline-step ${step.done ? "done" : ""}`} key={step.label}>
                    <span className="timeline-line"><i className="timeline-dot" /></span>
                    <div>
                      <b>{step.label}</b>
                      <p className="muted">{rx.order?.pharmacy?.name || "Sanctuary Pharmacy"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <aside className="card ai-panel">
            <span className="pill"><Icon name="auto_awesome" />Sanctuary AI</span>
            <h2 className="section-title">Ask about your medicine</h2>
            <div className="chips">
              {["Common side effects?", "Take with ibuprofen?", "What if I miss a dose?", "Take on empty stomach?", "Why was this prescribed?"].map((q) => (
                <button className="chip" onClick={() => send(q)} key={q}>{q}</button>
              ))}
            </div>
            <div className="chat">
              {messages.map((m, i) => (
                <div className={`bubble ${m.role}`} key={i}>{m.text}</div>
              ))}
              {aiLoading && <div className="bubble ai">Thinking…</div>}
            </div>
            <div className="chat-input">
              <input className="input" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask a medication question" />
              <button className="icon-btn" onClick={() => send()}><Icon name="arrow_upward" /></button>
            </div>
            <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>For education only. Always follow your doctor&apos;s instructions.</p>
          </aside>
        </div>
      </main>
    </Shell>
  );
}
