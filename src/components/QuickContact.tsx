import { MessageCircle, Phone, Mail } from "lucide-react";
import { useContent } from "../lib/content";

export default function QuickContact() {
  const { content } = useContent();
  const { site } = content;
  const phoneHref = `tel:${site.phone.replace(/[^\d+]/g, "")}`;
  const whatsapp = site.whatsapp || `https://wa.me/${site.phone.replace(/[^\d]/g, "")}`;

  return (
    <div className="quick-contact" aria-label="Quick contact options">
      <a className="qc-btn qc-wa" href={whatsapp} target="_blank" rel="noreferrer noopener" aria-label="Chat on WhatsApp">
        <MessageCircle size={22} />
        <span className="qc-label">WhatsApp</span>
      </a>
      <a className="qc-btn qc-call" href={phoneHref} aria-label={`Call ${site.phone}`}>
        <Phone size={21} />
        <span className="qc-label">Call now</span>
      </a>
      <a className="qc-btn qc-mail" href={`mailto:${site.email}`} aria-label={`Email ${site.email}`}>
        <Mail size={20} />
        <span className="qc-label">Email</span>
      </a>
    </div>
  );
}
