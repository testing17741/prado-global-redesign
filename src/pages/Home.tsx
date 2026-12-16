import { Link } from "react-router-dom";
import { ShieldCheck, Truck, Tag, MapPinned, Headphones, Award, ArrowRight, Check } from "lucide-react";
import { SEO } from "../components/Layout";
import LeadForm from "../components/LeadForm";
import { services, whyUs, founders, rmcPlants } from "../data/site";

const icons: Record<string, React.ReactNode> = {
  shield: <ShieldCheck size={24} />,
  truck: <Truck size={24} />,
  tag: <Tag size={24} />,
  map: <MapPinned size={24} />,
  headphones: <Headphones size={24} />,
  award: <Award size={24} />,
};

export default function Home() {
  return (
    <>
      <SEO
        title="Construction Materials Supplier Across India"
        description="Prado Global — premium Ready Mix Concrete, AAC Blocks, River Sand & Ready Mix Plaster supplier across India. 10+ years, 50+ projects. Request a quote."
        schema={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Prado Global",
          url: "https://pradoglobal.in",
          description: "Premium supplier of construction materials across India",
          foundingDate: "2015",
          founders: founders.map((f) => ({ "@type": "Person", name: f.name, jobTitle: f.role })),
          areaServed: { "@type": "Country", name: "India" },
          contactPoint: { "@type": "ContactPoint", contactType: "sales", email: "info@pradoglobal.in" },
        }}
      />

      {/* HERO */}
      <section className="hero">
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>Premium supplier of construction materials across India</div>
          <h1>From Earth <span>To Excellence</span></h1>
          <p className="hero-sub">
            Building India's future with quality-certified Ready Mix Concrete, AAC Blocks, River Sand and Ready Mix Plaster — delivered on time, every time.
          </p>
          <div className="hero-actions">
            <Link to="/contact" className="btn btn-primary">Request a Quote <ArrowRight size={18} /></Link>
            <Link to="/services" className="btn btn-outline">Explore Services</Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><strong>100%</strong><span>Quality Assured</span></div>
            <div className="hero-stat"><strong>50+</strong><span>Projects Delivered</span></div>
            <div className="hero-stat"><strong>10+</strong><span>Years Experience</span></div>
            <div className="hero-stat"><strong>18</strong><span>RMC Plant Cities</span></div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">Our Premium Services</div>
            <h2 className="section-title">Comprehensive construction material solutions</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>
              Tailored to meet your project requirements — from foundation to finish.
            </p>
          </div>
          <div className="grid-4 mt-16">
            {services.map((s) => (
              <div className="card service-card reveal" key={s.id}>
                <div style={{ position: "relative" }}>
                  <img src={s.image} alt={s.name} className="service-img" loading="lazy" />
                  {s.badge && <span className="badge">{s.badge}</span>}
                </div>
                <div className="service-card-body">
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <div className="feature-list">
                    {s.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                  </div>
                  <Link to={`/products#${s.id}`} className="text-green" style={{ fontWeight: 700, fontSize: 14 }}>
                    Learn more →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">Why Choose Prado Global?</div>
            <h2 className="section-title">We deliver excellence through commitment</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>
              Innovation, unwavering quality standards, and a partner-first approach.
            </p>
          </div>
          <div className="grid-3 mt-16">
            {whyUs.map((w) => (
              <div className="card feature-card reveal" key={w.title}>
                <div className="feature-icon">{icons[w.icon]}</div>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RMC PLANTS */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: "center", gap: 60 }}>
            <div className="reveal">
              <div className="eyebrow">Our RMC Plant Locations</div>
              <h2 className="section-title">Strategically positioned. Nationwide reach.</h2>
              <p className="section-sub">
                Our Ready-Mix Concrete plants are established across major metropolitan cities in India, with ongoing expansion to strengthen our nationwide presence.
              </p>
              <div style={{ marginTop: 26 }}>
                {rmcPlants.map((p) => <span className="map-pin" key={p}><MapPinned size={13} color="var(--gold)" />{p}</span>)}
              </div>
              <Link to="/locations" className="btn btn-green mt-16">View All Locations <ArrowRight size={17} /></Link>
            </div>
            <div className="reveal">
              <img
                src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80"
                alt="RMC plant operations"
                style={{ width: "100%", borderRadius: 20, boxShadow: "0 24px 60px rgba(3,79,50,.15)" }}
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FOUNDERS */}
      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">Our Leadership</div>
            <h2 className="section-title">Built on Friendship, Driven by Excellence</h2>
          </div>
          <div className="grid-2 mt-16" style={{ maxWidth: 760, margin: "40px auto 0" }}>
            {founders.map((f) => (
              <div className="card feature-card center reveal" key={f.name} style={{ padding: 36 }}>
                <div style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg,var(--green),#047450)", color: "#fff", display: "grid", placeItems: "center", fontSize: 26, fontFamily: "Manrope", fontWeight: 800, margin: "0 auto 18px" }}>
                  {f.name.charAt(0)}
                </div>
                <h3>{f.name}</h3>
                <p style={{ color: "var(--gold)", fontWeight: 700 }}>{f.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE CTA */}
      <section className="section quote-section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: "center", gap: 60 }}>
            <div className="reveal">
              <div className="eyebrow" style={{ color: "var(--gold-light)" }}>Need a Custom Solution?</div>
              <h2>Let's build something exceptional together.</h2>
              <p>We specialize in tailored construction material solutions for projects of all sizes across India.</p>
            </div>
            <div className="form-card reveal">
              <LeadForm compact />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
