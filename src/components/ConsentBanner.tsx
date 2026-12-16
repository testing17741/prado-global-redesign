import { useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";

const KEY = "prado_cookie_consent";

export default function ConsentBanner() {
  const [choice, setChoice] = useState<string | null>(() => localStorage.getItem(KEY));
  if (choice) return null;

  function decide(value: string) {
    localStorage.setItem(KEY, value);
    setChoice(value);
  }

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      style={{
        position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 500,
        background: "#fff", borderTop: "2px solid var(--gold)",
        boxShadow: "0 -8px 40px rgba(0,0,0,.15)", padding: "18px 4vw",
      }}
    >
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, maxWidth: 760 }}>
          <Cookie size={22} color="var(--gold)" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: 13, lineHeight: 1.6, color: "#40524a", margin: 0 }}>
            We use a strictly necessary session cookie to keep the admin login secure. We do not run advertising or tracking cookies.
            Read our <Link to="/cookies" style={{ color: "var(--green)", fontWeight: 700 }}>Cookie Policy</Link> and{" "}
            <Link to="/privacy" style={{ color: "var(--green)", fontWeight: 700 }}>Privacy Policy</Link>.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-dark-outline" style={{ fontSize: 13, padding: "10px 16px" }} onClick={() => decide("essential")}>
            Essential only
          </button>
          <button className="btn btn-green" style={{ fontSize: 13, padding: "10px 16px" }} onClick={() => decide("all")}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
