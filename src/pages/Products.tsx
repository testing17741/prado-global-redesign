import { Check, ShoppingCart, Plus, MapPinned } from "lucide-react";
import { Link } from "react-router-dom";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";
import { useEcommerce } from "../lib/settings";
import { getCart, saveCart } from "../lib/store";

export default function Products() {
  const { content } = useContent();
  const ecom = useEcommerce();
  const p = content.productsPage;

  function addToCart(product: (typeof content.catalog)[number]) {
    const cart = getCart();
    const found = cart.find((c) => c.id === product.id);
    if (found) found.qty += 1;
    else cart.push({ id: product.id, name: product.name, unit: product.unit, qty: 1 });
    saveCart(cart);
    window.dispatchEvent(new Event("cart-changed"));
    const btn = document.getElementById(`add-${product.id}`);
    if (btn) {
      btn.textContent = "Added ✓";
      setTimeout(() => (btn.textContent = "Add to Enquiry"), 1500);
    }
  }

  return (
    <>
      <SEO
        title="Products"
        description={p.sub}
        schema={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: content.catalog.map((item, i) => ({
            "@type": "ListItem", position: i + 1,
            item: { "@type": "Product", name: item.name, description: item.description, image: item.image },
          })),
        }}
      />
      <section className="hero" style={{ minHeight: 400, padding: "140px 0 70px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{p.eyebrow}</div>
          <h1 style={{ fontSize: "clamp(40px,5vw,68px)" }}>{p.title}</h1>
          <p className="hero-sub">{p.sub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container grid-3">
          {content.catalog.map((item) => (
            <div className="card service-card reveal" id={item.id} key={item.id} style={{ scrollMarginTop: 100 }}>
              <div style={{ position: "relative" }}>
                <img src={item.image} alt={item.name} className="service-img" loading="lazy" />
                {item.badge && <span className="badge">{item.badge}</span>}
              </div>
              <div className="service-card-body">
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: ".1em", color: "var(--gold)", fontWeight: 800 }}>{item.category}</div>
                <h3>{item.name}</h3>
                <p style={{ color: "var(--gold)", fontWeight: 700, fontSize: 13 }}>{item.tagline}</p>
                <p>{item.description}</p>
                <div className="card-meta"><MapPinned size={13} /> {item.availability}</div>
                <div className="feature-list">
                  {item.features.map((f) => <span className="feature-chip" key={f}><Check size={11} style={{ display: "inline", marginRight: 4 }} />{f}</span>)}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #eef2f0", paddingTop: 16, gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>Pricing</div>
                    <div style={{ fontWeight: 800, color: "var(--green)" }}>{item.priceLabel}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{item.unit}</div>
                  </div>
                  {ecom ? (
                    <button id={`add-${item.id}`} className="btn btn-green" style={{ fontSize: 13, padding: "10px 14px" }} onClick={() => addToCart(item)}>
                      <ShoppingCart size={15} /> Add to Enquiry
                    </button>
                  ) : (
                    <Link to="/contact" className="btn btn-green" style={{ fontSize: 13, padding: "10px 14px" }}>Request Quote</Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-cream">
        <div className="container">
          <div className="center reveal"><div className="eyebrow">{p.specsTitle}</div><h2 className="section-title">Product comparison</h2><p className="section-sub" style={{ margin: "16px auto 0" }}>{p.specsSub}</p></div>
          <div className="card reveal mt-16" style={{ overflowX: "auto" }}>
            <table className="table">
              <thead><tr><th>Product</th><th>Key detail</th><th>Best for</th><th>Supply network</th></tr></thead>
              <tbody>
                {content.catalog.map((item) => (
                  <tr key={item.id}><td style={{ fontWeight: 700 }}>{item.name}</td><td>{item.features.join(" · ")}</td><td>{item.category}</td><td>{item.availability}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2 reveal" style={{ alignItems: "center", gap: 60 }}>
            <img src={content.catalog[0].image} alt="Quality materials" style={{ width: "100%", borderRadius: 20, boxShadow: "0 24px 60px rgba(3,79,50,.15)" }} loading="lazy" />
            <div>
              <div className="eyebrow">Quality assurance</div>
              <h2 className="section-title">{p.qualityTitle}</h2><p className="section-sub">{p.qualitySub}</p>
              <div style={{ marginTop: 24, lineHeight: 2 }}>{p.qualityPoints.map((q) => <div key={q}>✓ {q}</div>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section quote-section">
        <div className="container center reveal">
          <Plus size={36} color="var(--gold-light)" style={{ marginBottom: 16 }} />
          <h2>{p.ctaTitle}</h2><p>{p.ctaSub}</p>
          {ecom ? <Link to="/cart" className="btn btn-primary mt-16">View Enquiry Cart</Link> : <Link to="/contact" className="btn btn-primary mt-16">Request a Quote</Link>}
        </div>
      </section>
    </>
  );
}
