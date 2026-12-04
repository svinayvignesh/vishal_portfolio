import { useRef } from 'react';
import { portfolioData } from '@/data/portfolioData';
import { useChapterTracking } from '@/hooks/useChapterTracking';
import { Chapter } from './Chapter';
import { Stage } from './Stage';
import { SectionDrawing } from '@/components/SectionDrawing';

const { roles, projects } = portfolioData;

export function Career() {
  const listRef = useRef<HTMLOListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  useChapterTracking(listRef, stageRef);

  return (
    <section id="experience" aria-labelledby="experience-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="experience" />
      <div className="wrap">
        <header className="mb-8 spread:mb-4">
          <h2 id="experience-title" className="t-h2">
            Experience
          </h2>
          <p className="mt-3 measure text-steel">
            Six roles, most recent first, each paired with a machine from its industry. Drag a model to turn it.
          </p>
        </header>
        <div className="career">
          <div className="stage-pane">
            <Stage stageRef={stageRef} />
          </div>
          <ol ref={listRef}>
            {roles.map((role) => (
              <Chapter key={role.id} role={role} project={projects.find((project) => project.roleId === role.id)} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
