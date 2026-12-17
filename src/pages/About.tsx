import { Link } from "react-router-dom";
import { ShieldCheck, Truck, Tag, MapPinned, Headphones, Award } from "lucide-react";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";

const icons: Record<string, React.ReactNode> = {
  shield: <ShieldCheck size={24} />, truck: <Truck size={24} />, tag: <Tag size={24} />,
  map: <MapPinned size={24} />, headphones: <Headphones size={24} />, award: <Award size={24} />,
};

export default function About() {
  const { content } = useContent();
  const { about, founders, whyUs, site } = content;
  return (
    <>
      <SEO title="About Us" description={about.intro1} />
      <section className="hero" style={{ minHeight: 420, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{about.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{about.title}</h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2 reveal" style={{ gap: 60, alignItems: "center" }}>
            <div>
              <div className="eyebrow">{site.subtitle}</div>
              <p style={{ color: "var(--muted)", lineHeight: 1.8, marginTop: 20 }}>{about.intro1}</p>
              <p style={{ color: "var(--muted)", lineHeight: 1.8, marginTop: 16 }}>{about.intro2}</p>
            </div>
            <img src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=80" alt="Construction project" style={{ width: "100%", borderRadius: 20, boxShadow: "0 24px 60px rgba(3,79,50,.15)" }} loading="lazy" />
          </div>
        </div>
      </section>

      <section className="section hq-section">
        <div className="container">
          <div className="card hq-card reveal">
            <div>
              <div className="eyebrow">Registered office</div>
              <p style={{ color: "var(--muted)", lineHeight: 1.7, marginTop: 10 }}>{site.address}</p>
            </div>
            <div className="hq-actions">
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="btn btn-green">{site.phone}</a>
              <a href={`mailto:${site.email}`} className="map-link">{site.email}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">{content.home.foundersEyebrow}</div><h2 className="section-title">The people behind {site.name}</h2></div>
          <div className="grid-2 mt-16" style={{ maxWidth: 760, margin: "40px auto 0" }}>
            {founders.map((f) => (
              <div className="card center founder-card reveal" key={f.name}>
                <div className="founder-photo-wrap">
                  <img src={f.image} alt={f.name} loading="lazy" />
                </div>
                <span className="founder-chip">Leadership</span>
                <h3 style={{ fontSize: 20 }}>{f.name}</h3>
                <p className="text-gold" style={{ fontWeight: 700 }}>{f.role}</p>
                <p className="card-meta" style={{ justifyContent: "center" }}><MapPinned size={13} /> Mumbai, Maharashtra</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Why choose us</div><h2 className="section-title">How we work</h2></div>
          <div className="grid-3 mt-16">
            {whyUs.map((w) => (
              <div className="card feature-card reveal" key={w.title}>
                <div className="feature-icon">{icons[w.icon] || icons.shield}</div>
                <h3>{w.title}</h3><p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="grid-2">
            <div className="card feature-card reveal" style={{ padding: 36 }}>
              <div className="eyebrow">{about.missionTitle}</div><p style={{ lineHeight: 1.8, fontSize: 17 }}>{about.missionText}</p>
            </div>
            <div className="card feature-card reveal" style={{ padding: 36 }}>
              <div className="eyebrow">{about.visionTitle}</div><p style={{ lineHeight: 1.8, fontSize: 17 }}>{about.visionText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Our journey</div><h2 className="section-title">{about.journeyTitle}</h2></div>
          <div className="grid-3 mt-16">
            {about.journey.map((j) => (
              <div className="card feature-card reveal center" key={j.t}>
                <div style={{ fontSize: 36, fontFamily: "Manrope", fontWeight: 800, color: "var(--green)" }}>{j.v}</div>
                <h3 style={{ marginTop: 8 }}>{j.t}</h3><p>{j.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>{about.ctaTitle}</h2><p style={{ marginBottom: 26 }}>{about.ctaSub}</p>
          <Link to="/contact" className="btn btn-primary">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
