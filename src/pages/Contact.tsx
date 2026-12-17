import { Mail, Phone, MapPin, Clock, MessageCircle, Navigation } from "lucide-react";
import { SEO } from "../components/Layout";
import LeadForm from "../components/LeadForm";
import { useContent } from "../lib/content";

export default function Contact() {
  const { content } = useContent();
  const c = content.contact;
  return (
    <>
      <SEO title="Contact Us" description={c.sub} />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{c.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{c.title}</h1>
          <p className="hero-sub">{c.sub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ alignItems: "start", gap: 50 }}>
          <div className="reveal">
            <h2 className="section-title">{c.formTitle}</h2>
            <p className="section-sub">{c.formSub}</p>
            <div style={{ marginTop: 32 }}>
              {[
                { icon: <Mail size={20} />, label: "Email", value: content.site.email, href: `mailto:${content.site.email}` },
                { icon: <Phone size={20} />, label: "Phone", value: content.site.phone, href: `tel:${content.site.phone.replace(/\s/g, "")}` },
                {
                  icon: <MapPin size={20} />,
                  label: "Registered office",
                  value: content.site.address,
                  href: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(content.site.address)}`,
                },
                {
                  icon: <MessageCircle size={20} />,
                  label: "WhatsApp",
                  value: "Chat with our team",
                  href: content.site.whatsapp || `https://wa.me/${content.site.phone.replace(/[^\d]/g, "")}`,
                },
                { icon: <Clock size={20} />, label: "Support hours", value: c.hours },
              ].map((x) => (
                <div className="card feature-card" key={x.label} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14, padding: 20 }}>
                  <div className="feature-icon" style={{ margin: 0 }}>{x.icon}</div>
                  <div>
                    <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--muted)" }}>{x.label}</div>
                    {x.href ? <a href={x.href} style={{ fontWeight: 700, color: "var(--green-deep)" }}>{x.value}</a> : <div style={{ fontWeight: 700, color: "var(--green-deep)" }}>{x.value}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="form-card reveal">
            <LeadForm />
            <div className="contact-actions">
              <a href={`tel:${content.site.phone.replace(/[^\d+]/g, "")}`} className="btn btn-green">
                <Phone size={16} /> Call {content.site.phone}
              </a>
              <a
                href={content.site.whatsapp || `https://wa.me/${content.site.phone.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-dark-outline"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
            <a
              className="map-link"
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(content.site.address)}`}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Navigation size={15} /> Get directions to registered office
            </a>
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="center reveal"><div className="eyebrow">Before you reach out</div><h2 className="section-title">Frequently asked questions</h2></div>
          <div className="mt-16">
            {c.faqs.map((f) => (
              <details className="card reveal" key={f.q} style={{ padding: 22, marginBottom: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--green-deep)" }}>{f.q}</summary>
                <p style={{ color: "var(--muted)", marginTop: 12, lineHeight: 1.7 }}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
