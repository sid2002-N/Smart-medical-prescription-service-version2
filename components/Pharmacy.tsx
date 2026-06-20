"use client";
import { useState, useEffect } from "react";
import { Shell } from "./Core";
import { Icon } from "./Icon";

export function Pharmacy() {
  const [orders, setOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAddStock, setShowAddStock] = useState(false);
  const [newMed, setNewMed] = useState({ medicationName: "", stock: 0, unit: "tablets", batchNumber: "", reorderLevel: 10 });

  useEffect(() => {
    Promise.all([
      fetch("/api/pharmacy/orders").then((r) => r.ok ? r.json() : []),
      fetch("/api/pharmacy/inventory").then((r) => r.ok ? r.json() : []),
    ]).then(([o, inv]) => { setOrders(o); setInventory(inv); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function updateOrderStatus(orderId: string, status: string) {
    const r = await fetch(`/api/pharmacy/orders/${orderId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (r.ok) {
      const updated = await r.json();
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status: updated.status } : o));
    }
  }

  async function addStock(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/pharmacy/inventory", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(newMed),
    });
    if (r.ok) {
      const item = await r.json();
      setInventory((prev) => [...prev, item]);
      setShowAddStock(false);
      setNewMed({ medicationName: "", stock: 0, unit: "tablets", batchNumber: "", reorderLevel: 10 });
    }
  }

  const selectedOrder = orders[selected];
  const lowStock = inventory.filter((i) => i.stock < i.reorderLevel).length;

  return (
    <Shell active="orders">
      <main className="page">
        <span className="eyebrow">Operations center</span>
        <h1 className="title">Pharmacy operations</h1>
        <p className="subtitle">A clear view of incoming prescriptions and live inventory.</p>
        <div className="grid operations">
          {/* Orders panel */}
          <section className="card">
            <div className="doctor-meta">
              <h2 className="section-title">Incoming orders</h2>
              <span className="pill">{orders.filter((o) => !["COMPLETED"].includes(o.status)).length} active</span>
            </div>
            {loading ? (
              <p className="muted" style={{ padding: 20 }}>Loading orders…</p>
            ) : orders.length === 0 ? (
              <div className="empty"><p>No incoming orders.</p></div>
            ) : (
              <div className="list">
                {orders.map((o, i) => {
                  const patientName = o.prescription?.patient?.user?.fullName || "Unknown";
                  const meds = (o.prescription?.items || []).map((m: any) => m.medicationName).join(", ");
                  return (
                    <button className={`appt ${selected === i ? "active" : ""}`} onClick={() => setSelected(i)} key={o.id}>
                      <span className="stat-icon"><Icon name="prescriptions" /></span>
                      <span>
                        <b>{patientName}</b>
                        <small className="muted">{meds}</small>
                        <span className={`pill ${o.status === "READY" ? "" : o.status === "INCOMING" ? "warn" : ""}`}>{o.status.replace(/_/g, " ")}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
            {selectedOrder && (
              <div className="med-card">
                <span className="eyebrow">Order detail</span>
                <h3>{selectedOrder.prescription?.patient?.user?.fullName}</h3>
                <p>{(selectedOrder.prescription?.items || []).map((m: any) => `${m.medicationName} ${m.dosage}`).join(", ")}</p>
                <p className="muted">Prescribed by {selectedOrder.prescription?.doctor?.user?.fullName}</p>
                {selectedOrder.binNumber && <p className="muted">Bin: {selectedOrder.binNumber}</p>}
                <div className="hero-actions">
                  {selectedOrder.status === "INCOMING" && (
                    <button className="btn btn-soft" onClick={() => updateOrderStatus(selectedOrder.id, "VERIFIED")}>Verify</button>
                  )}
                  {selectedOrder.status === "VERIFIED" && (
                    <button className="btn btn-soft" onClick={() => updateOrderStatus(selectedOrder.id, "DISPENSING")}>Start dispensing</button>
                  )}
                  {selectedOrder.status === "DISPENSING" && (
                    <button className="btn btn-primary" onClick={() => updateOrderStatus(selectedOrder.id, "READY")}>Mark ready</button>
                  )}
                  {selectedOrder.status === "READY" && (
                    <button className="btn btn-primary" onClick={() => updateOrderStatus(selectedOrder.id, "COMPLETED")}>Mark dispensed</button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Inventory panel */}
          <section className="card">
            <div className="doctor-meta">
              <h2 className="section-title">Inventory</h2>
              <div style={{ display: "flex", gap: 8 }}>
                {lowStock > 0 && <span className="pill red">{lowStock} low stock</span>}
                <button className="btn btn-primary" onClick={() => setShowAddStock(true)}><Icon name="add" />Add stock</button>
              </div>
            </div>

            {showAddStock && (
              <form className="med-card form-stack" onSubmit={addStock}>
                <h3>Add inventory item</h3>
                <input className="input" placeholder="Medication name" required value={newMed.medicationName} onChange={(e) => setNewMed((m) => ({ ...m, medicationName: e.target.value }))} />
                <div className="form-grid">
                  <input className="input" type="number" placeholder="Stock qty" required value={newMed.stock || ""} onChange={(e) => setNewMed((m) => ({ ...m, stock: parseInt(e.target.value) || 0 }))} />
                  <input className="input" placeholder="Batch number" value={newMed.batchNumber} onChange={(e) => setNewMed((m) => ({ ...m, batchNumber: e.target.value }))} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn btn-primary">Add</button>
                  <button type="button" className="btn btn-outline" onClick={() => setShowAddStock(false)}>Cancel</button>
                </div>
              </form>
            )}

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Stock</th>
                    <th>Batch</th>
                    <th>Expiry</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => {
                    const isLow = item.stock < item.reorderLevel;
                    const expiry = item.expiresAt ? new Date(item.expiresAt).toLocaleDateString("en-US", { month: "2-digit", year: "numeric" }) : "—";
                    return (
                      <tr key={item.id}>
                        <td><b>{item.medicationName}</b></td>
                        <td className={isLow ? "stock-low" : ""}>{item.stock} {item.unit}</td>
                        <td>{item.batchNumber || "—"}</td>
                        <td>{expiry}</td>
                        <td><span className={`pill ${isLow ? "red" : ""}`}>{isLow ? "Reorder" : "Healthy"}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </Shell>
  );
}
