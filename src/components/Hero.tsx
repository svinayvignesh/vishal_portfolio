import { FileText, Mail, Phone } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { HeroBackdrop } from './HeroBackdrop';
import { LinkedInIcon } from './icons';

const { personal } = portfolioData;
const [role, focus] = personal.title.split('|').map((part) => part.trim());

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-name" className="hero pt-8 pb-14 spread:pt-14 spread:pb-20">
      <div className="wrap spread">
        <div className="relative">
          <HeroBackdrop />
          <img
            src={personal.photo}
            srcSet={`${personal.photoSmall} 256w, ${personal.photo} 720w`}
            sizes="(orientation: landscape) and (min-width: 560px) 128px, 96px"
            alt={`Portrait of ${personal.name}`}
            width={720}
            height={723}
            fetchPriority="high"
            className="size-24 rounded-lg border border-rule object-cover spread:size-32"
          />
          <h1 id="hero-name" className="t-name mt-6">
            {personal.name}
          </h1>
          <p className="mt-4 text-[1.15rem] leading-snug font-[620] [font-stretch:108%] spread:text-[1.3rem]">
            {role}
            {focus && <span className="block font-normal text-steel">{focus}</span>}
          </p>
        </div>

        <div className="flex flex-col justify-end gap-6">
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
