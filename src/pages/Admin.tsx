import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Users, ShoppingBag, FileText, Settings, Activity, LogOut,
  Menu, X, Eye, RefreshCw, Download, Lock, ShieldCheck, Save, Plus, Trash2, Printer,
} from "lucide-react";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";
import { requestCode, verifyCode, checkSession, logout, adminFetch } from "../lib/auth";
import {
  getLeads, getOrders, getQuotations, getActivity, saveQuotation, logActivity, updateLead, updateOrder,
  type Lead, type Order, type Quotation,
} from "../lib/store";
import { defaultContent, type Content } from "../data/site";

type Tab = "dashboard" | "leads" | "orders" | "quotes" | "content" | "activity" | "settings";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "leads", label: "Enquiries", icon: <Users size={18} /> },
  { id: "orders", label: "Orders", icon: <ShoppingBag size={18} /> },
  { id: "quotes", label: "Quotations", icon: <FileText size={18} /> },
  { id: "content", label: "Website Content", icon: <Settings size={18} /> },
  { id: "activity", label: "Activity Log", icon: <Activity size={18} /> },
  { id: "settings", label: "Settings", icon: <ShieldCheck size={18} /> },
];

export default function Admin() {
  const { content, saveContent, refresh: refreshContent } = useContent();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [devCode, setDevCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [sidebar, setSidebar] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [activity, setActivity] = useState(getActivity());
  const [selected, setSelected] = useState<Lead | Order | null>(null);
  const [notice, setNotice] = useState("");

  async function load() {
    const data = await adminFetch("data");
    if (data) {
      setLeads(data.leads || []);
      setOrders(data.orders || []);
      setQuotes(data.quotations || []);
      setActivity(data.activity || []);
    } else {
      setLeads(getLeads());
      setOrders(getOrders());
      setQuotes(getQuotations());
      setActivity(getActivity());
    }
  }

  useEffect(() => {
    checkSession().then((ok) => {
      setAuthed(ok);
      setEmail(sessionStorage.getItem("prado_local_admin") || "");
      setChecking(false);
      if (ok) load();
    });
  }, []);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await requestCode(email);
    setBusy(false);
    if (!res.ok) {
      setError(res.data?.error || "That email is not allowed to access the console.");
      return;
    }
    setStep("code");
    if (res.data?.devCode) setDevCode(res.data.devCode);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await verifyCode(email, code);
    setBusy(false);
    if (!res.ok) {
      setError(res.data?.error || "Incorrect or expired code.");
      return;
    }
    setAuthed(true);
    logActivity("Login", `${email} signed in`);
    load();
  }

  async function doLogout() {
    await logout();
    setAuthed(false);
    setTab("dashboard");
  }

  async function patch(type: string, id: string, patchData: object) {
    await adminFetch("update", {
      method: "POST",
      body: JSON.stringify({ type, id, patch: patchData }),
    });
    if (type === "lead") updateLead(id, patchData as Partial<Lead>);
    if (type === "order") updateOrder(id, patchData as Partial<Order>);
    logActivity("Update", `${type} ${id} updated`);
    setSelected((s) => (s && s.id === id ? { ...s, ...patchData } as Lead | Order : s));
    load();
  }

  function exportCsv(type: "leads" | "orders") {
    const rows = type === "leads" ? leads : orders;
    const header = type === "leads"
      ? ["ID", "Name", "Email", "Phone", "Service", "Status", "Priority", "Assignee", "Created"]
      : ["ID", "Name", "Email", "Phone", "Items", "Status", "Created"];
    const body = rows.map((r) => type === "leads"
      ? [r.id, r.name, r.email, r.phone, (r as Lead).service, r.status, (r as Lead).priority || "", (r as Lead).assignee || "", r.createdAt]
      : [r.id, r.name, r.email, r.phone, (r as Order).items.map((i) => `${i.name} x${i.qty}`).join("; "), r.status, r.createdAt]);
    const csv = [header, ...body].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `prado-${type}.csv`;
    a.click();
    logActivity("Export", `${type} exported as CSV`);
    load();
  }

  const stats = useMemo(() => {
    const last7 = Date.now() - 7 * 86400000;
    const recent = leads.filter((l) => new Date(l.createdAt).getTime() > last7);
    const byService: Record<string, number> = {};
    leads.forEach((l) => { byService[l.service || "Other"] = (byService[l.service || "Other"] || 0) + 1; });
    return {
      leads: leads.length,
      newLeads: leads.filter((l) => l.status === "new").length,
      week: recent.length,
      orders: orders.length,
      quotes: quotes.length,
      byService: Object.entries(byService).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [leads, orders, quotes]);

  if (checking) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--green-dark)", color: "#fff" }}>Checking session…</div>;
  }

  if (!authed) {
    return (
      <>
        <SEO title="Console" description="Secure access for the Prado Global team." noindex />
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--green-dark)", padding: 20 }}>
          <form className="form-card" onSubmit={step === "email" ? sendCode : verify} style={{ width: "min(420px,94vw)" }}>
            <div style={{ textAlign: "center", marginBottom: 26 }}>
              <div className="logo-mark" style={{ margin: "0 auto 14px" }}><Lock size={20} /></div>
              <h2 style={{ fontSize: 23, color: "var(--green-deep)" }}>Team Console</h2>
              <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 6 }}>Email verification — no password to remember.</p>
            </div>
            {error && <div className="alert alert-error">{error}</div>}
            {step === "email" ? (
              <>
                <div className="field"><label>Work email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></div>
                <button className="btn btn-green" style={{ width: "100%" }} disabled={busy}>{busy ? "Sending code…" : "Send login code"}</button>
              </>
            ) : (
              <>
                <div className="alert alert-success">We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.</div>
                {devCode && <div className="alert alert-success">Development code: <strong>{devCode}</strong></div>}
                <div className="field"><label>Verification code</label><input required inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" /></div>
                <button className="btn btn-green" style={{ width: "100%" }} disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Sign in"}</button>
                <button type="button" className="btn btn-dark-outline mt-16" style={{ width: "100%" }} onClick={() => { setStep("email"); setCode(""); setDevCode(""); setError(""); }}>Use a different email</button>
              </>
            )}
            <p style={{ textAlign: "center", fontSize: 11, color: "var(--muted)", marginTop: 18 }}>Access is limited to authorised team addresses. All access is logged.</p>
          </form>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="Team Console" description="Internal operations console." noindex />
      <div className="admin-shell">
        {sidebar && <div className="admin-backdrop" onClick={() => setSidebar(false)} />}
        <aside className={`admin-side ${sidebar ? "open" : ""}`}>
          <div className="admin-side-head">
            <div className="logo" style={{ color: "#fff" }}><span className="logo-mark">P</span><span>{content.site.name}<span style={{ color: "var(--gold)" }}> Ops</span></span></div>
            <button className="admin-close" onClick={() => setSidebar(false)} aria-label="Close menu"><X size={22} /></button>
          </div>
          <nav>
            {tabs.map((t) => (
              <a key={t.id} href="#" onClick={(e) => { e.preventDefault(); setTab(t.id); setSidebar(false); }} className={tab === t.id ? "active" : ""}>
                {t.icon}{t.label}
              </a>
            ))}
          </nav>
          <div className="admin-side-foot">
            <a href="/" target="_blank"><Eye size={18} /> View Website</a>
            <a href="#" onClick={(e) => { e.preventDefault(); doLogout(); }}><LogOut size={18} /> Sign Out</a>
          </div>
        </aside>

        <div className="admin-main-wrap">
          <header className="admin-topbar">
            <button className="admin-menu-btn" onClick={() => setSidebar(true)} aria-label="Open menu"><Menu size={22} /></button>
            <div className="admin-topbar-title">
              <h1>{tabs.find((t) => t.id === tab)?.label}</h1>
              <span>Signed in as {email || "admin"}</span>
            </div>
            <div className="admin-topbar-actions">
              <button className="btn btn-dark-outline" onClick={() => { load(); refreshContent(); }}><RefreshCw size={15} /> <span className="hide-sm">Refresh</span></button>
              <button className="btn btn-dark-outline" onClick={doLogout}><LogOut size={15} /> <span className="hide-sm">Sign out</span></button>
            </div>
          </header>

          <main className="admin-main">
            {notice && <div className="alert alert-success" onClick={() => setNotice("")}>{notice}</div>}

            {tab === "dashboard" && (
              <>
                <div className="grid-4">
                  <StatBox val={stats.leads} lbl="Total enquiries" />
                  <StatBox val={stats.newLeads} lbl="Need attention" />
                  <StatBox val={stats.week} lbl="New this week" />
                  <StatBox val={stats.orders} lbl="Orders" />
                </div>
                <div className="grid-2 mt-16">
                  <div className="card" style={{ padding: 24 }}>
                    <h2 style={{ fontSize: 17, marginBottom: 18, color: "var(--green-deep)" }}>Enquiries by service</h2>
                    {stats.byService.length === 0 ? <p style={{ color: "var(--muted)", fontSize: 13 }}>No data yet.</p> : stats.byService.map(([name, count]) => (
                      <div key={name} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}><span>{name}</span><strong>{count}</strong></div>
                        <div style={{ height: 7, background: "#eef2f0", borderRadius: 6 }}><div style={{ width: `${(count / stats.leads) * 100}%`, height: 7, background: "var(--gold)", borderRadius: 6 }} /></div>
                      </div>
                    ))}
                  </div>
                  <div className="card" style={{ padding: 24 }}>
                    <h2 style={{ fontSize: 17, marginBottom: 18, color: "var(--green-deep)" }}>Recent activity</h2>
                    {activity.slice(0, 6).map((a) => (
                      <div key={a.id} style={{ padding: "8px 0", borderBottom: "1px solid #eef2f0", fontSize: 13 }}>
                        <strong>{a.action}</strong> — {a.detail}<br />
                        <span style={{ color: "var(--muted)", fontSize: 11 }}>{new Date(a.at).toLocaleString()}</span>
                      </div>
                    ))}
                    {activity.length === 0 && <p style={{ color: "var(--muted)", fontSize: 13 }}>Nothing recorded yet.</p>}
                  </div>
                </div>
                <h2 style={{ fontSize: 17, margin: "26px 0 12px", color: "var(--green-deep)" }}>Latest enquiries</h2>
                {leads.length === 0 ? <Empty text="Enquiries will appear here as clients submit the quote form." /> : (
                  <TableScroll>
                    <table className="table">
                      <thead><tr><th>Name</th><th>Service</th><th>Status</th><th>Date</th></tr></thead>
                      <tbody>{leads.slice(0, 8).map((l) => (
                        <tr key={l.id} onClick={() => setSelected(l)} style={{ cursor: "pointer" }}>
                          <td style={{ fontWeight: 700 }}>{l.name}</td><td>{l.service || "—"}</td>
                          <td><span className="status">{l.status}</span></td><td>{new Date(l.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </TableScroll>
                )}
              </>
            )}

            {tab === "leads" && (
              <>
                <Toolbar onExport={() => exportCsv("leads")} />
                {leads.length === 0 ? <Empty text="No enquiries yet." /> : (
                  <TableScroll>
                    <table className="table">
                      <thead><tr><th>Name</th><th>Contact</th><th>Service</th><th>Status</th><th>Priority</th><th>Date</th></tr></thead>
                      <tbody>{leads.map((l) => (
                        <tr key={l.id} onClick={() => setSelected(l)} style={{ cursor: "pointer" }}>
                          <td style={{ fontWeight: 700 }}>{l.name}</td>
                          <td style={{ fontSize: 12 }}>{l.email}<br />{l.phone}</td>
                          <td>{l.service || "—"}</td>
                          <td><span className="status">{l.status}</span></td>
                          <td>{l.priority === "high" ? <span className="status" style={{ background: "#fdeceb", color: "#a4262c" }}>High</span> : "Normal"}</td>
                          <td style={{ fontSize: 12 }}>{new Date(l.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </TableScroll>
                )}
              </>
            )}

            {tab === "orders" && (
              <>
                <Toolbar onExport={() => exportCsv("orders")} />
                {orders.length === 0 ? <Empty text="Orders arrive from the enquiry cart." /> : (
                  <TableScroll>
                    <table className="table">
                      <thead><tr><th>ID</th><th>Customer</th><th>Items</th><th>Status</th><th>Date</th></tr></thead>
                      <tbody>{orders.map((o) => (
                        <tr key={o.id} onClick={() => setSelected(o)} style={{ cursor: "pointer" }}>
                          <td style={{ fontWeight: 700 }}>#{o.id}</td><td>{o.name}<br /><span style={{ fontSize: 11, color: "var(--muted)" }}>{o.email}</span></td>
                          <td>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</td>
                          <td><span className="status">{o.status}</span></td>
                          <td style={{ fontSize: 12 }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </TableScroll>
                )}
              </>
            )}

            {tab === "quotes" && (
              <QuotationsTab
                content={content}
                quotes={quotes}
                onCreated={async (q) => {
                  await adminFetch("quote", { method: "POST", body: JSON.stringify(q) });
                  saveQuotation(q);
                  logActivity("Quotation", `Created ${q.id} for ${q.customer}`);
                  setNotice(`Quotation ${q.id} created.`);
                  load();
                }}
              />
            )}

            {tab === "content" && (
              <ContentEditor
                value={content}
                onSave={async (next) => {
                  const ok = await saveContent(next);
                  logActivity("Content", "Website content updated");
                  setNotice(ok ? "Website content saved and published." : "Saved locally — publish will sync when the API is available.");
                  await load();
                }}
              />
            )}

            {tab === "activity" && (
              <TableScroll>
                <table className="table">
                  <thead><tr><th>Action</th><th>Detail</th><th>When</th></tr></thead>
                  <tbody>{activity.map((a) => (
                    <tr key={a.id}><td style={{ fontWeight: 700 }}>{a.action}</td><td>{a.detail}</td><td>{new Date(a.at).toLocaleString()}</td></tr>
                  ))}</tbody>
                </table>
              </TableScroll>
            )}

            {tab === "settings" && (
              <SettingsTab content={content} onSave={saveContent} onNotice={setNotice} />
            )}
          </main>
        </div>
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="form-card" style={{ width: "min(560px,94vw)", maxHeight: "86vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontSize: 20 }}>{"service" in selected ? "Enquiry" : "Order"} #{selected.id}</h2>
              <button onClick={() => setSelected(null)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>×</button>
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.9 }}>
              <div><strong>Name:</strong> {selected.name}</div>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {"service" in selected && <><div><strong>Service:</strong> {selected.service}</div><div><strong>Message:</strong> {selected.message || "—"}</div></>}
              {"items" in selected && <div><strong>Items:</strong> {selected.items.map((i) => `${i.name} × ${i.qty} ${i.unit}`).join(", ")}</div>}
              <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
                <label>Status
                  <select value={selected.status} onChange={(e) => patch("service" in selected ? "lead" : "order", selected.id, { status: e.target.value })} style={{ width: "100%", padding: 8, borderRadius: 7, border: "1px solid #ddd" }}>
                    {("service" in selected ? ["new", "contacted", "quoted", "won", "lost"] : ["pending", "processing", "completed"]).map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                {"service" in selected && (
                  <>
                    <label>Priority
                      <select value={selected.priority || "normal"} onChange={(e) => patch("lead", selected.id, { priority: e.target.value })} style={{ width: "100%", padding: 8, borderRadius: 7, border: "1px solid #ddd" }}>
                        <option value="normal">Normal</option><option value="high">High</option>
                      </select>
                    </label>
                    <label>Assigned to
                      <input value={selected.assignee || ""} onBlur={(e) => patch("lead", selected.id, { assignee: e.target.value })} placeholder="Team member" />
                    </label>
                    <label>Internal notes
                      <textarea defaultValue={selected.notes || ""} onBlur={(e) => patch("lead", selected.id, { notes: e.target.value })} placeholder="Notes visible only to the team" />
                    </label>
                  </>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
              <a href={`mailto:${selected.email}`} className="btn btn-green" style={{ fontSize: 13 }}>Email client</a>
              <a href={`tel:${selected.phone}`} className="btn btn-dark-outline" style={{ fontSize: 13 }}>Call</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ---------- sub-components ---------- */

function StatBox({ val, lbl }: { val: number; lbl: string }) {
  return <div className="stat-box"><div className="val">{val}</div><div className="lbl">{lbl}</div></div>;
}
function Empty({ text }: { text: string }) {
  return <div className="card" style={{ padding: 50, textAlign: "center", color: "var(--muted)" }}><Activity size={28} style={{ marginBottom: 12 }} /><p>{text}</p></div>;
}
function TableScroll({ children }: { children: React.ReactNode }) {
  return <div style={{ overflowX: "auto" }} className="card">{children}</div>;
}
function Toolbar({ onExport }: { onExport: () => void }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
      <p style={{ color: "var(--muted)", fontSize: 13 }}>Click a row to view and update details.</p>
      <button className="btn btn-dark-outline" onClick={onExport} style={{ fontSize: 13 }}><Download size={15} /> Export CSV</button>
    </div>
  );
}

function QuotationsTab({ content, quotes, onCreated }: { content: Content; quotes: Quotation[]; onCreated: (q: Quotation) => void }) {
  const [customer, setCustomer] = useState("");
  const [email, setEmail] = useState("");
  const [items, setItems] = useState([{ name: content.catalog[0]?.name || "", qty: 1, unit: "per cubic meter", rate: "" }]);
  const [notes, setNotes] = useState("");
  const [days, setDays] = useState(15);

  function create(e: React.FormEvent) {
    e.preventDefault();
    const id = Math.random().toString(36).slice(2, 8).toUpperCase();
    onCreated({
      id, customer, email, items, notes,
      validUntil: new Date(Date.now() + days * 86400000).toISOString(),
      validDays: days,
      createdAt: new Date().toISOString(),
    });
    setCustomer(""); setEmail(""); setNotes("");
  }

  function print(q: Quotation) {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Quotation ${q.id}</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#10201a}h1{color:#034f32}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#f0f4f2}</style></head><body>
      <h1>${content.site.name}</h1><p>${content.site.subtitle}<br/>${content.site.email} · ${content.site.phone}</p>
      <h2>Quotation ${q.id}</h2><p><strong>To:</strong> ${q.customer} · ${q.email}</p><p><strong>Date:</strong> ${new Date(q.createdAt).toLocaleDateString()} &nbsp; <strong>Valid until:</strong> ${new Date(q.validUntil).toLocaleDateString()}</p>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Rate</th></tr></thead><tbody>${q.items.map((i) => `<tr><td>${i.name}</td><td>${i.qty}</td><td>${i.unit}</td><td>${i.rate || "On request"}</td></tr>`).join("")}</tbody></table>
      <p>${q.notes.replace(/\n/g, "<br/>")}</p><p style="margin-top:40px">Thank you for the opportunity.</p></body></html>`);
    w.document.close();
    w.print();
  }

  return (
    <div className="grid-2" style={{ alignItems: "start" }}>
      <form className="card" style={{ padding: 24 }} onSubmit={create}>
        <h2 style={{ fontSize: 18, marginBottom: 18, color: "var(--green-deep)" }}>Create a quotation</h2>
        <div className="field"><label>Customer name</label><input required value={customer} onChange={(e) => setCustomer(e.target.value)} /></div>
        <div className="field"><label>Customer email</label><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="field"><label>Items</label>
          {items.map((it, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 60px 1fr 1fr 30px", gap: 6, marginBottom: 8 }}>
              <select value={it.name} onChange={(e) => { const p = content.catalog.find((c) => c.name === e.target.value); setItems(items.map((x, j) => j === i ? { ...x, name: e.target.value, unit: p?.unit || x.unit } : x)); }}>
                {content.catalog.map((c) => <option key={c.id}>{c.name}</option>)}
              </select>
              <input type="number" min="1" value={it.qty} onChange={(e) => setItems(items.map((x, j) => j === i ? { ...x, qty: Number(e.target.value) } : x))} />
              <input value={it.rate} placeholder="Rate" onChange={(e) => setItems(items.map((x, j) => j === i ? { ...x, rate: e.target.value } : x))} />
              <input value={it.unit} readOnly style={{ color: "var(--muted)" }} />
              <button type="button" onClick={() => setItems(items.filter((_, j) => j !== i))} style={{ border: "none", background: "none", color: "#c0392b" }}><Trash2 size={15} /></button>
            </div>
          ))}
          <button type="button" className="btn btn-dark-outline" style={{ fontSize: 12, padding: "7px 12px" }} onClick={() => setItems([...items, { name: content.catalog[0]?.name || "", qty: 1, unit: "per cubic meter", rate: "" }])}><Plus size={14} /> Add item</button>
        </div>
        <div className="field"><label>Terms / notes</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Payment terms, delivery conditions..." /></div>
        <div className="field"><label>Valid for (days)</label><input type="number" min="1" value={days} onChange={(e) => setDays(Number(e.target.value))} /></div>
        <button className="btn btn-green" style={{ width: "100%" }}><Save size={16} /> Create quotation</button>
      </form>
      <div className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 18, marginBottom: 18, color: "var(--green-deep)" }}>Recent quotations</h2>
        {quotes.length === 0 ? <p style={{ color: "var(--muted)", fontSize: 13 }}>No quotations created yet.</p> : quotes.map((q) => (
          <div key={q.id} style={{ padding: "12px 0", borderBottom: "1px solid #eef2f0", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div><strong>#{q.id}</strong> — {q.customer}<br /><span style={{ fontSize: 11, color: "var(--muted)" }}>{new Date(q.createdAt).toLocaleDateString()} · valid till {new Date(q.validUntil).toLocaleDateString()}</span></div>
            <button className="btn btn-dark-outline" style={{ fontSize: 12, padding: "7px 12px" }} onClick={() => print(q)}><Printer size={14} /> Print</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- generic content editor ---------- */

function humanize(k: string) {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

function ContentEditor({ value, onSave }: { value: Content; onSave: (c: Content) => void }) {
  const keys = Object.keys(defaultContent) as (keyof Content)[];
  const [section, setSection] = useState<keyof Content>("site");
  const [draft, setDraft] = useState<Content>(value);

  function setPath(path: (string | number)[], v: unknown) {
    const next: any = structuredClone(draft);
    let obj: any = next;
    for (let i = 0; i < path.length - 1; i++) obj = obj[path[i]];
    obj[path[path.length - 1]] = v;
    setDraft(next);
  }

  function renderFields(obj: any, prefix: (string | number)[]): React.ReactNode {
    return Object.entries(obj).map(([k, v]) => {
      const path = [...prefix, k];
      if (typeof v === "string") {
        const long = (v as string).length > 90 || /description|text|sub|blurb|note|message|intro|vision|mission/i.test(k);
        return (
          <div className="field" key={path.join(".")}>
            <label>{humanize(k)}</label>
            {long ? <textarea value={v as string} rows={3} onChange={(e) => setPath(path, e.target.value)} /> : <input value={v as string} onChange={(e) => setPath(path, e.target.value)} />}
          </div>
        );
      }
      if (typeof v === "boolean") {
        return (
          <div key={path.join(".")} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #eef2f0" }}>
            <strong style={{ fontSize: 13 }}>{humanize(k)}</strong>
            <button type="button" onClick={() => setPath(path, !v)} style={{ border: "none", borderRadius: 20, padding: "7px 16px", cursor: "pointer", fontWeight: 700, fontSize: 12, background: v ? "var(--green)" : "#999", color: "#fff" }}>{v ? "ON" : "OFF"}</button>
          </div>
        );
      }
      if (Array.isArray(v) && typeof v[0] === "string") {
        return (
          <div className="field" key={path.join(".")}>
            <label>{humanize(k)}</label>
            {(v as string[]).map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                <input value={item} onChange={(e) => setPath([...path, i], e.target.value)} />
                <button type="button" onClick={() => setPath(path, (v as string[]).filter((_, j) => j !== i))} style={{ border: "none", background: "none", color: "#c0392b" }}><Trash2 size={15} /></button>
              </div>
            ))}
            <button type="button" className="btn btn-dark-outline" style={{ fontSize: 11, padding: "6px 10px" }} onClick={() => setPath(path, [...(v as string[]), "New item"])}><Plus size={12} /> Add</button>
          </div>
        );
      }
      if (Array.isArray(v) && typeof v[0] === "object") {
        return (
          <div key={path.join(".")} style={{ margin: "18px 0", border: "1px solid #e5ebe8", borderRadius: 10, padding: 14 }}>
            <strong style={{ fontSize: 13 }}>{humanize(k)}</strong>
            {(v as any[]).map((item, i) => (
              <div key={i} style={{ borderTop: "1px dashed #dfe7e2", marginTop: 10, paddingTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: "var(--muted)" }}>Item {i + 1}</span>
                  <button type="button" onClick={() => setPath(path, (v as any[]).filter((_, j) => j !== i))} style={{ border: "none", background: "none", color: "#c0392b", fontSize: 11 }}>Remove</button>
                </div>
                {renderFields(item, [...path, i])}
              </div>
            ))}
            <button type="button" className="btn btn-dark-outline mt-16" style={{ fontSize: 11, padding: "6px 10px" }} onClick={() => setPath(path, [...(v as any[]), structuredClone(v[0] || {})])}><Plus size={12} /> Add item</button>
          </div>
        );
      }
      if (v && typeof v === "object") {
        return (
          <div key={path.join(".")} style={{ margin: "18px 0", paddingLeft: 12, borderLeft: "3px solid rgba(211,165,66,.4)" }}>
            <strong style={{ fontSize: 13 }}>{humanize(k)}</strong>
            {renderFields(v, path)}
          </div>
        );
      }
      return null;
    });
  }

  return (
    <div>
      <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
        {keys.map((k) => (
          <button key={k} onClick={() => setSection(k)} className="btn btn-dark-outline" style={{ fontSize: 11, padding: "8px 12px", background: section === k ? "var(--green)" : undefined, color: section === k ? "#fff" : undefined }}>
            {humanize(k)}
          </button>
        ))}
      </div>
      <div className="card" style={{ padding: 24 }}>
        {renderFields(draft[section] as any, [section])}
        <button className="btn btn-green mt-16" onClick={() => onSave(draft)}><Save size={16} /> Save & publish</button>
      </div>
    </div>
  );
}

function SettingsTab({ content, onSave, onNotice }: { content: Content; onSave: (c: Content) => Promise<boolean>; onNotice: (s: string) => void }) {
  const [saving, setSaving] = useState(false);
  async function toggle() {
    setSaving(true);
    const next: Content = structuredClone(content);
    next.settings.ecommerceEnabled = !next.settings.ecommerceEnabled;
    await onSave(next);
    setSaving(false);
    onNotice(`E-commerce is now ${next.settings.ecommerceEnabled ? "ON" : "OFF"}.`);
  }
  return (
    <div style={{ maxWidth: 720 }}>
      <div className="card" style={{ padding: 26, marginBottom: 18 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Commerce</h2>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div><strong>Enquiry cart</strong><p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Turn off to hide the cart and show direct quote buttons.</p></div>
          <button className="btn btn-green" onClick={toggle} disabled={saving} style={{ minWidth: 90 }}>{content.settings.ecommerceEnabled ? "ON" : "OFF"}</button>
        </div>
      </div>
      <div className="card" style={{ padding: 26, marginBottom: 18 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Access & security</h2>
        <div style={{ fontSize: 14, lineHeight: 2 }}>
          <div><strong>Console path:</strong> <code>/{content.settings.adminPath}</code> (change it under Website Content → Settings)</div>
          <div><strong>Login:</strong> email one-time code, 10-minute expiry</div>
          <div><strong>Session:</strong> httpOnly, Secure, SameSite=Strict cookie</div>
          <div><strong>Rate limits:</strong> active on login, enquiries and orders</div>
          <div><strong>Allowed emails:</strong> set <code>ADMIN_EMAILS</code> in Cloudflare secrets</div>
        </div>
      </div>
      <div className="card" style={{ padding: 26 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Deployment</h2>
        <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
          Push to GitHub → Cloudflare Pages auto-deploys. Set secrets: <code>SESSION_SECRET</code>, <code>RESEND_API_KEY</code>, <code>NOTIFY_EMAIL</code>, <code>ADMIN_EMAILS</code>, and bind the D1 database <code>prado-global-db</code>. Run <code>schema.sql</code> once.
        </p>
        <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 10 }}>Compliance pages: <Link to="/privacy" className="text-green">Privacy</Link>, <Link to="/terms" className="text-green">Terms</Link>, <Link to="/cookies" className="text-green">Cookies</Link>.</p>
      </div>
    </div>
  );
}
