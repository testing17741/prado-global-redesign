import { useState } from "react";
import { Mail, Phone, MapPin, Clock, MessageCircle, Navigation, Copy, Check } from "lucide-react";
import { SEO } from "../components/Layout";
import LeadForm from "../components/LeadForm";
import { useContent } from "../lib/content";

export default function Contact() {
  const { content } = useContent();
  const c = content.contact;
  const site = content.site;
  const [copied, setCopied] = useState(false);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(site.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  }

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
                { icon: <Mail size={20} />, label: "Email", value: site.email, href: `mailto:${site.email}` },
                { icon: <Phone size={20} />, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
                {
                  icon: <MessageCircle size={20} />,
                  label: "WhatsApp",
                  value: "Chat with our team",
                  href: site.whatsapp || `https://wa.me/${site.phone.replace(/[^\d]/g, "")}`,
                },
                { icon: <Clock size={20} />, label: "Support hours", value: c.hours },
              ].map((x) => (
                <div className="card feature-card" key={x.label} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14, padding: 20 }}>
                  <div className="feature-icon" style={{ margin: 0 }}>{x.icon}</div>
                  <div>
                    <div className="contact-label">{x.label}</div>
                    {x.href ? <a href={x.href} style={{ fontWeight: 700, color: "var(--green-deep)" }}>{x.value}</a> : <div style={{ fontWeight: 700, color: "var(--green-deep)" }}>{x.value}</div>}
                  </div>
                </div>
              ))}

              <div className="card address-card">
                <div className="address-main">
                  <div className="feature-icon" style={{ margin: 0 }}><MapPin size={20} /></div>
                  <div>
                    <div className="contact-label">Registered office</div>
                    <h3>Prado Global LLP</h3>
                    <p>{site.address}</p>
                    <div className="address-actions">
                      <a href={directions} target="_blank" rel="noreferrer noopener" className="btn btn-dark-outline"><Navigation size={14} /> Get directions</a>
                      <button type="button" className="btn btn-dark-outline" onClick={copyAddress}>
                        {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy address"}
                      </button>
                    </div>
                  </div>
                </div>
                <iframe
                  className="address-map"
                  title="Prado Global LLP registered office on map"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address)}&z=14&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
          <div className="form-card reveal">
            <LeadForm />
            <div className="contact-actions">
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="btn btn-green">
                <Phone size={16} /> Call {site.phone}
              </a>
              <a
                href={site.whatsapp || `https://wa.me/${site.phone.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn-dark-outline"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </div>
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
