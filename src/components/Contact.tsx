import { FileText, Mail, Phone } from 'lucide-react';
import { portfolioData } from '@/data/portfolioData';
import { SectionDrawing } from './SectionDrawing';
import { LinkedInIcon } from './icons';

const { personal } = portfolioData;

export function Contact() {
  const rows = [
    { href: `mailto:${personal.email}`, label: 'Email', value: personal.email, icon: <Mail size={20} aria-hidden="true" /> },
    {
      href: `tel:${personal.phone.replace(/[^\d+]/g, '')}`,
      label: 'Phone',
      value: personal.phone,
      icon: <Phone size={20} aria-hidden="true" />,
    },
    {
      href: `https://${personal.linkedin}`,
      label: 'LinkedIn',
      value: personal.linkedin,
      icon: <LinkedInIcon className="size-5" />,
      external: true,
    },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="contact" />
      <div className="wrap spread">
        <div>
          <h2 id="contact-title" className="t-h2">
            Let’s talk
          </h2>
          <p className="mt-4 measure text-steel">
            I’m always open to discussing process improvement opportunities, manufacturing challenges, or potential
            collaborations.
          </p>
          <a href={personal.resume} target="_blank" rel="noopener" className="btn btn-solid mt-6">
            <FileText size={18} aria-hidden="true" />
            Download résumé (PDF)
          </a>
        </div>
        <ul className="divide-y divide-rule border-y border-rule">
          {rows.map((row) => (
            <li key={row.label}>
              <a
                href={row.href}
                {...(row.external ? { target: '_blank', rel: 'noopener' } : {})}
                className="group flex items-center gap-4 py-4"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-rule bg-panel">
                  {row.icon}
                </span>
                <span className="min-w-0">
                  <span className="t-small block text-steel">{row.label}</span>
                  <span className="block truncate text-[1.05rem] font-[600] group-hover:underline group-hover:underline-offset-4">
                    {row.value}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
