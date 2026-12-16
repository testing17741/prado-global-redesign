import { Check, ShoppingCart, Plus } from "lucide-react";
import { SEO } from "../components/Layout";
import { services } from "../data/site";
import { getCart, saveCart } from "../lib/store";
import { Link } from "react-router-dom";
import { useEcommerce } from "../lib/settings";

export default function Products() {
  const ecom = useEcommerce();
  function addToCart(p: (typeof services)[number]) {
    const cart = getCart();
    const found = cart.find((c) => c.id === p.id);
    if (found) found.qty += 1;
    else cart.push({ id: p.id, name: p.name, unit: p.unit, qty: 1 });
    saveCart(cart);
    window.dispatchEvent(new Event("cart-changed"));
    const btn = document.getElementById(`add-${p.id}`);
    if (btn) {
      btn.textContent = "Added ✓";
      setTimeout(() => (btn.textContent = "Add to Enquiry"), 1500);
    }
  }

  return (
    <>
      <SEO
        title="Products"
        description="Browse Prado Global products — Ready Mix Concrete, AAC Blocks, River Sand and Ready Mix Plaster. Add to enquiry and request a quote."
        schema={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: services.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: { "@type": "Product", name: p.name, description: p.description, image: p.image, brand: { "@type": "Brand", name: "Prado Global" } },
          })),
        }}
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>Our Products</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>Quality Materials. <span>Every Time.</span></h1>
          <p className="hero-sub">Add products to your enquiry cart and request a quote — we'll get back to you with competitive pricing.</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-3">
          {services.map((p) => (
            <div className="card service-card reveal" id={p.id} key={p.id} style={{ scrollMarginTop: 100 }}>
              <div style={{ position: "relative" }}>
                <img src={p.image} alt={p.name} className="service-img" loading="lazy" />
                {p.badge && <span className="badge">{p.badge}</span>}
              </div>
              <div className="service-card-body">
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--gold)", fontWeight: 800 }}>{p.category}</div>
                <h3>{p.name}</h3>
                <p style={{ color: "var(--gold)", fontWeight: 700, fontSize: 13 }}>{p.tagline}</p>
                <p>{p.description}</p>
                <div className="feature-list">
                  {p.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #eef2f0", paddingTop: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>Pricing</div>
                    <div style={{ fontWeight: 800, color: "var(--green)" }}>{p.priceLabel}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{p.unit}</div>
                  </div>
                  {ecom ? (
                    <button id={`add-${p.id}`} className="btn btn-green" style={{ fontSize: 13, padding: "10px 14px" }} onClick={() => addToCart(p)}>
                      <ShoppingCart size={15} /> Add to Enquiry
                    </button>
                  ) : (
                    <Link to="/contact" className="btn btn-green" style={{ fontSize: 13, padding: "10px 14px" }}>
                      Request Quote
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SPECIFICATIONS */}
      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal">
            <div className="eyebrow">At a Glance</div>
            <h2 className="section-title">Product specifications</h2>
            <p className="section-sub" style={{ margin: "16px auto 0" }}>
              A quick comparison to help you plan. Final specifications are confirmed in your quote.
            </p>
          </div>
          <div className="card reveal mt-16" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr><th>Product</th><th>Key Specification</th><th>Best For</th><th>Availability</th></tr>
              </thead>
              <tbody>
                <tr><td style={{ fontWeight: 700 }}>Ready Mix Concrete</td><td>M10 – M70 grades</td><td>Foundations, slabs, structural work</td><td>18 plant cities</td></tr>
                <tr><td style={{ fontWeight: 700 }}>AAC Blocks</td><td>Lightweight, fire resistant</td><td>Walls, insulation, fast builds</td><td>PAN-India</td></tr>
                <tr><td style={{ fontWeight: 700 }}>River Sand</td><td>Washed & properly graded</td><td>Plastering, masonry, mortar</td><td>PAN-India</td></tr>
                <tr><td style={{ fontWeight: 700 }}>Ready Mix Plaster</td><td>Pre-mixed, consistent finish</td><td>Interior & exterior walls</td><td>PAN-India</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* QUALITY */}
      <section className="section">
        <div className="container">
          <div className="grid-2 reveal" style={{ alignItems: "center", gap: 60 }}>
            <img
              src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=900&q=80"
              alt="Quality construction materials"
              style={{ width: "100%", borderRadius: 20, boxShadow: "0 24px 60px rgba(3,79,50,.15)" }}
              loading="lazy"
            />
            <div>
              <div className="eyebrow">Quality Assurance</div>
              <h2 className="section-title">Tested. Certified. Trusted.</h2>
              <p className="section-sub">
                Every product is tested and certified to meet international standards. From raw material selection to final dispatch, quality checks are built into every step.
              </p>
              <div style={{ marginTop: 24, lineHeight: 2 }}>
                <div>✓ 100% quality assured</div>
                <div>✓ Batch-level test records</div>
                <div>✓ On-time delivery, every time</div>
                <div>✓ 50+ projects delivered</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <Plus size={36} color="var(--gold-light)" style={{ marginBottom: 16 }} />
          <h2>Need a different material?</h2>
          <p>Tell us what you need — we'll source it for you.</p>
          {ecom ? (
            <Link to="/cart" className="btn btn-primary mt-16">View Enquiry Cart</Link>
          ) : (
            <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>
          )}
        </div>
      </section>
    </>
  );
}
