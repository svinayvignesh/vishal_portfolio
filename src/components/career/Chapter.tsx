import { Calendar, MapPin } from 'lucide-react';
import { useRef } from 'react';
import { models } from '@/data/models';
import { formatPeriod, roleAnchor, type CareerRole, type Project } from '@/data/portfolioData';
import { useSeen } from '@/hooks/useSeen';
import { CertificateDialog } from './CertificateDialog';
import { ImpactReadout } from './ImpactReadout';

interface ChapterProps {
  role: CareerRole;
  project?: Project;
}

/**
 * One role, written to be skimmed: a one-line headline, the results set big,
 * then achievements that lead with what changed. Each lead gets underlined in
 * safety yellow as it scrolls into view, so a glance down the page picks up
 * the story.
 */
export function Chapter({ role, project }: ChapterProps) {
  const titleId = `${role.id}-title`;
  const model = models[role.model];
  const ref = useRef<HTMLLIElement>(null);
  useSeen(ref, '[data-lead]');

  return (
    <li ref={ref} id={roleAnchor(role.id)} data-chapter className="chapter" aria-labelledby={titleId}>
      <header className="flex items-start gap-4">
        {role.logo && (
          <div className="logo-tile size-14 p-1.5">
            <img
              src={role.logo}
              alt={`${role.company} logo`}
              width={44}
              height={44}
              loading="lazy"
              className="size-full object-contain"
            />
          </div>
        )}
        <div className="min-w-0 pt-0.5">
          <h3 id={titleId} className="t-h3">
            {role.title}
          </h3>
          <p className="mt-1 font-[560]">{role.company}</p>
        </div>
      </header>

      <ul className="t-small mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-steel">
        <li className="flex items-center gap-1.5">
          <Calendar size={15} aria-hidden="true" />
          <span className="sr-only">Dates: </span>
          {formatPeriod(role.period)}
        </li>
        {role.location && (
          <li className="flex items-center gap-1.5">
            <MapPin size={15} aria-hidden="true" />
            <span className="sr-only">Location: </span>
            {role.location}
          </li>
        )}
      </ul>

      <p className="role-headline measure mt-5">{role.headline}</p>

      {role.impact && <ImpactReadout impact={role.impact} />}

      <h4 className="t-h4 mt-9">Key achievements</h4>
      <ul className="achievements measure mt-4">
        {role.highlights.map(({ lead, detail }) => (
          <li key={lead} data-lead>
            <p>
              <strong className="lead">{lead}</strong>
            </p>
            {detail && <p className="detail">{detail}</p>}
          </li>
        ))}
      </ul>

      {project && (
        <div className="measure mt-8 rounded-lg border border-rule bg-panel px-4 py-4">
          <p className="t-tiny font-[560] text-steel">{project.category} project</p>
          <p className="t-h4 mt-1">{project.title}</p>
          <p className="t-small mt-2 text-steel">{project.technologies.join(', ')}</p>
        </div>
      )}

      <h4 className="t-h4 mt-8">Skills applied</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {role.skills.map((skill) => (
          <li key={skill} className="chip">
            {skill}
          </li>
        ))}
      </ul>

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        {role.certificate && <CertificateDialog src={role.certificate} title={`${role.company} certificate`} />}
        <p className="t-tiny text-steel">
          3D model: {model.name}, by {model.credit.author} ({model.credit.license})
        </p>
      </div>
    </li>
  );
}
