import { FileText } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';

const { personal } = portfolioData;

const sectionLinks = [
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#education', label: 'Education' },
];

export function TopBar() {
  return (
    <header className="topbar">
      <div className="wrap flex h-full items-center justify-between gap-3">
        <a
          href="#top"
          className="truncate text-[1.0625rem] font-[680] tracking-[-0.01em] [font-stretch:120%]"
          aria-label={`${personal.name}, back to top`}
        >
          {personal.name}
        </a>
        <nav aria-label="Sections" className="flex items-center gap-1.5">
          {sectionLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden rounded px-2.5 py-1.5 text-[0.9rem] font-medium text-steel hover:text-ink md:inline-block"
            >
              {link.label}
            </a>
          ))}
          <a href="#contact" className="btn btn-sm btn-line">
            Contact
          </a>
          <a href={personal.resume} target="_blank" rel="noopener" className="btn btn-sm btn-solid">
            <FileText size={16} strokeWidth={2} aria-hidden="true" />
            Résumé
          </a>
        </nav>
      </div>
    </header>
  );
}
