import { Rotate3d, Smartphone } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState, type RefObject } from 'react';
import { models } from '@/data/models';
import { portfolioData, roleAnchor, shortYears } from '@/data/portfolioData';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useStageInput } from '@/hooks/useStageInput';
import { useTilt } from '@/hooks/useTilt';
import { scrollToId, SPREAD_QUERY } from '@/lib/layout';
import { motion, useStage } from '@/state/stage';
import { CountUp } from './CountUp';
import { StageBoundary } from './StageBoundary';

const loadStageCanvas = () => import('@/three/StageCanvas');
/** Pixels at the top/bottom of the stage covered by the caption and the progress bar. */
const SPREAD_INSETS = { top: 104, bottom: 84 };
const PHONE_INSETS = { top: 40, bottom: 34 };
const StageCanvas = lazy(loadStageCanvas);
const roles = portfolioData.roles;

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function prefersSaveData() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

/**
 * The pinned 3D stage for the experience section: the model for the role being
 * read, a caption, and a progress bar with one segment per role.
 */
export function Stage({ stageRef }: { stageRef: RefObject<HTMLDivElement | null> }) {
  const activeIndex = useStage((s) => s.activeIndex);
  const status = useStage((s) => s.modelStatus);
  const hasInteracted = useStage((s) => s.hasInteracted);
  const role = roles[activeIndex];
  const model = models[role.model];
  const headlineResult = role.impact?.[0];
  const spread = useMediaQuery(SPREAD_QUERY);
  const { tilt, toggle } = useTilt();

  const canvasRef = useRef<HTMLDivElement>(null);
  useStageInput(canvasRef);

  const [webgl] = useState(supportsWebGL);
  const [optedIn, setOptedIn] = useState(() => !prefersSaveData());
  const [mounted, setMounted] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  // Mount the 3D view when the browser is idle or the stage is near, whichever is first.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !webgl || !optedIn || mounted) return;
    const mount = () => setMounted(true);
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) mount();
      },
      { rootMargin: '150% 0px' },
    );
    near.observe(el);
    const idle = window.setTimeout(() => {
      loadStageCanvas().then(mount, () => undefined);
    }, 2500);
    return () => {
      near.disconnect();
      window.clearTimeout(idle);
    };
  }, [stageRef, webgl, optedIn, mounted]);

  // Render only while the stage is on screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      motion.stageVisible = visible;
      setOnScreen(visible);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [stageRef]);

  const insets = spread ? SPREAD_INSETS : PHONE_INSETS;
  const showHint = !hasInteracted && mounted && status === 'ready';

  return (
    <div ref={stageRef} className="stage" aria-roledescription="3D model viewer">
      <div
        ref={canvasRef}
        className="stage-canvas"
        role="img"
        tabIndex={0}
        aria-label={`3D model: ${model.name}. Use the left and right arrow keys to turn it.`}
      >
        {mounted && (
          <StageBoundary>
            <Suspense fallback={null}>
              <StageCanvas active={onScreen} insets={insets} />
            </Suspense>
          </StageBoundary>
        )}
      </div>

      <div className="cell-marks" aria-hidden="true" />

      <div className="stage-caption pointer-events-none absolute top-0 left-0 max-w-[72%] pt-[1.3rem] pr-4 pl-[2rem] spread:pt-[2.4rem] spread:pl-[2.9rem]">
        {/* The role's headline result rides along with the model, so it stays in view while reading. */}
        <div aria-live="polite">
          {headlineResult ? (
            <p className="stage-kpi">
              <span className="stage-kpi-value">
                <CountUp key={role.id} impact={headlineResult} />
              </span>
              <span className="stage-kpi-label">{headlineResult.label}</span>
            </p>
          ) : (
            <p className="text-[0.9rem] leading-tight font-[650] [font-stretch:108%]">{role.title}</p>
          )}
        </div>
        {spread && (
          <p className="stage-credit pointer-events-auto t-tiny mt-2 text-steel">
            {model.name} by{' '}
            <a href={model.credit.sourceUrl} target="_blank" rel="noopener" className="link">
              {model.credit.author}
            </a>
            , {model.credit.license}
          </p>
        )}
      </div>

      <div className="absolute top-0 right-0 flex items-center gap-2 px-[1.35rem] pt-[0.95rem] spread:px-8 spread:pt-7">
        {showHint && (
          <span className="stage-hint t-tiny flex items-center gap-1.5 text-steel" aria-hidden="true">
            <Rotate3d size={15} />
            Drag to turn
          </span>
        )}
        {tilt !== 'unsupported' && mounted && (
          <button
            type="button"
            onClick={toggle}
            aria-pressed={tilt === 'on'}
            title={tilt === 'denied' ? 'Motion access is off in Settings' : 'Tilt your phone to turn the model'}
            className={`grid size-9 place-items-center rounded-full border transition-colors ${
              tilt === 'on' ? 'border-safety bg-safety text-on-safety' : 'border-rule bg-panel/80 text-ink'
            }`}
          >
            <Smartphone size={17} aria-hidden="true" />
            <span className="sr-only">Tilt to turn the model</span>
          </button>
        )}
      </div>

      <StageStatus
        webgl={webgl}
        optedIn={optedIn}
        onOptIn={() => setOptedIn(true)}
        loading={mounted && status === 'loading'}
        failed={status === 'error'}
        waiting={!mounted && webgl && optedIn}
      />

      <nav className="stage-steps" aria-label="Jump to a role">
        {roles.map((r, i) => (
          <button
            key={r.id}
            type="button"
            className="step"
            data-state={i === activeIndex ? 'active' : i < activeIndex ? 'done' : 'next'}
            aria-current={i === activeIndex ? 'step' : undefined}
            aria-label={`${r.title}, ${r.company}, ${shortYears(r.period)}`}
            onClick={() => scrollToId(roleAnchor(r.id))}
          >
            {spread && <span className="step-label">{shortYears(r.period)}</span>}
            <span className="step-bar">{i === activeIndex && <span className="step-fill" data-step-fill />}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

interface StageStatusProps {
  webgl: boolean;
  optedIn: boolean;
  onOptIn: () => void;
  loading: boolean;
  failed: boolean;
  waiting: boolean;
}

function StageStatus({ webgl, optedIn, onOptIn, loading, failed, waiting }: StageStatusProps) {
  let content: React.ReactNode = null;
  if (!webgl) content = <p>3D models need WebGL, which this browser has turned off.</p>;
  else if (!optedIn)
    content = (
      <button type="button" onClick={onOptIn} className="btn btn-sm btn-line pointer-events-auto bg-panel">
        Load 3D models (about 7 MB)
      </button>
    );
  else if (failed) content = <p>This model didn’t load. The role details are below.</p>;
  else if (loading || waiting) content = <p className="animate-pulse">Loading 3D model…</p>;
  if (!content) return null;

  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center px-10 text-center t-small text-steel">
      {content}
    </div>
  );
}
