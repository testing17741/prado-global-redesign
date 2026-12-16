import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { SEO } from "../components/Layout";
import { services } from "../data/site";

export default function Services() {
  return (
    <>
      <SEO
        title="Our Services"
        description="Explore Prado Global's construction material services: Ready Mix Concrete M10–M70, AAC Blocks, River Sand and Ready Mix Plaster."
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>Our Services</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>Our Premium <span>Services</span></h1>
          <p className="hero-sub">Comprehensive construction material solutions tailored to meet your project requirements.</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-2" style={{ gap: 40 }}>
          {services.map((s) => (
            <div className="card reveal" key={s.id} style={{ display: "grid", gridTemplateColumns: "180px 1fr" }}>
              <img src={s.image} alt={s.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} loading="lazy" />
              <div style={{ padding: 28 }}>
                <h3 style={{ fontSize: 21, color: "var(--green-deep)", marginBottom: 8 }}>{s.name}</h3>
                <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>{s.description}</p>
                <div className="feature-list mt-16">
                  {s.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                </div>
                <Link to={`/products#${s.id}`} className="btn btn-green mt-16" style={{ fontSize: 13, padding: "10px 18px" }}>View Details</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DETAILS */}
      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">Built for Every Stage</div>
            <h2 className="section-title">End-to-end material solutions</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>
              From the foundation to the final finish, we supply certified materials with consistent quality and reliable delivery.
            </p>
          </div>
          <div className="grid-2 mt-16" style={{ gap: 50 }}>
            <div className="reveal">
              <h3 style={{ fontSize: 24, color: "var(--green-deep)", marginBottom: 16 }}>Ready Mix Concrete — M10 to M70</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
                Batching plant precision, quality-certified inputs and a controlled mixing process give our RMC consistent strength and workability. Available across 18 major cities through our plant network.
              </p>
              <ul style={{ lineHeight: 2, marginTop: 16, color: "var(--ink)" }}>
                <li><strong>Grades:</strong> M10, M15, M20, M25, M30, M35, M40 and higher up to M70</li>
                <li><strong>Applications:</strong> Foundations, columns, slabs, bridges, industrial floors</li>
                <li><strong>Assurance:</strong> Slump tests, cube tests and batch records with every delivery</li>
              </ul>
            </div>
            <div className="reveal">
              <h3 style={{ fontSize: 24, color: "var(--green-deep)", marginBottom: 16 }}>AAC Blocks, River Sand & Plaster</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>
                Lightweight autoclaved aerated blocks for faster, energy-efficient construction. Washed and graded natural river sand for clean, strong mortar. Pre-mixed plaster for a smooth, consistent finish with less waste.
              </p>
              <ul style={{ lineHeight: 2, marginTop: 16, color: "var(--ink)" }}>
                <li><strong>AAC Blocks:</strong> Thermal insulation, fire resistance, lower structural load</li>
                <li><strong>River Sand:</strong> Properly graded, washed and clean for plastering and masonry</li>
                <li><strong>Ready Mix Plaster:</strong> Just add water — consistent quality, faster application</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">How We Work</div><h2 className="section-title">Simple, transparent process</h2></div>
          <div className="grid-4 mt-16">
            {[
              ["01", "Share Requirements", "Tell us the material, grade, quantity and site location."],
              ["02", "Get a Quote", "Our team sends competitive pricing and delivery timelines."],
              ["03", "Quality Check", "Every batch is tested and certified before dispatch."],
              ["04", "On-Time Delivery", "Our logistics network delivers to your site, PAN-India."],
            ].map(([n, t, d]) => (
              <div className="card feature-card reveal" key={n}>
                <div style={{ fontSize: 34, fontFamily: "Manrope", fontWeight: 800, color: "rgba(211,165,66,.5)", marginBottom: 12 }}>{n}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-cream">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="center reveal"><div className="eyebrow">FAQs</div><h2 className="section-title">Common questions</h2></div>
          <div className="mt-16">
            {[
              ["Which RMC grades do you supply?", "We supply M10 through M70 grades, mixed to precise project specifications and tested before dispatch."],
              ["Do you deliver outside major cities?", "Yes. Our plants are in 18 major cities and our logistics network delivers to surrounding regions across India. Contact us for your specific site."],
              ["Are your materials certified?", "Every product is tested and certified to meet industry standards, with batch records available on request."],
              ["How quickly can I get a quote?", "Most quotes are shared within 24 hours of receiving your requirements."],
            ].map(([q, a]) => (
              <details className="card reveal" key={q} style={{ padding: 22, marginBottom: 12 }}>
                <summary style={{ cursor: "pointer", fontWeight: 700, color: "var(--green-deep)" }}>{q}</summary>
                <p style={{ color: "var(--muted)", marginTop: 12, lineHeight: 1.7 }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>Need a custom solution?</h2>
          <p>We specialize in tailored construction material solutions for projects of all sizes across India.</p>
          <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
