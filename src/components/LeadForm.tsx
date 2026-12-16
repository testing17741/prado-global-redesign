import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { services } from "../data/site";
import { submitLead } from "../lib/store";

export default function LeadForm({ compact = false, defaultService = "" }: { compact?: boolean; defaultService?: string }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: defaultService,
    message: "",
  });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const update = (k: string, v: string) => setForm({ ...form, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    try {
      await submitLead({ ...form, source: window.location.pathname });
      setState("done");
      setForm({ name: "", email: "", phone: "", company: "", service: "", message: "" });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="alert alert-success" style={{ padding: 30 }}>
        <CheckCircle2 size={28} style={{ marginBottom: 12 }} />
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>Thank you!</h3>
        <p>Your enquiry has been received. Our team will get back to you shortly.</p>
        <button className="btn btn-dark-outline mt-16" onClick={() => setState("idle")}>
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      {state === "error" && <div className="alert alert-error">Something went wrong. Please try again.</div>}
      <div className={compact ? "grid-2" : "grid-2"} style={{ gap: compact ? 14 : 18 }}>
        <div className="field">
          <label>Full Name *</label>
          <input required placeholder="Your name" value={form.name} onChange={(e) => update("name", e.target.value)} />
        </div>
        <div className="field">
          <label>Email Address *</label>
          <input required type="email" placeholder="you@company.com" value={form.email} onChange={(e) => update("email", e.target.value)} />
        </div>
        <div className="field">
          <label>Phone Number *</label>
          <input required placeholder="+91 98765 43210" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>
        <div className="field">
          <label>Company (optional)</label>
          <input placeholder="Company name" value={form.company} onChange={(e) => update("company", e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label>Service Required</label>
        <select value={form.service} onChange={(e) => update("service", e.target.value)}>
          <option value="">Select a service</option>
          {services.map((s) => (
            <option key={s.id} value={s.name}>{s.name}</option>
          ))}
          <option value="Other">Other / Custom Solution</option>
        </select>
      </div>
      <div className="field">
        <label>Project Details</label>
        <textarea placeholder="Tell us about your project, quantity, location, timeline..." value={form.message} onChange={(e) => update("message", e.target.value)} />
      </div>
      <button className="btn btn-primary" disabled={state === "loading"} style={{ width: "100%" }}>
        {state === "loading" ? <><Loader2 size={18} className="spin" /> Sending...</> : "Request a Quote"}
      </button>
      <p className="form-note" style={{ textAlign: "center" }}>
        We typically respond within 24 hours. Your information stays confidential.
      </p>
    </form>
  );
}
