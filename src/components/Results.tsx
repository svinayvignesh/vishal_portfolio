import { portfolioData, roleAnchor, shortYears, type Result } from '@/data/portfolioData';
import { SectionDrawing } from './SectionDrawing';

const { results, roles } = portfolioData;

const formatValue = (value: number, unit: Result['unit']) => (unit === '%' ? `${value}%` : `${value} ${unit ?? ''}`.trim());

export function Results() {
  return (
    <section id="results" aria-labelledby="results-title" className="section has-sheet border-t border-rule">
      <SectionDrawing kind="results" />
      <div className="wrap">
        <h2 id="results-title" className="t-h2">
          Results
        </h2>
        <p className="mt-3 measure text-steel">Measured before and after. Each result links to the role it came from.</p>
        <ul className="mt-8 grid gap-x-[var(--page-gap)] spread:grid-cols-2 wide:grid-cols-3">
          {results.map((result) => (
            <ResultRow key={result.id} result={result} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ResultRow({ result }: { result: Result }) {
  const role = roles.find((r) => r.id === result.roleId);
  const hasBars = result.before !== undefined && result.after !== undefined;
  const max = hasBars ? Math.max(result.before!, result.after!, result.unit === '%' ? 100 : 0) : 1;

  return (
    <li className="border-t border-rule py-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="t-h4">{result.label}</h3>
        <p className="shrink-0 text-[1.75rem] leading-none font-[720] tabular-nums [font-stretch:112%]">
          {result.change}
        </p>
      </div>

      {hasBars && (
        <dl className="mt-4 grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-2 text-[0.9rem]">
          <dt className="text-steel">Before</dt>
          <dd className="flex items-center gap-3">
            <span className="bar-track flex-1">
              <span className="bar bg-before" style={{ width: `${(result.before! / max) * 100}%` }} />
            </span>
            <span className="w-16 text-right tabular-nums">{formatValue(result.before!, result.unit)}</span>
          </dd>
          <dt className="font-semibold">After</dt>
          <dd className="flex items-center gap-3">
            <span className="bar-track flex-1">
              <span className="bar bg-after" style={{ width: `${(result.after! / max) * 100}%` }} />
            </span>
            <span className="w-16 text-right font-semibold tabular-nums">{formatValue(result.after!, result.unit)}</span>
          </dd>
        </dl>
      )}

      {role && (
        <a href={`#${roleAnchor(role.id)}`} className="link t-small mt-3 inline-block text-steel">
          {role.company}, <span className="whitespace-nowrap">{shortYears(role.period)}</span>
        </a>
      )}
    </li>
  );
}
