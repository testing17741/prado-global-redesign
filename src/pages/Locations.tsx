import { MapPinned } from "lucide-react";
import { SEO } from "../components/Layout";
import { rmcPlants } from "../data/site";

export default function Locations() {
  return (
    <>
      <SEO
        title="RMC Plant Locations"
        description="Prado Global's Ready-Mix Concrete plants across 18 major Indian cities — Mumbai, Delhi NCR, Pune, Bengaluru, Hyderabad, Chennai and more."
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>PAN-India Reach</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>Our RMC <span>Plant Locations</span></h1>
          <p className="hero-sub">Strategically established across major metropolitan cities, with ongoing expansion to serve more of India.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            {rmcPlants.map((city, i) => (
              <div className="card feature-card reveal" key={city}>
                <div className="feature-icon"><MapPinned size={24} /></div>
                <div style={{ fontSize: 11, color: "var(--gold)", fontWeight: 800, textTransform: "uppercase", letterSpacing: ".1em" }}>Plant {String(i + 1).padStart(2, "0")}</div>
                <h3>{city}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
