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

      {/* FAQ */}
      <section className="section bg-cream">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="center reveal"><div className="eyebrow">Before You Reach Out</div><h2 className="section-title">Frequently asked questions</h2></div>
          <div className="mt-16">
            {[
              ["What details should I include in my enquiry?", "Material type, grade, approximate quantity, site location and required timeline. Don't worry if you don't have everything — we'll help you figure it out."],
              ["How fast will I get a response?", "Our team typically responds within 24 hours on working days."],
              ["Can I request more than one material?", "Yes. List all materials in the message box or use the enquiry cart to add multiple products."],
              ["Do you supply for small projects?", "Absolutely. We work with projects of all sizes across India."],
            ].map(([q, a]) => (
              <details className="card reveal" key={q} style={{ padding: 22, marginBottom: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--green-deep)" }}>{q}</summary>
                <p style={{ color: "var(--muted)", marginTop: 12, lineHeight: 1.7 }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
