import { MapPinned, Truck, ShieldCheck, Clock } from "lucide-react";
import { SEO } from "../components/Layout";
import { rmcPlants } from "../data/site";
import { Link } from "react-router-dom";

const regions = [
  { name: "West India", cities: ["Mumbai Metropolitan Region", "Pune", "Ahmedabad", "Surat", "Goa"] },
  { name: "North India", cities: ["Delhi NCR", "Jaipur", "Lucknow", "Patna"] },
  { name: "South India", cities: ["Bengaluru", "Hyderabad", "Chennai", "Coimbatore"] },
  { name: "East & Central India", cities: ["Kolkata", "Bhubaneshwar", "Guwahati", "Nagpur", "Indore"] },
];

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

      {/* ALL CITIES */}
      <section className="section">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">18 Cities. One Standard.</div>
            <h2 className="section-title">Our plant network</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>
              Ready-Mix Concrete plants positioned to keep your project moving, wherever you build.
            </p>
          </div>
          <div className="grid-3 mt-16">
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

      {/* BY REGION */}
      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Coverage</div><h2 className="section-title">Serving every region</h2></div>
          <div className="grid-2 mt-16">
            {regions.map((r) => (
              <div className="card feature-card reveal" key={r.name}>
                <h3 style={{ fontSize: 20, marginBottom: 12 }}>{r.name}</h3>
                <p style={{ lineHeight: 2 }}>
                  {r.cities.map((c, i) => (
                    <span key={c}>{i > 0 && " · "}{c}</span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ADVANTAGES */}
      <section className="section">
        <div className="container">
          <div className="grid-4">
            {[
              [Truck, "Reliable Logistics", "On-time delivery across the network."],
              [ShieldCheck, "Consistent Quality", "Same certified standard in every city."],
              [Clock, "24/7 Support", "Dedicated help whenever you need it."],
              [MapPinned, "Expanding Reach", "New plants added as we grow."],
            ].map(([Icon, title, desc]: any) => (
              <div className="card feature-card reveal" key={title}>
                <div className="feature-icon"><Icon size={24} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>Don't see your city?</h2>
          <p>We deliver PAN-India. Tell us your site location and we'll arrange supply.</p>
          <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
