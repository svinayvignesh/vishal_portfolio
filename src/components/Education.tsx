import { ExternalLink, FileText } from 'lucide-react';
import { portfolioData, formatPeriod, type Certification } from '@/data/portfolioData';
import { SectionDrawing } from './SectionDrawing';

const { education, certifications } = portfolioData;

export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="education" />
      <div className="wrap">
        <h2 id="education-title" className="t-h2">
          Education and certifications
        </h2>
        <div className="spread mt-8">
          <div>
            <h3 className="t-h4">Degrees</h3>
            <ul className="mt-4 space-y-4">
              {education.map((item) => (
                <li key={item.degree} className="flex items-center gap-4 rounded-lg border border-rule bg-panel p-4">
                  {item.logo && (
                    <div className="logo-tile h-14 w-28 shrink-0 px-2.5 py-1.5">
                      <img
                        src={item.logo}
                        alt={`${item.school} logo`}
                        width={96}
                        height={48}
                        loading="lazy"
                        className="size-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-[640]">{item.degree}</p>
                    <p className="t-small text-steel">{item.school}</p>
                    <p className="t-small text-steel tabular-nums">{formatPeriod(item.period)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div id="certifications" className="scroll-mt-[calc(var(--bar-h)+1.5rem)]">
            <h3 className="t-h4">Certifications</h3>
            <ul className="mt-4 divide-y divide-rule border-y border-rule">
              {certifications.map((cert) => (
                <CertificationRow key={cert.name} cert={cert} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function CertificationRow({ cert }: { cert: Certification }) {
  const isPdf = cert.link?.endsWith('.pdf');
  return (
    <li className="py-3.5">
      {cert.link ? (
        <a
          href={cert.link}
          target="_blank"
          rel="noopener"
          className="group flex items-center justify-between gap-4 font-[580]"
        >
          <span className="group-hover:underline group-hover:underline-offset-4">{cert.name}</span>
          <span className="t-small flex shrink-0 items-center gap-1.5 font-normal text-steel">
            {isPdf ? <FileText size={15} aria-hidden="true" /> : <ExternalLink size={15} aria-hidden="true" />}
            {isPdf ? 'PDF' : 'Credly'}
          </span>
        </a>
      ) : (
        <div>
          <p className="font-[580]">{cert.name}</p>
          <p className="t-small text-steel">
            {[cert.issuer, cert.issueDate && `Issued ${cert.issueDate}`, cert.credentialId && `Credential ${cert.credentialId}`]
              .filter(Boolean)
              .join(', ')}
          </p>
        </div>
      )}
    </li>
  );
}
