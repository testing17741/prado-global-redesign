import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard, Users, ShoppingBag, Settings, Activity, LogOut,
  Menu, X, Eye, RefreshCw, Download, Lock, ShieldCheck, Save, Plus, Trash2,
} from "lucide-react";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";
import { requestCode, verifyCode, checkSession, logout, adminFetch, getSessionRole } from "../lib/auth";
import {
  getLeads, getOrders, getActivity, logActivity, updateLead, updateOrder,
  type Lead, type Order,
} from "../lib/store";
import { defaultContent, type Content } from "../data/site";

type Tab = "dashboard" | "leads" | "orders" | "content" | "activity" | "settings";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "leads", label: "Enquiries", icon: <Users size={18} /> },
  { id: "orders", label: "Orders", icon: <ShoppingBag size={18} /> },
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
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [isSuper, setIsSuper] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [sidebar, setSidebar] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activity, setActivity] = useState(getActivity());
  const [selected, setSelected] = useState<Lead | Order | null>(null);
  const [notice, setNotice] = useState("");

  async function load() {
    const data = await adminFetch("data");
    if (data) {
      setLeads(data.leads || []);
      setOrders(data.orders || []);
      setActivity(data.activity || []);
    } else {
      setLeads(getLeads());
      setOrders(getOrders());
      setActivity(getActivity());
    }
  }

  useEffect(() => {
    checkSession().then((ok) => {
      setAuthed(ok);
      setIsSuper(getSessionRole() === "superadmin");
      setEmail(sessionStorage.getItem("prado_local_admin") || "");
      setChecking(false);
      if (ok) load();
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = sidebar ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [sidebar]);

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
    setIsSuper(getSessionRole() === "superadmin");
    logActivity("Login", `${email} signed in`);
    load();
  }

  async function doLogout() {
    await logout();
    setAuthed(false);
    setIsSuper(false);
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
      byService: Object.entries(byService).sort((a, b) => b[1] - a[1]).slice(0, 5),
    };
  }, [leads, orders]);

  if (checking) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--green-dark)", color: "#fff" }}>Checking session…</div>;
  }

  if (!authed) {
    return (
      <>
        <SEO title="Console" description="Secure access for the Prado Global team." noindex />
        <div className="admin-login">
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

                <div className="field"><label>Verification code</label><input required inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="Enter 6-digit code" /></div>
                <button className="btn btn-green" style={{ width: "100%" }} disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Sign in"}</button>
                <button type="button" className="btn btn-dark-outline mt-16" style={{ width: "100%" }} onClick={() => { setStep("email"); setCode(""); setError(""); }}>Use a different email</button>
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
              <span>Prado Global LLP · Operations Console</span>
            </div>
            <div className="admin-user" title={email}>
              <span className="admin-user-avatar">{(email || "A").charAt(0).toUpperCase()}</span>
              <span className="admin-user-info">
                <span className="admin-user-email">{email || "admin"}</span>
                <span className={`admin-role-badge ${isSuper ? "super" : "team"}`}>
                  {isSuper ? <ShieldCheck size={11} /> : <Users size={11} />}
                  {isSuper ? "Super Admin" : "Team Member"}
                </span>
              </span>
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

            {tab === "content" && (
              <ContentEditor
                value={content}
                isSuper={isSuper}
                onSave={async (next) => {
                  await saveContent(next);
                  logActivity("Content", "Website content updated");
                  setNotice("Website content saved and published.");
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
              <SettingsTab content={content} onSave={saveContent} onNotice={setNotice} isSuper={isSuper} />
            )}
          </main>
        </div>
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="form-card modal-card" style={{ width: "min(560px,94vw)" }} onClick={(e) => e.stopPropagation()}>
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

/* ---------- generic content editor ---------- */

function humanize(k: string) {
  return k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

function ContentEditor({ value, onSave, isSuper }: { value: Content; onSave: (c: Content) => void; isSuper: boolean }) {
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

  function isLocked(path: (string | number)[], k: string) {
    if (path[0] === "settings" && k === "superAdminEmail") return true;
    if (isSuper) return false;
    if (path[0] === "site" && (k === "developedBy" || k === "developedByUrl")) return true;
    if (path[0] === "settings" && ["teamEmails", "adminPath"].includes(k)) return true;
    return false;
  }

  function renderFields(obj: any, prefix: (string | number)[]): React.ReactNode {
    return Object.entries(obj).map(([k, v]) => {
      const path = [...prefix, k];
      if (isLocked(path, k)) return null;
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

function SettingsTab({ content, onSave, onNotice, isSuper }: { content: Content; onSave: (c: Content) => Promise<boolean>; onNotice: (s: string) => void; isSuper: boolean }) {
  const [saving, setSaving] = useState(false);
  async function save(next: Content) {
    setSaving(true);
    await onSave(next);
    setSaving(false);
  }
  async function toggle() {
    const next: Content = structuredClone(content);
    next.settings.ecommerceEnabled = !next.settings.ecommerceEnabled;
    await save(next);
    onNotice(`Enquiry cart is now ${next.settings.ecommerceEnabled ? "ON" : "OFF"}.`);
  }
  return (
    <div style={{ maxWidth: 760 }}>
      <div className="card" style={{ padding: 26, marginBottom: 18 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Business controls</h2>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div><strong>Enquiry cart</strong><p style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Turn off to hide cart and take enquiries through the quote form only.</p></div>
          <button className="btn btn-green" onClick={toggle} disabled={saving} style={{ minWidth: 90 }}>{content.settings.ecommerceEnabled ? "ON" : "OFF"}</button>
        </div>
      </div>

      <div className="card" style={{ padding: 26, marginBottom: 18 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Team access</h2>
        <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 16 }}>Only authorised emails can sign in. Team members can manage enquiries and website content; the Super Admin also controls access, the console address and developer credit.</p>
        <div className="field">
          <label>Super Admin email</label>
          <input value="admin@esitesz.com" readOnly />
        </div>
        {isSuper ? (
          <div className="field">
            <label>Team emails (comma separated)</label>
            <textarea
              defaultValue={content.settings.teamEmails.join(", ")}
              onBlur={async (e) => {
                const next = structuredClone(content);
                next.settings.teamEmails = e.target.value.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
                await save(next);
                onNotice("Team access updated.");
              }}
              placeholder="sales@pradoglobal.in, ops@pradoglobal.in"
            />
          </div>
        ) : (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>Team access is managed by the Super Admin.</p>
        )}
      </div>

      <div className="card" style={{ padding: 26 }}>
        <h2 style={{ fontSize: 19, marginBottom: 12, color: "var(--green-deep)" }}>Security & compliance</h2>
        <div style={{ fontSize: 14, lineHeight: 2 }}>
          <div><strong>Sign-in:</strong> email one-time code (10-minute expiry, attempt limits)</div>
          <div><strong>Session:</strong> secure, httpOnly, SameSite cookie</div>
          <div><strong>Protection:</strong> rate limiting on sign-in and forms, strict security headers</div>
          <div><strong>Privacy:</strong> consent captured on every enquiry/order</div>
          <div style={{ marginTop: 8 }}><Link to="/privacy" className="text-green">Privacy</Link> · <Link to="/terms" className="text-green">Terms</Link> · <Link to="/cookies" className="text-green">Cookies</Link></div>
        </div>
      </div>
    </div>
  );
}
