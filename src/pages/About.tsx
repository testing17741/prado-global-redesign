import { Link } from "react-router-dom";
import { SEO } from "../components/Layout";
import { founders, whyUs, site } from "../data/site";
import { ShieldCheck, Truck, Tag, MapPinned, Headphones, Award } from "lucide-react";

const icons: Record<string, React.ReactNode> = {
  shield: <ShieldCheck size={24} />,
  truck: <Truck size={24} />,
  tag: <Tag size={24} />,
  map: <MapPinned size={24} />,
  headphones: <Headphones size={24} />,
  award: <Award size={24} />,
};

export default function About() {
  return (
    <>
      <SEO
        title="About Us"
        description="Prado Global is built on friendship and driven by excellence — 10+ years, 50+ projects, PAN-India construction material supply."
      />
      <section className="hero" style={{ minHeight: 420, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>About Prado Global</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>Built on Friendship.<br /><span>Driven by Excellence.</span></h1>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2 reveal" style={{ gap: 60, alignItems: "center" }}>
            <div>
              <div className="eyebrow">Who We Are</div>
              <h2 className="section-title">{site.subtitle}</h2>
              <p style={{ color: "var(--muted)", lineHeight: 1.8, marginTop: 20 }}>
                Prado Global is a trusted construction materials partner delivering excellence through commitment, innovation, and unwavering quality standards. With over a decade of experience and 50+ successful project deliveries, we've earned the confidence of builders across India.
              </p>
              <p style={{ color: "var(--muted)", lineHeight: 1.8, marginTop: 16 }}>
                Our strategic RMC plant network spans India's major metropolitan cities — from Mumbai and Delhi NCR to Bengaluru, Chennai and beyond — enabling reliable, on-time delivery wherever our clients build.
              </p>
              <div className="grid-2 mt-16" style={{ gap: 16 }}>
                <div className="stat-box"><div className="val">10+</div><div className="lbl">Years Experience</div></div>
                <div className="stat-box"><div className="val">50+</div><div className="lbl">Projects Delivered</div></div>
                <div className="stat-box"><div className="val">18</div><div className="lbl">Plant Cities</div></div>
                <div className="stat-box"><div className="val">100%</div><div className="lbl">Quality Assured</div></div>
              </div>
            </div>
            <img
              src="https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=80"
              alt="Modern construction project"
              style={{ width: "100%", borderRadius: 20, boxShadow: "0 24px 60px rgba(3,79,50,.15)" }}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Our Leadership</div><h2 className="section-title">The people behind Prado Global</h2></div>
          <div className="grid-2 mt-16" style={{ maxWidth: 760, margin: "40px auto 0" }}>
            {founders.map((f) => (
              <div className="card feature-card center reveal" key={f.name} style={{ padding: 36 }}>
                <div style={{ width: 74, height: 74, borderRadius: "50%", background: "linear-gradient(135deg,var(--green),#047450)", color: "#fff", display: "grid", placeItems: "center", fontSize: 28, fontFamily: "Manrope", fontWeight: 800, margin: "0 auto 18px" }}>{f.name.charAt(0)}</div>
                <h3>{f.name}</h3>
                <p className="text-gold" style={{ fontWeight: 700 }}>{f.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">Why Choose Us</div><h2 className="section-title">Our commitment to you</h2></div>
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

      <section className="section quote-section">
        <div className="container center reveal">
          <h2>Ready to build with us?</h2>
          <p style={{ marginBottom: 26 }}>Let's discuss your project requirements.</p>
          <Link to="/contact" className="btn btn-primary">Request a Quote</Link>
        </div>
      </section>
    </>
  );
}
