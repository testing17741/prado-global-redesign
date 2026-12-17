import { Link } from "react-router-dom";
import { ShieldCheck, Truck, Tag, MapPinned, Headphones, Award, ArrowRight, Check, Phone, MessageCircle, Navigation } from "lucide-react";
import { SEO } from "../components/Layout";
import LeadForm from "../components/LeadForm";
import { useContent } from "../lib/content";

const icons: Record<string, React.ReactNode> = {
  shield: <ShieldCheck size={24} />,
  truck: <Truck size={24} />,
  tag: <Tag size={24} />,
  map: <MapPinned size={24} />,
  headphones: <Headphones size={24} />,
  award: <Award size={24} />,
};

export default function Home() {
  const { content } = useContent();
  const { hero, home, catalog, whyUs, founders, rmcPlants, site } = content;
  return (
    <>
      <SEO
        title="Construction Materials Supplier Across India"
        description={site.description}
        schema={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: site.name,
          url: "https://pradoglobal.in",
          description: site.subtitle,
          founders: founders.map((f) => ({ "@type": "Person", name: f.name, jobTitle: f.role })),
          areaServed: { "@type": "Country", name: "India" },
          telephone: site.phone,
          address: site.address,
          contactPoint: { "@type": "ContactPoint", contactType: "sales", email: site.email, telephone: site.phone },
          sameAs: [site.whatsapp],
        }}
      />

      <section className="hero">
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{hero.eyebrow}</div>
          <h1>{hero.line1} <span>{hero.line2}</span></h1>
          <p className="hero-sub">{hero.sub}</p>
          <div className="hero-actions">
            <Link to="/contact" className="btn btn-primary">{hero.cta1} <ArrowRight size={18} /></Link>
            <Link to="/services" className="btn btn-outline">{hero.cta2}</Link>
          </div>
          <div className="hero-stats">
            {hero.stats.map((s) => (
              <div className="hero-stat" key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">{home.servicesEyebrow}</div>
            <h2 className="section-title">{home.servicesTitle}</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>{home.servicesSub}</p>
          </div>
          <div className="grid-4 mt-16">
            {catalog.map((s) => (
              <div className="card service-card reveal" key={s.id}>
                <Link to={`/products#${s.id}`} style={{ display: "block", position: "relative" }} aria-label={`View ${s.name}`}>
                  <img src={s.image} alt={s.name} className="service-img" loading="lazy" />
                  {s.badge && <span className="badge">{s.badge}</span>}
                </Link>
                <div className="service-card-body">
                  <Link to={`/products#${s.id}`}><h3 style={{ transition: "color .2s" }}>{s.name}</h3></Link>
                  <p>{s.description}</p>
                  <div className="card-meta"><MapPinned size={13} /> {s.availability} · {s.unit}</div>
                  <div className="feature-list">
                    {s.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                  </div>
                  <Link to={`/products#${s.id}`} className="btn btn-dark-outline" style={{ fontSize: 13, padding: "10px 16px", marginTop: 4 }}>
                    Learn more <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">{home.whyEyebrow}</div>
            <h2 className="section-title">{home.whyTitle}</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>{home.whySub}</p>
          </div>
          <div className="grid-3 mt-16">
            {whyUs.map((w) => (
              <div className="card feature-card reveal" key={w.title}>
                <div className="feature-icon">{icons[w.icon] || icons.shield}</div>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="reveal center" style={{ maxWidth: 820, margin: "0 auto" }}>
            <div className="eyebrow">{home.rmcEyebrow}</div>
            <h2 className="section-title">{home.rmcTitle}</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>{home.rmcSub}</p>
          </div>
          <div className="reveal" style={{ marginTop: 32 }}>
            {rmcPlants.map((p) => (
              <Link to={`/locations#${p.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="map-pin" key={p}>
                <MapPinned size={13} color="var(--gold)" />{p}
              </Link>
            ))}
          </div>
          <div className="reveal center mt-16">
            <Link to="/locations" className="btn btn-green">View All Locations <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="section hq-section">
        <div className="container">
          <div className="card hq-card reveal">
            <div>
              <div className="eyebrow">Registered office</div>
              <h2 style={{ fontSize: 26, color: "var(--green-deep)", margin: "10px 0 8px" }}>Mumbai, Maharashtra — supplying all over India</h2>
              <p style={{ color: "var(--muted)", lineHeight: 1.7, maxWidth: 640 }}>{site.address}</p>
            </div>
            <div className="hq-actions">
              <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="btn btn-green"><Phone size={16} /> {site.phone}</a>
              <a href={site.whatsapp} target="_blank" rel="noreferrer noopener" className="btn btn-dark-outline"><MessageCircle size={16} /> WhatsApp</a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`} target="_blank" rel="noreferrer noopener" className="map-link"><Navigation size={15} /> View on Maps</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">{home.foundersEyebrow}</div>
            <h2 className="section-title">{home.foundersTitle}</h2>
          </div>
          <div className="grid-2 mt-16" style={{ maxWidth: 760, margin: "40px auto 0" }}>
            {founders.map((f) => (
              <div className="card center founder-card reveal" key={f.name}>
                <div className="founder-photo-wrap">
                  <img src={f.image} alt={f.name} loading="lazy" />
                </div>
                <span className="founder-chip">Leadership</span>
                <h3 style={{ fontSize: 20 }}>{f.name}</h3>
                <p style={{ color: "var(--gold)", fontWeight: 700 }}>{f.role}</p>
                <p className="card-meta" style={{ justifyContent: "center" }}><MapPinned size={13} /> Mumbai, Maharashtra</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: "center", gap: 60 }}>
            <div className="reveal">
              <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{home.quoteEyebrow}</div>
              <h2>{home.quoteTitle}</h2>
              <p>{home.quoteSub}</p>
            </div>
            <div className="form-card reveal"><LeadForm compact /></div>
          </div>
        </div>
      </section>
    </>
  );
}
