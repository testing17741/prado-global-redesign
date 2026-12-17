import { MapPinned, Truck, ShieldCheck, Clock, Globe2, Phone, MessageCircle, Navigation, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";

const icons: Record<string, React.ReactNode> = {
  logistics: <Truck size={24} />, quality: <ShieldCheck size={24} />,
  support: <Clock size={24} />, network: <Globe2 size={24} />,
};

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function Locations() {
  const { content } = useContent();
  const l = content.locations;
  const site = content.site;
  const regionFor = (city: string) =>
    l.regions.find((r) => r.cities.some((c) => c.toLowerCase() === city.toLowerCase()))?.name || "India";

  return (
    <>
      <SEO
        title="RMC Plant Locations"
        description={l.sub}
        schema={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: site.name,
          telephone: site.phone,
          address: site.address,
          areaServed: l.regions.map((r) => ({ "@type": "AdministrativeArea", name: r.name })),
        }}
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{l.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{l.title}</h1>
          <p className="hero-sub">{l.sub}</p>
          <div className="hero-actions">
            <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="btn btn-primary"><Phone size={17} /> Call {site.phone}</a>
            <a href={site.whatsapp} target="_blank" rel="noreferrer noopener" className="btn btn-outline"><MessageCircle size={17} /> WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card hq-card reveal">
            <div>
              <div className="eyebrow">Headquarters</div>
              <h2 style={{ fontSize: 24, color: "var(--green-deep)", margin: "10px 0 8px" }}>Prado Global LLP · Mumbai</h2>
              <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{site.address}</p>
            </div>
            <div className="hq-actions">
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`} target="_blank" rel="noreferrer noopener" className="btn btn-dark-outline"><Navigation size={15} /> Get directions</a>
              <a href={`mailto:${site.email}`} className="map-link">{site.email}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">{l.networkTitle}</div><h2 className="section-title">Our plant network</h2><p className="section-sub" style={{ margin: "16px auto 0" }}>{l.networkSub}</p></div>
          <div className="grid-3 mt-16">
            {content.rmcPlants.map((city, i) => (
              <div className="card plant-card reveal" id={slug(city)} key={city} style={{ scrollMarginTop: 100 }}>
                <div className="plant-top">
                  <div className="feature-icon"><MapPinned size={24} /></div>
                  <span className="plant-no">Plant {String(i + 1).padStart(2, "0")}</span>
                </div>
                <div className="card-meta">{regionFor(city)} · Ready Mix Concrete</div>
                <h3>{city}</h3>
                <p>Batched to spec, tested before dispatch and delivered to your site.</p>
                <div className="card-links">
                  <Link to="/contact" className="btn btn-green" style={{ fontSize: 12, padding: "9px 14px" }}>Get a quote</Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${city}, India`)}`}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn btn-dark-outline"
                    style={{ fontSize: 12, padding: "9px 14px" }}
                  >
                    <Navigation size={13} /> Directions
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Coverage</div><h2 className="section-title">Across every region</h2></div>
          <div className="grid-2 mt-16">
            {l.regions.map((r) => (
              <div className="card feature-card reveal" key={r.name}>
                <div className="region-head">
                  <h3 style={{ fontSize: 20, marginBottom: 4 }}>{r.name}</h3>
                  <span className="region-count">{r.cities.length} cities</span>
                </div>
                <div className="city-list">
                  {r.cities.map((c) => <span className="city-chip" key={c}><MapPinned size={12} /> {c}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream">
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
          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <Link to="/contact" className="btn btn-primary">Request a Quote <ArrowRight size={16} /></Link>
            <a href={site.whatsapp} target="_blank" rel="noreferrer noopener" className="btn btn-outline"><MessageCircle size={16} /> WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
