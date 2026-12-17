import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, Mail, MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { useContent } from "../lib/content";
import { useEcommerce } from "../lib/settings";
import ConsentBanner from "./ConsentBanner";
import QuickContact from "./QuickContact";

export function SEO({ title, description, schema, noindex }: { title: string; description: string; schema?: object; noindex?: boolean }) {
  const { content } = useContent();
  const fullTitle = `${title} | ${content.site.name}`;
  useEffect(() => {
    document.title = fullTitle;
    const setMeta = (attr: "name" | "property", key: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = value;
    };
    setMeta("name", "description", description);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "robots", noindex ? "noindex, nofollow, noarchive" : "index, follow, max-image-preview:large");

    const old = document.getElementById("ld-schema");
    old?.remove();
    const script = document.createElement("script");
    script.id = "ld-schema";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(
      schema || {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: content.site.name,
        description: content.site.description,
        url: "https://pradoglobal.in",
        email: content.site.email,
        telephone: content.site.phone,
      },
    );
    document.head.appendChild(script);
  }, [fullTitle, description, schema, noindex, content]);
  return null;
}

function RevealObserver() {
  const loc = useLocation();
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [loc.pathname]);
  return null;
}

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/products", label: "Products" },
  { to: "/locations", label: "Locations" },
  { to: "/contact", label: "Contact" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const ecom = useEcommerce();
  const { content } = useContent();
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    const update = () => {
      try {
        setCartCount(JSON.parse(localStorage.getItem("prado_cart_v1") || "[]").length);
      } catch { /* ignore */ }
    };
    window.addEventListener("cart-changed", update);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("cart-changed", update);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  const { site, footer, settings } = content;

  return (
    <>
      <RevealObserver />
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <div className="container header-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">P</span>
            <span>
              {site.name.split(" ")[0]}<span style={{ color: "var(--gold)" }}>{site.name.split(" ").slice(1).join(" ")}</span>
            </span>
          </Link>
          <nav className={`nav ${open ? "open" : ""}`}>
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className={loc.pathname === l.to ? "active" : ""}>
                {l.label}
              </Link>
            ))}
            <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="header-call" aria-label={`Call ${site.phone}`}>
              <span className="header-call-icon"><Phone size={16} /></span>
              <span className="header-call-text">
                <span className="header-call-label">Call us today</span>
                <span className="header-call-number">{site.phone}</span>
              </span>
            </a>
            {ecom ? (
              <Link to="/cart" className="quote-btn" style={{ position: "relative" }}>
                Cart
                {cartCount > 0 && <span className="cart-dot">{cartCount}</span>}
              </Link>
            ) : (
              <Link to="/contact" className="quote-btn">Get a Quote</Link>
            )}
          </nav>
          <button className="mobile-menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="container">
          <div className="grid-4" style={{ gap: 40 }}>
            <div>
              <Link to="/" className="logo" style={{ color: "#fff" }}>
                <span className="logo-mark">P</span>
                <span>{site.name.split(" ")[0]}<span style={{ color: "var(--gold)" }}>{site.name.split(" ").slice(1).join(" ")}</span></span>
              </Link>
              <p style={{ marginTop: 18, fontSize: 14, lineHeight: 1.7 }}>{footer.blurb}</p>
            </div>
            <div>
              <h4>Quick Links</h4>
              {navLinks.map((l) => (
                <div key={l.to} style={{ marginBottom: 9 }}><Link to={l.to} style={{ fontSize: 14 }}>{l.label}</Link></div>
              ))}
            </div>
            <div>
              <h4>Services</h4>
              {content.catalog.map((s) => (
                <div key={s.id} style={{ marginBottom: 9, fontSize: 14 }}>{s.name}</div>
              ))}
            </div>
            <div>
              <h4>Get in Touch</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <a href={`mailto:${site.email}`} style={{ display: "flex", alignItems: "center", gap: 11, fontSize: 14 }}>
                  <Mail size={16} style={{ color: "var(--gold)", flexShrink: 0 }} />
                  <span>{site.email}</span>
                </a>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} style={{ display: "flex", alignItems: "center", gap: 11, fontSize: 14 }}>
                  <Phone size={16} style={{ color: "var(--gold)", flexShrink: 0 }} />
                  <span>{site.phone}</span>
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ display: "flex", alignItems: "flex-start", gap: 11, fontSize: 14, lineHeight: 1.6 }}
                >
                  <MapPin size={16} style={{ color: "var(--gold)", flexShrink: 0, marginTop: 2 }} />
                  <span>{site.address}<br /><span style={{ color: "var(--gold-light)", fontWeight: 700 }}>Get directions ↗</span></span>
                </a>
                <a
                  href={site.whatsapp || `https://wa.me/${site.phone.replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ display: "flex", alignItems: "center", gap: 11, fontSize: 14 }}
                >
                  <MessageCircle size={16} style={{ color: "var(--gold)", flexShrink: 0 }} />
                  <span>WhatsApp us</span>
                </a>
              </div>
              <Link to="/contact" className="btn btn-primary mt-16" style={{ fontSize: 13, padding: "11px 18px" }}>
                Request a Quote <ArrowRight size={15} />
              </Link>
            </div>
          </div>
          <div className="footer-bottom">
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
              <span>© {new Date().getFullYear()} {footer.copyright}</span>
              <Link to="/privacy">{footer.privacy}</Link>
              <Link to="/terms">{footer.terms}</Link>
              <Link to="/cookies">{footer.cookies}</Link>
            </div>
            <div>
              Developed by <a href={site.developedByUrl} target="_blank" rel="noreferrer" style={{ color: "var(--gold-light)", fontWeight: 700 }}>{site.developedBy}</a>
              {" · "}
              <Link to={`/${settings.adminPath}`} rel="nofollow">Console</Link>
            </div>
          </div>
        </div>
      </footer>
      <ConsentBanner />
      <QuickContact />
    </>
  );
}
