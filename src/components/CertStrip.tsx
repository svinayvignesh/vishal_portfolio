import { BadgeCheck } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';

const { certifications } = portfolioData;
const featured = certifications.filter((cert) => cert.featured);
const more = certifications.length - featured.length;

/** The headline certifications, under the name. Each links to the full list further down. */
export function CertStrip() {
  return (
    <ul className="cert-strip" aria-label="Certifications">
      {featured.map((cert) => (
        <li key={cert.name}>
          <a href="#certifications" className="cert-tag" aria-label={cert.name}>
            <BadgeCheck size={16} strokeWidth={2.25} aria-hidden="true" />
            {cert.short ?? cert.name}
          </a>
        </li>
      ))}
      {more > 0 && (
        <li>
          <a href="#certifications" className="cert-more">
            +{more} more<span className="sr-only"> certifications</span>
          </a>
        </li>
      )}
    </ul>
  );
}
