import { ArrowUpRight } from "lucide-react";
import { useContent } from "../lib/content";

export default function OfficeCard() {
  const { content } = useContent();
  const site = content.site;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.address)}`;

  return (
    <div className="card office-card reveal">
      <div>
        <span className="eyebrow">Registered office</span>
        <h2>Prado Global LLP · Mumbai</h2>
        <p>{site.address}</p>
      </div>
      <a href={directions} target="_blank" rel="noreferrer noopener" className="btn btn-dark-outline">
        Get directions <ArrowUpRight size={15} />
      </a>
    </div>
  );
}
