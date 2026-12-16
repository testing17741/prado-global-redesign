import { Mail, Phone, MapPin, Clock } from "lucide-react";
import { SEO } from "../components/Layout";
import LeadForm from "../components/LeadForm";
import { site } from "../data/site";

export default function Contact() {
  return (
    <>
      <SEO
        title="Contact Us"
        description="Contact Prado Global for Ready Mix Concrete, AAC Blocks, River Sand and Ready Mix Plaster quotes across India. Request a quote today."
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>Contact Us</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>Let's <span>Talk</span></h1>
          <p className="hero-sub">Need a custom solution? We specialize in tailored construction material solutions for projects of all sizes across India.</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: "start", gap: 50 }}>
          <div className="reveal">
            <h2 className="section-title">Request a Quote</h2>
            <p className="section-sub">Fill in the form and our team will get back to you within 24 hours.</p>
            <div style={{ marginTop: 32 }}>
              {[
                { icon: <Mail size={20} />, label: "Email", value: site.email },
                { icon: <Phone size={20} />, label: "Phone", value: site.phone },
                { icon: <MapPin size={20} />, label: "Reach", value: "PAN-India Delivery Network" },
                { icon: <Clock size={20} />, label: "Support", value: "24/7 Dedicated Support" },
              ].map((c) => (
                <div className="card feature-card" key={c.label} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14, padding: 20 }}>
                  <div className="feature-icon" style={{ margin: 0 }}>{c.icon}</div>
                  <div><div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--muted)" }}>{c.label}</div><div style={{ fontWeight: 700, color: "var(--green-deep)" }}>{c.value}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-card reveal"><LeadForm /></div>
        </div>
      </section>
    </>
  );
}
