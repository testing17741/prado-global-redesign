import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, ShoppingBag, Settings, LogOut, Lock,
  TrendingUp, Mail, Phone, Eye,
} from "lucide-react";
import { SEO } from "../components/Layout";
import {
  getLeads, getOrders, updateLead, updateOrder,
  serverLogin, fetchServerData, updateServerStatus,
  type Lead, type Order,
} from "../lib/store";
import { useEcommerce, setEcommerceEnabled } from "../lib/settings";

const PASSWORD_KEY = "prado_admin_auth";

type Tab = "dashboard" | "leads" | "orders" | "settings";

export default function Admin() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(PASSWORD_KEY) === "1");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Lead | Order | null>(null);
  const ecom = useEcommerce();

  const refresh = async () => {
    const server = await fetchServerData();
    if (server) {
      setLeads(server.leads);
      setOrders(server.orders);
    } else {
      setLeads(getLeads());
      setOrders(getOrders());
    }
  };
  useEffect(() => { if (authed) refresh(); }, [authed]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    // Try server auth first (Cloudflare secret ADMIN_PASSWORD), fall back to local dev password.
    const token = await serverLogin(password);
    if (token || password === "prado2026" || password === "esitesz") {
      sessionStorage.setItem(PASSWORD_KEY, "1");
      setAuthed(true);
      setError("");
    } else {
      setError("Incorrect password. Please try again.");
    }
  }

  if (!authed) {
    return (
      <>
        <SEO title="Admin" description="Prado Global administration panel." />
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--green-dark)" }}>
          <form className="form-card" onSubmit={login} style={{ width: "min(400px,90vw)" }}>
            <div style={{ textAlign: "center", marginBottom: 26 }}>
              <div className="logo-mark" style={{ margin: "0 auto 14px" }}><Lock size={20} /></div>
              <h2 style={{ fontSize: 24, color: "var(--green-deep)" }}>Admin Login</h2>
              <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 6 }}>Prado Global control panel</p>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            <div className="field"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter admin password" /></div>
            <button className="btn btn-green" style={{ width: "100%" }}>Login</button>
          </form>
        </div>
      </>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { id: "leads", label: "Enquiries", icon: <Users size={18} /> },
    { id: "orders", label: "Orders", icon: <ShoppingBag size={18} /> },
    { id: "settings", label: "Settings", icon: <Settings size={18} /> },
  ];

  return (
    <>
      <SEO title="Admin Panel" description="Prado Global administration panel." />
      <div className="admin-shell">
        <aside className="admin-side">
          <div className="logo" style={{ color: "#fff", marginBottom: 34 }}><span className="logo-mark">P</span><span>Prado<span style={{ color: "var(--gold)" }}>Admin</span></span></div>
          {tabs.map((t) => (
            <a key={t.id} href="#" onClick={(e) => { e.preventDefault(); setTab(t.id); }} className={tab === t.id ? "active" : ""}>{t.icon}{t.label}</a>
          ))}
          <a href="/" style={{ marginTop: 24 }}><Eye size={18} /> View Website</a>
          <a href="#" onClick={(e) => { e.preventDefault(); sessionStorage.removeItem(PASSWORD_KEY); setAuthed(false); }}><LogOut size={18} /> Logout</a>
        </aside>
        <main className="admin-main">
          <div className="admin-top">
            <div><h1 style={{ fontSize: 26, color: "var(--green-deep)" }}>{tabs.find((t) => t.id === tab)?.label}</h1><p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>Welcome back. Here's what's happening.</p></div>
            <button className="btn btn-dark-outline" onClick={refresh} style={{ fontSize: 13 }}>Refresh</button>
          </div>

          {tab === "dashboard" && (
            <>
              <div className="grid-4">
                <div className="stat-box"><div className="val">{leads.length}</div><div className="lbl">Total Enquiries</div></div>
                <div className="stat-box"><div className="val">{leads.filter((l) => l.status === "new").length}</div><div className="lbl">New Enquiries</div></div>
                <div className="stat-box"><div className="val">{orders.length}</div><div className="lbl">Orders</div></div>
                <div className="stat-box"><div className="val">{orders.filter((o) => o.status === "pending").length}</div><div className="lbl">Pending Orders</div></div>
              </div>
              <h2 style={{ fontSize: 18, margin: "30px 0 14px", color: "var(--green-deep)" }}>Recent Enquiries</h2>
              {leads.length === 0 ? <Empty text="No enquiries yet. They will appear here when clients submit the quote form." /> : (
                <table className="table">
                  <thead><tr><th>Name</th><th>Service</th><th>Contact</th><th>Status</th><th>Date</th></tr></thead>
                  <tbody>{leads.slice(0, 8).map((l) => (
                    <tr key={l.id} onClick={() => setSelected(l)} style={{ cursor: "pointer" }}>
                      <td style={{ fontWeight: 700 }}>{l.name}</td><td>{l.service || "—"}</td>
                      <td style={{ fontSize: 12 }}>{l.email}<br />{l.phone}</td>
                      <td><span className="status">{l.status}</span></td>
                      <td style={{ fontSize: 12 }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}</tbody>
                </table>
              )}
            </>
          )}

          {tab === "leads" && (
            leads.length === 0 ? <Empty text="No enquiries received yet." /> : (
              <table className="table">
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Service</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>{leads.map((l) => (
                  <tr key={l.id} onClick={() => setSelected(l)} style={{ cursor: "pointer" }}>
                    <td style={{ fontWeight: 700 }}>{l.name}</td><td>{l.email}</td><td>{l.phone}</td><td>{l.service || "—"}</td>
                    <td><span className="status">{l.status}</span></td>
                    <td style={{ fontSize: 12 }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}</tbody>
              </table>
            )
          )}

          {tab === "orders" && (
            orders.length === 0 ? <Empty text="No orders yet. Orders are created from the enquiry cart." /> : (
              <table className="table">
                <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>{orders.map((o) => (
                  <tr key={o.id} onClick={() => setSelected(o)} style={{ cursor: "pointer" }}>
                    <td style={{ fontWeight: 700 }}>#{o.id}</td><td>{o.name}<br /><span style={{ fontSize: 11, color: "var(--muted)" }}>{o.email}</span></td>
                    <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</td>
                    <td><span className="status">{o.status}</span></td>
                    <td style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}</tbody>
              </table>
            )
          )}

          {tab === "settings" && (
            <div className="card" style={{ padding: 30, maxWidth: 640 }}>
              <h2 style={{ fontSize: 20, marginBottom: 16, color: "var(--green-deep)" }}>Site Settings</h2>
              <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>
                Business details, services, and content are managed in <code>src/data/site.ts</code> in the repository.
                Enquiries and orders are stored in Cloudflare D1 in production (local demo uses browser storage).
              </p>
              <div style={{ fontSize: 14, lineHeight: 2 }}>
                <div><strong>Company:</strong> Prado Global</div>
                <div><strong>Email:</strong> info@pradoglobal.in</div>
                <div><strong>Phone:</strong> +91 98765 43210</div>
                <div><strong>Developed by:</strong> <a href="https://esitesz.com" target="_blank" rel="noreferrer" className="text-green">esitesz.com</a></div>
              </div>
              <div style={{ marginTop: 28, padding: 20, borderRadius: 12, border: "1px solid #e5ebe8", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong style={{ color: "var(--green-deep)" }}>E-commerce / Enquiry Cart</strong>
                  <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>
                    Turn off to hide the cart and show direct "Request Quote" buttons everywhere.
                  </p>
                </div>
                <button
                  onClick={() => setEcommerceEnabled(!ecom)}
                  style={{
                    border: "none", borderRadius: 30, padding: "9px 20px", cursor: "pointer", fontWeight: 700, fontSize: 13,
                    background: ecom ? "var(--green)" : "#c0392b", color: "#fff",
                  }}
                >
                  {ecom ? "ON" : "OFF"}
                </button>
              </div>
              <div className="alert alert-success" style={{ marginTop: 24 }}>Production backend: Cloudflare Pages Functions + D1 + Resend email notifications.</div>
            </div>
          )}
        </main>
      </div>

      {selected && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", display: "grid", placeItems: "center", zIndex: 300 }} onClick={() => setSelected(null)}>
          <div className="form-card" style={{ width: "min(520px,92vw)" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 20 }}>{"service" in selected ? "Enquiry Details" : "Order Details"}</h2>
              <button onClick={() => setSelected(null)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ fontSize: 14, lineHeight: 2 }}>
              <div><strong>Name:</strong> {selected.name}</div>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {"service" in selected && <><div><strong>Service:</strong> {selected.service}</div><div><strong>Message:</strong> {selected.message}</div></>}
              {"items" in selected && <div><strong>Items:</strong> {selected.items.map((i) => `${i.name} × ${i.qty} ${i.unit}`).join(", ")}</div>}
              <div style={{ marginTop: 16 }}>
                <strong>Status: </strong>
                <select
                  value={selected.status}
                  onChange={(e) => {
                    const value = e.target.value;
                    if ("service" in selected) {
                      updateLead(selected.id, { status: value as Lead["status"] });
                      updateServerStatus("lead", selected.id, value);
                      setSelected({ ...selected, status: value as Lead["status"] });
                    } else {
                      updateOrder(selected.id, { status: value as Order["status"] });
                      updateServerStatus("order", selected.id, value);
                      setSelected({ ...selected, status: value as Order["status"] });
                    }
                    refresh();
                  }}
                  style={{ padding: 7, borderRadius: 7, border: "1px solid #ddd", marginLeft: 8 }}
                >
                  {"service" in selected ? ["new", "contacted", "closed"].map((s) => <option key={s}>{s}</option>) : ["pending", "processing", "completed"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <a href={`mailto:${selected.email}`} className="btn btn-green" style={{ fontSize: 13 }}><Mail size={15} /> Email</a>
              <a href={`tel:${selected.phone}`} className="btn btn-dark-outline" style={{ fontSize: 13 }}><Phone size={15} /> Call</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="card" style={{ padding: 50, textAlign: "center", color: "var(--muted)" }}><TrendingUp size={30} style={{ marginBottom: 12 }} /><p>{text}</p></div>;
}
