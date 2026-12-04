import { FileText, Mail, Phone } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { CertStrip } from './CertStrip';
import { HeroPortrait } from './HeroPortrait';
import { LinkedInIcon } from './icons';

const { personal } = portfolioData;
const [role, focus] = personal.title.split('|').map((part) => part.trim());

/**
 * Phones: portrait centred on top, then name, role and certifications centred, then
 * the summary. Two-page layouts: the portrait has the left page to itself and the
 * text sits on the right, so nothing crosses the fold of a foldable.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name" className="hero">
      <div className="wrap spread hero-pages">
        <HeroPortrait />

        <div className="hero-text">
          <div className="hero-id">
            <h1 id="hero-name" className="t-name">
              {personal.name}
            </h1>
            <p className="mt-3 text-[1.15rem] leading-snug font-[620] [font-stretch:108%] spread:text-[1.3rem]">
              {role}
              {focus && <span className="block font-normal text-steel">{focus}</span>}
            </p>
            <CertStrip />
          </div>

          <p className="t-lede measure font-[520]">{personal.tagline}</p>
          <p className="measure text-steel">{personal.summary}</p>
          <div className="flex flex-wrap gap-2.5">
            <a href={`mailto:${personal.email}`} className="btn btn-solid">
              <Mail size={18} aria-hidden="true" />
              Email
            </a>
            <a href={`https://${personal.linkedin}`} target="_blank" rel="noopener" className="btn btn-line">
              <LinkedInIcon className="size-4" />
              LinkedIn
            </a>
            <a href={personal.resume} target="_blank" rel="noopener" className="btn btn-line">
              <FileText size={18} aria-hidden="true" />
              Résumé (PDF)
            </a>
            <a href={`tel:${personal.phone.replace(/[^\d+]/g, '')}`} className="btn btn-line">
              <Phone size={18} aria-hidden="true" />
              Call
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
