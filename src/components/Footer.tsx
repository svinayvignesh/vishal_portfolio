import { models } from '@/data/models';
import { portfolioData } from '@/data/portfolioData';

const { personal, siteCredit } = portfolioData;

export function Footer() {
  return (
    <footer className="border-t border-rule bg-panel pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <div className="wrap spread t-small text-steel">
        <div>
          <p className="font-[600] text-ink">
            © {new Date().getFullYear()} {personal.name}
          </p>
          <p className="mt-1">
            Website by{' '}
            <a href={siteCredit.url} target="_blank" rel="noopener" className="link">
              {siteCredit.name}
            </a>
          </p>
          <a href="#top" className="link mt-4 inline-block">
            Back to top
          </a>
        </div>
        <div>
          <p className="font-[600] text-ink">3D model credits</p>
          <ul className="mt-2 space-y-1.5">
            {Object.values(models).map(({ id, credit }) => (
              <li key={id}>
                <a href={credit.sourceUrl} target="_blank" rel="noopener" className="link">
                  {credit.title}
                </a>{' '}
                by{' '}
                <a href={credit.authorUrl} target="_blank" rel="noopener" className="link">
                  {credit.author}
                </a>
                ,{' '}
                <a href={credit.licenseUrl} target="_blank" rel="noopener license" className="link">
                  {credit.license}
                </a>
              </li>
            ))}
          </ul>
          <p className="t-tiny mt-3">Models are compressed and simplified for the web.</p>
        </div>
      </div>
    </footer>
  );
}
