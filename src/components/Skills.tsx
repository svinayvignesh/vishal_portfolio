import { portfolioData } from '@/data/portfolioData';
import { SectionDrawing } from './SectionDrawing';

const { expertise } = portfolioData;

export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="skills" />
      <div className="wrap">
        <h2 id="skills-title" className="t-h2">
          Skills
        </h2>
        <div className="mt-8 grid gap-x-[var(--page-gap)] gap-y-10 spread:grid-cols-2 wide:grid-cols-3">
          {expertise.map((group) => (
            <div key={group.category}>
              <h3 className="t-h4 border-b border-rule pb-3">{group.category}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li key={skill} className="chip">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
