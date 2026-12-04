import type { Impact } from '@/data/portfolioData';
import { CountUp } from './CountUp';

/** A role's results, set big like a counter on a production board. */
export function ImpactReadout({ impact }: { impact: Impact[] }) {
  return (
    <dl className="impact">
      {impact.map((item) => (
        <div key={item.label} className="impact-item">
          <dt className="impact-label">{item.label}</dt>
          <dd className="impact-value">
            <CountUp impact={item} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
