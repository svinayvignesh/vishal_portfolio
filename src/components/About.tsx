import { portfolioData } from '@/data/portfolioData';
import { SectionDrawing } from './SectionDrawing';

const { about } = portfolioData;

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="about" />
      <div className="wrap spread">
        <div>
          <h2 id="about-title" className="t-h2">
            About
          </h2>
          <p className="t-lede mt-4 measure font-[560]">{about.headline}</p>
          <div className="mt-5 space-y-4 measure">
            {about.story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="spread:pt-2">
          <h3 className="t-h4">At a glance</h3>
          <ul className="ticks mt-3 space-y-2">
            {about.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h3 className="t-h4 mt-8">What I care about</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {about.values.map((value) => (
              <li key={value} className="chip">
                {value}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
