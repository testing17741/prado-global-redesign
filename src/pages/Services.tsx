import { Link } from "react-router-dom";
import { Check, MapPinned } from "lucide-react";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";

export default function Services() {
  const { content } = useContent();
  const { servicesPage: s, catalog } = content;
  return (
    <>
      <SEO title="Our Services" description={s.sub} />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{s.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{s.title}</h1>
          <p className="hero-sub">{s.sub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ gap: 40 }}>
          {catalog.map((p) => (
            <div className="card reveal service-detail" key={p.id}>
              <Link to={`/products#${p.id}`} aria-label={`View ${p.name}`} style={{ display: "block" }}>
                <img src={p.image} alt={p.name} className="service-detail-img" loading="lazy" />
              </Link>
              <div style={{ padding: 28 }}>
                <Link to={`/products#${p.id}`}><h3 style={{ fontSize: 21, color: "var(--green-deep)", marginBottom: 8 }}>{p.name}</h3></Link>
                <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>{p.description}</p>
                <div className="card-meta"><MapPinned size={13} /> {p.availability} · {p.unit}</div>
                <div className="feature-list mt-16">
                  {p.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                </div>
                <Link to={`/products#${p.id}`} className="btn btn-green mt-16" style={{ fontSize: 13, padding: "10px 18px" }}>View details</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">In detail</div><h2 className="section-title">What we supply</h2></div>
          <div className="grid-2 mt-16" style={{ gap: 50 }}>
            <div className="reveal">
              <h3 style={{ fontSize: 24, color: "var(--green-deep)", marginBottom: 16 }}>{s.detailTitle1}</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>{s.detailText1}</p>
              <ul style={{ lineHeight: 2, marginTop: 16 }}>{s.bullets1.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
            <div className="reveal">
              <h3 style={{ fontSize: 24, color: "var(--green-deep)", marginBottom: 16 }}>{s.detailTitle2}</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>{s.detailText2}</p>
              <ul style={{ lineHeight: 2, marginTop: 16 }}>{s.bullets2.map((b) => <li key={b}>{b}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">How we work</div><h2 className="section-title">Simple, clear process</h2></div>
          <div className="grid-4 mt-16">
            {s.process.map((p) => (
              <div className="card feature-card reveal" key={p.n}>
                <div style={{ fontSize: 34, fontFamily: "Manrope", fontWeight: 800, color: "rgba(211,165,66,.5)", marginBottom: 12 }}>{p.n}</div>
                <h3>{p.title}</h3><p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="center reveal"><div className="eyebrow">FAQs</div><h2 className="section-title">Common questions</h2></div>
          <div className="mt-16">
            {s.faqs.map((f) => (
              <details className="card reveal" key={f.q} style={{ padding: 22, marginBottom: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--green-deep)" }}>{f.q}</summary>
                <p style={{ color: "var(--muted)", marginTop: 12, lineHeight: 1.7 }}>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>{s.ctaTitle}</h2><p>{s.ctaSub}</p>
          <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
