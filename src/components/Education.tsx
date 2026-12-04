import { useRef, type CSSProperties } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { portfolioData, formatPeriod, type Certification } from '@/data/portfolioData';
import { useSeen } from '@/hooks/useSeen';
import { SectionDrawing } from './SectionDrawing';

const { education, certifications } = portfolioData;

export function Education() {
  const wall = useRef<HTMLUListElement>(null);
  useSeen(wall, '.cert');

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
            <ul ref={wall} className="cert-wall">
              {certifications.map((cert, i) => (
                <CertificationSeal key={cert.name} cert={cert} index={i} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Points round a rosette: alternate outer and inner radii, like a certificate seal's edge. */
const ROSETTE = Array.from({ length: 48 }, (_, k) => {
  const r = k % 2 ? 44.5 : 48;
  const a = (k * Math.PI) / 24;
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');

/** A certification as a seal with its acronym, then the name, issuer and the proof. */
function CertificationSeal({ cert, index }: { cert: Certification; index: number }) {
  const isPdf = cert.link?.endsWith('.pdf');
  const issued = [cert.issuer, cert.issueDate].filter(Boolean).join(', ');
  const markSize = cert.mark.length <= 3 ? 25 : cert.mark.length <= 4 ? 19.5 : cert.mark.length <= 5 ? 16 : 14.5;
  const body = (
    <>
      <svg className="cert-seal drawing" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <polygon points={ROSETTE} className="cert-seal-edge" />
        <circle cx={50} cy={50} r={36} className="cert-seal-ring" />
        <circle cx={50} cy={50} r={32.5} className="cert-seal-ring thin" />
        <text x={50} y={51} textAnchor="middle" dominantBaseline="central" fontSize={markSize} className="cert-seal-mark">
          {cert.mark}
        </text>
      </svg>
      <span className="cert-name">{cert.name}</span>
      {issued && <span className="cert-issuer">{issued}</span>}
      <span className="cert-proof">
        {cert.link ? (
          <>
            {isPdf ? <FileText size={14} aria-hidden="true" /> : <ExternalLink size={14} aria-hidden="true" />}
            {isPdf ? 'Certificate (PDF)' : 'Credly badge'}
          </>
        ) : (
          cert.credentialId && `Credential ${cert.credentialId}`
        )}
      </span>
    </>
  );

  return (
    <li className="cert" data-featured={cert.featured ? '' : undefined} style={{ '--i': index } as CSSProperties}>
      {cert.link ? (
        <a href={cert.link} target="_blank" rel="noopener" className="cert-card">
          {body}
        </a>
      ) : (
        <div className="cert-card">{body}</div>
      )}
    </li>
  );
}
