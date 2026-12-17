import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useContent } from "../lib/content";
import { submitLead } from "../lib/store";

export default function LeadForm({ compact = false }: { compact?: boolean }) {
  const { content } = useContent();
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", service: "", message: "", consent: false });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const update = (k: string, v: string | boolean) => setForm({ ...form, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) {
      setState("error");
      return;
    }
    setState("loading");
    try {
      await submitLead({ ...form, source: window.location.pathname });
      setState("done");
      setForm({ name: "", email: "", phone: "", company: "", service: "", message: "", consent: false });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="alert alert-success" style={{ padding: 30 }}>
        <CheckCircle2 size={28} style={{ marginBottom: 12 }} />
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>Thank you.</h3>
        <p>We have your enquiry. Someone from our team will get back to you shortly.</p>
        <button className="btn btn-dark-outline mt-16" onClick={() => setState("idle")}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      {state === "error" && <div className="alert alert-error">Please check the form — consent to the privacy policy is required.</div>}
      <div className="grid-2" style={{ gap: compact ? 14 : 18 }}>
        <div className="field"><label>Full Name *</label><input required placeholder="Your name" value={form.name} onChange={(e) => update("name", e.target.value)} /></div>
        <div className="field"><label>Email Address *</label><input required type="email" placeholder="you@company.com" value={form.email} onChange={(e) => update("email", e.target.value)} /></div>
        <div className="field"><label>Phone Number *</label><input required placeholder="+91 77770 63593" value={form.phone} onChange={(e) => update("phone", e.target.value)} /></div>
        <div className="field"><label>Company (optional)</label><input placeholder="Company name" value={form.company} onChange={(e) => update("company", e.target.value)} /></div>
      </div>
      <div className="field">
        <label>Service Required</label>
        <select value={form.service} onChange={(e) => update("service", e.target.value)}>
          <option value="">Select a service</option>
          {content.catalog.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          <option value="Other">Other / Custom Solution</option>
        </select>
      </div>
      <div className="field"><label>Project Details</label><textarea placeholder="Site location, quantity, timeline, anything else we should know..." value={form.message} onChange={(e) => update("message", e.target.value)} /></div>
      <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12, color: "var(--muted)", margin: "4px 0 16px", lineHeight: 1.6 }}>
        <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} style={{ marginTop: 3 }} />
        <span>I agree to the <Link to="/privacy" target="_blank" style={{ color: "var(--green)", fontWeight: 700 }}>Privacy Policy</Link> and consent to being contacted about this enquiry.</span>
      </label>
      <button className="btn btn-primary" disabled={state === "loading"} style={{ width: "100%" }}>
        {state === "loading" ? <><Loader2 size={18} className="spin" /> Sending...</> : "Request a Quote"}
      </button>
    </form>
  );
}
