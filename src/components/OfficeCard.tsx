import { MapPin, Phone, Navigation, MessageCircle } from "lucide-react";
import { useContent } from "../lib/content";

export default function OfficeCard({ compact = false }: { compact?: boolean }) {
  const { content } = useContent();
  const site = content.site;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`;

  return (
    <div className="card office-card reveal">
      <div className="office-icon"><MapPin size={22} /></div>
      <div className="office-copy">
        <span className="eyebrow">Registered office</span>
        <h2>Prado Global LLP · Mumbai</h2>
        <p>{site.address}</p>
      </div>
      <div className="office-actions">
        <a href={directions} target="_blank" rel="noreferrer noopener" className="btn btn-dark-outline">
          <Navigation size={15} /> Get directions
        </a>
        <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="office-link"><Phone size={14} /> {site.phone}</a>
        {!compact && (
          <a href={site.whatsapp} target="_blank" rel="noreferrer noopener" className="office-link">
            <MessageCircle size={14} /> WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
