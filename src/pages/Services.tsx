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
