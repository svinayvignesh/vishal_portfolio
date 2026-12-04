import { useRef } from 'react';
import { portfolioData } from '@/data/portfolioData';
import { useSeen } from '@/hooks/useSeen';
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
          <p className="about-headline mt-4">{about.headline}</p>
          <div className="mt-5 space-y-4 measure">
            {about.story.map((paragraph) => (
              <p key={paragraph.slice(0, 24)}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="spread:pt-2">
          <RatingPlate />
          <ValuesCycle />
        </div>
      </div>
    </section>
  );
}

/** "At a glance" as the rating plate a machine carries: the headline figure, then the specs. */
function RatingPlate() {
  return (
    <div className="plate">
      <h3 className="plate-title">At a glance</h3>
      <p className="plate-rating">
        <span className="plate-figure">{about.experience.value}</span>
        <span className="plate-figure-label">{about.experience.label}</span>
      </p>
      <dl className="plate-rows">
        {about.facts.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Continuous-improvement wheel: polar point (degrees clockwise from +x) on a circle round the centre. */
const at = (angle: number, r: number) => {
  const a = (angle * Math.PI) / 180;
  return [60 + r * Math.cos(a), 60 + r * Math.sin(a)].map((n) => n.toFixed(2)).join(' ');
};

/** The ring's four arrows, one from each value to the next, clockwise from the top. */
const ARROWS = [0, 1, 2, 3].map((k) => {
  const from = -90 + 90 * k + 17;
  const to = from + 90 - 34;
  const tip = to + 6;
  return {
    arc: `M ${at(from, 44)} A 44 44 0 0 1 ${at(to, 44)}`,
    head: `M ${at(tip, 44)} L ${at(to, 48.5)} L ${at(to, 39.5)} Z`,
  };
});

/** A small ten-tooth gear for the hub. */
const HUB = (() => {
  const teeth = 10;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const c = (360 / teeth) * i;
    const step = 360 / teeth;
    d += `${i ? 'L' : 'M'} ${at(c - step * 0.3, 13)} L ${at(c - step * 0.16, 17)} L ${at(c + step * 0.16, 17)} L ${at(c + step * 0.3, 13)} `;
    d += `A 13 13 0 0 1 ${at(c + step * 0.7, 13)} `;
  }
  return `${d}Z`;
})();

/** "What I care about": the four values around a continuous-improvement cycle, which turns once in view. */
function ValuesCycle() {
  const root = useRef<HTMLDivElement>(null);
  useSeen(root, '.cycle');

  return (
    <div ref={root} className="mt-10">
      <h3 className="t-h4">What I care about</h3>
      <ul className="cycle">
        {about.values.map((value, i) => (
          <li key={value} className={`cycle-value cycle-value-${i}`}>
            {value}
          </li>
        ))}
        <li className="cycle-ring" aria-hidden="true">
          <svg className="drawing" viewBox="0 0 120 120" focusable="false">
            <circle cx={60} cy={60} r={44} className="cycle-track" />
            <g className="cycle-arrows">
              {ARROWS.map(({ arc, head }) => (
                <g key={arc}>
                  <path d={arc} />
                  <path d={head} className="solid" />
                </g>
              ))}
            </g>
            <g className="cycle-hub">
              <path d={HUB} />
              <circle cx={60} cy={60} r={5} />
            </g>
          </svg>
        </li>
      </ul>
    </div>
  );
}
