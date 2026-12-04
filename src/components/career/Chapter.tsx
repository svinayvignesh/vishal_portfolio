import { Calendar, MapPin } from 'lucide-react';
import { models } from '@/data/models';
import { formatPeriod, roleAnchor, type CareerRole, type Project } from '@/data/portfolioData';
import { CertificateDialog } from './CertificateDialog';

interface ChapterProps {
  role: CareerRole;
  project?: Project;
}

/** One role: everything about it on one scroll, no tabs. */
export function Chapter({ role, project }: ChapterProps) {
  const titleId = `${role.id}-title`;
  const model = models[role.model];

  return (
    <li id={roleAnchor(role.id)} data-chapter className="chapter" aria-labelledby={titleId}>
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

      <p className="measure mt-5">{role.summary}</p>

      {project && (
        <div className="measure mt-6 rounded-lg border border-rule bg-panel px-4 py-4">
          <p className="t-tiny font-[560] text-steel">{project.category} project</p>
          <p className="t-h4 mt-1">{project.title}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.metrics.map((metric) => (
              <li key={metric} className="rounded bg-concrete px-2 py-1 text-[0.85rem] font-[620]">
                {metric}
              </li>
            ))}
          </ul>
          <p className="t-small mt-3 text-steel">{project.technologies.join(', ')}</p>
        </div>
      )}

      <h4 className="t-h4 mt-8">Key achievements</h4>
      <ul className="ticks measure mt-3 space-y-2.5">
        {role.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>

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
