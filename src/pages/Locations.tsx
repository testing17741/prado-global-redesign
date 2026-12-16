import { MapPinned, Truck, ShieldCheck, Clock, Globe2 } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";

const icons: Record<string, React.ReactNode> = {
  logistics: <Truck size={24} />, quality: <ShieldCheck size={24} />,
  support: <Clock size={24} />, network: <Globe2 size={24} />,
};

export default function Locations() {
  const { content } = useContent();
  const l = content.locations;
  return (
    <>
      <SEO title="RMC Plant Locations" description={l.sub} />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{l.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{l.title}</h1>
          <p className="hero-sub">{l.sub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">{l.networkTitle}</div><h2 className="section-title">Our plant network</h2><p className="section-sub" style={{ margin: "16px auto 0" }}>{l.networkSub}</p></div>
          <div className="grid-3 mt-16">
            {content.rmcPlants.map((city, i) => (
              <div className="card feature-card reveal" key={city}>
                <div className="feature-icon"><MapPinned size={24} /></div>
                <div style={{ fontSize: 11, color: "var(--gold)", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".1em" }}>Plant {String(i + 1).padStart(2, "0")}</div>
                <h3>{city}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Coverage</div><h2 className="section-title">Across every region</h2></div>
          <div className="grid-2 mt-16">
            {l.regions.map((r) => (
              <div className="card feature-card reveal" key={r.name}>
                <h3 style={{ fontSize: 20, marginBottom: 12 }}>{r.name}</h3>
                <p style={{ lineHeight: 2 }}>{r.cities.map((c, i) => <span key={c}>{i > 0 && " · "}{c}</span>)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-4">
            {l.advantages.map((a, i) => (
              <div className="card feature-card reveal" key={a.title}>
                <div className="feature-icon">{icons[["logistics", "quality", "support", "network"][i] || "network"]}</div>
                <h3>{a.title}</h3><p>{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>{l.ctaTitle}</h2><p>{l.ctaSub}</p>
          <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
