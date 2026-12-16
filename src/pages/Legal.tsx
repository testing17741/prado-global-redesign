import { Link } from "react-router-dom";
import { SEO } from "../components/Layout";
import { useContent } from "../lib/content";

type Section = { h: string; p: string[] };

const policies: Record<string, { title: string; intro: string; sections: Section[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "This policy explains what we collect, why we collect it, and what you can ask us to do with it. It applies to pradoglobal.in and applies to visitors in India and elsewhere.",
    sections: [
      { h: "What we collect", p: ["When you send an enquiry or order, we collect your name, email address, phone number, company name (if given), and the details of your project.", "Our admin login uses your email address and a one-time code. We store a session record so you stay logged in. This is a strictly necessary session cookie — we do not use advertising or tracking cookies."] },
      { h: "Why we use it", p: ["To reply to your enquiry, prepare quotes, arrange delivery, and keep a record of the work. We do not sell personal data and we do not use it for ads."] },
      { h: "Legal basis and retention", p: ["We process data to fulfil your request and to meet legal and accounting obligations. Enquiry and order records are kept for as long as needed for the business relationship and applicable law, then removed or anonymised."] },
      { h: "Who can see it", p: ["Only our authorised team and the service providers who run this website, email delivery and hosting. They are bound to handle data only for our instructions."] },
      { h: "Your rights", p: ["You may ask to access, correct, delete, or restrict the use of your data, or ask for a copy. Under India's Digital Personal Data Protection Act, 2023, you may also withdraw consent and nominate another person to exercise rights on your behalf. If you are in the EU/UK, you have equivalent rights under GDPR, including the right to lodge a complaint with your local regulator.", "To exercise a right, email info@pradoglobal.in with the subject 'Data Request'. We will verify your identity and respond within the time required by law."] },
      { h: "Grievance / Data Protection contact", p: ["For India: the Grievance Officer can be reached at info@pradoglobal.in. We aim to acknowledge data grievances within 7 working days.", "For other regions, the same address is the contact point for privacy requests."] },
      { h: "Children", p: ["This website is intended for business use. We do not knowingly collect data from children."] },
      { h: "Changes", p: ["We may update this policy. The current version is always available at this page."] },
    ],
  },
  terms: {
    title: "Terms of Use",
    intro: "By using pradoglobal.in or placing an enquiry, you agree to these terms. Please read them before relying on any information here.",
    sections: [
      { h: "Website content", p: ["Product descriptions, specifications and images are for general information. Final grades, quantities, prices and delivery terms are confirmed in a written quote or invoice issued by Prado Global."] },
      { h: "Quotes and orders", p: ["A submitted enquiry is a request, not a confirmed order. No contract exists until we issue a written quote and you accept it, or we issue an invoice."] },
      { h: "Pricing", p: ["Prices are quoted per project and may change with input costs, location and quantity. Taxes and freight are stated separately on the quote."] },
      { h: "Delivery", p: ["Delivery dates are estimates based on site access, weather, and road conditions. We will tell you as soon as a schedule changes."] },
      { h: "Your responsibilities", p: ["Provide accurate site details, ensure access for delivery vehicles, and arrange authorised receipt of material at site."] },
      { h: "Limitation", p: ["To the extent permitted by law, Prado Global is not liable for indirect losses or delays caused by events outside our reasonable control."] },
      { h: "Governing law", p: ["These terms are governed by the laws of India. Courts at the place of our registered office will have jurisdiction, subject to any mandatory consumer protection law that applies to you."] },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    intro: "We keep this short: this website uses one strictly necessary cookie for the secure admin session. We do not run analytics, advertising, or cross-site tracking cookies.",
    sections: [
      { h: "Strictly necessary cookie", p: ["prado_session — holds a signed session token so the administrator can stay signed in after email verification. It is httpOnly, Secure on HTTPS, SameSite=Strict, and expires automatically. Removing it simply logs you out."] },
      { h: "Local storage", p: ["Your cookie choice and any enquiry cart items are stored in your browser's local storage. They stay on your device and are not sent to third parties."] },
      { h: "No consent required for necessary cookies", p: ["Under India's DPDP Act and the EU ePrivacy rules, cookies needed for a service you explicitly request (like a secure login) do not require consent. We still show a notice so you know what is stored."] },
      { h: "Managing cookies", p: ["You can clear cookies and local storage in your browser settings at any time. This will remove your login session and saved enquiry list."] },
      { h: "Questions", p: ["Email info@pradoglobal.in with any question about cookies or data storage."] },
    ],
  },
};

export default function Legal({ kind }: { kind: "privacy" | "terms" | "cookies" }) {
  const { content } = useContent();
  const doc = policies[kind];
  return (
    <>
      <SEO title={doc.title} description={doc.intro} />
      <section className="hero" style={{ minHeight: 340, padding: "140px 0 60px" }}>
        <div className="container hero-content">
          <div className="eyebrow" style={{ color: "var(--gold-light)" }}>{content.site.name}</div>
          <h1 style={{ fontSize: "clamp(38px,5vw,60px)" }}>{doc.title}</h1>
        </div>
      </section>
      <section className="section">
        <div className="container" style={{ maxWidth: 820 }}>
          <p style={{ color: "var(--muted)", lineHeight: 1.8, fontSize: 17 }}>{doc.intro}</p>
          {doc.sections.map((s) => (
            <div key={s.h} style={{ marginTop: 34 }}>
              <h2 style={{ fontSize: 22, color: "var(--green-deep)", marginBottom: 10 }}>{s.h}</h2>
              {s.p.map((para, i) => <p key={i} style={{ color: "var(--muted)", lineHeight: 1.8, marginBottom: 10 }}>{para}</p>)}
            </div>
          ))}
          <div style={{ marginTop: 40 }}>
            <Link to="/contact" className="btn btn-green">Contact Us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
