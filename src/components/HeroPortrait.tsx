/**
 * Landing portrait: Vishal's photo set in the hub of a spur gear, drawn like an
 * engineering drawing (pitch circles, centre lines and, on wide screens, the tooth
 * counts and centre distance). A nod to his gear-mesh stiffness research. Where
 * the browser supports scroll-driven animations, the gears turn in mesh as the
 * page scrolls (styles.css); the photo stays still.
 *
 * Geometry is in drawing units with the big gear's centre at (0, 0). The .portrait
 * box is the big gear's tip circle, so the SVG and photo are placed in percentages
 * of that box and scale together.
 */
import { portfolioData } from '@/data/portfolioData';

const { personal } = portfolioData;

const MODULE = 10;
const BIG_TEETH = 24;
const PINION_TEETH = 12;
/** Line of centres from the big gear to the pinion (SVG angle, clockwise from +x). */
const MESH = (-30 * Math.PI) / 180;
const CENTRE_DISTANCE = (MODULE * (BIG_TEETH + PINION_TEETH)) / 2;
const BIG_PITCH = (MODULE * BIG_TEETH) / 2;
const BIG_TIP = BIG_PITCH + MODULE;
const PINION_PITCH = (MODULE * PINION_TEETH) / 2;
/** The photo sits inside the big gear's rim (root circle at 107.5). */
const PHOTO_R = 96;
const RIM_R = 101;
/** Drawing area: room for the pinion, centre lines and annotations. */
const VIEW = { x: -160, y: -195, w: 410, h: 360 };

const BOX = 2 * BIG_TIP;
const pct = (units: number) => `${((units / BOX) * 100).toFixed(3)}%`;
const f = (n: number) => n.toFixed(2);

function gearPath(teeth: number, phase: number, cx = 0, cy = 0) {
  const pitch = (MODULE * teeth) / 2;
  const tip = pitch + MODULE;
  const root = pitch - 1.25 * MODULE;
  const step = (2 * Math.PI) / teeth;
  const rootHalf = step * 0.27;
  const tipHalf = step * 0.15;
  const point = (r: number, a: number) => `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;

  let d = '';
  for (let i = 0; i < teeth; i++) {
    const c = phase + i * step;
    d += `${i === 0 ? 'M' : 'L'} ${point(root, c - rootHalf)} `;
    d += `L ${point(tip, c - tipHalf)} L ${point(tip, c + tipHalf)} L ${point(root, c + rootHalf)} `;
    d += `A ${root} ${root} 0 0 1 ${point(root, c + step - rootHalf)} `;
  }
  return `${d}Z`;
}

export function HeroPortrait() {
  const u = { x: Math.cos(MESH), y: Math.sin(MESH) };
  const n = { x: -u.y, y: u.x };
  const pinion = { x: CENTRE_DISTANCE * u.x, y: CENTRE_DISTANCE * u.y };
  const pinionTip = PINION_PITCH + MODULE;

  // Aligned dimension for the centre distance, offset to the lower right.
  const OFFSET = 150;
  const at = (p: { x: number; y: number }, along: number, across: number) => ({
    x: p.x + u.x * along + n.x * across,
    y: p.y + u.y * along + n.y * across,
  });
  const origin = { x: 0, y: 0 };
  const d1 = at(origin, 0, OFFSET);
  const d2 = at(pinion, 0, OFFSET);
  const arrow = (tip: { x: number; y: number }, dir: 1 | -1) => {
    const a = at(tip, 9 * dir, 3);
    const b = at(tip, 9 * dir, -3);
    return `M ${f(tip.x)} ${f(tip.y)} L ${f(a.x)} ${f(a.y)} L ${f(b.x)} ${f(b.y)} Z`;
  };
  const label = at({ x: (d1.x + d2.x) / 2, y: (d1.y + d2.y) / 2 }, 0, -6);
  const angle = (MESH * 180) / Math.PI;

  return (
    <div className="portrait">
      <svg
        className="drawing portrait-drawing"
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        style={{ left: pct(VIEW.x + BIG_TIP), top: pct(VIEW.y + BIG_TIP), width: pct(VIEW.w) }}
        aria-hidden="true"
        focusable="false"
      >
        {/* Pitch circles and centre lines (chain lines, as on a drawing). */}
        <g className="chain">
          <circle r={BIG_PITCH} />
          <circle cx={pinion.x} cy={pinion.y} r={PINION_PITCH} />
          <line x1={-BIG_TIP - 22} y1={0} x2={BIG_TIP + 22} y2={0} />
          <line x1={0} y1={-BIG_TIP - 22} x2={0} y2={BIG_TIP + 22} />
          <line x1={pinion.x - pinionTip - 12} y1={pinion.y} x2={pinion.x + pinionTip + 12} y2={pinion.y} />
          <line x1={pinion.x} y1={pinion.y - pinionTip - 12} x2={pinion.x} y2={pinion.y + pinionTip + 12} />
          <line x1={0} y1={0} x2={pinion.x} y2={pinion.y} />
        </g>

        <g className="gear gear-a">
          <path d={gearPath(BIG_TEETH, MESH)} className="gear-body" />
          <circle r={RIM_R} className="gear-rim" />
        </g>

        <g className="gear gear-b">
          <path d={gearPath(PINION_TEETH, MESH + Math.PI - Math.PI / PINION_TEETH, pinion.x, pinion.y)} className="gear-body" />
          <circle cx={pinion.x} cy={pinion.y} r={PINION_PITCH * 0.45} className="gear-rim" />
          <circle cx={pinion.x} cy={pinion.y} r={10} />
          <rect x={pinion.x - 3} y={pinion.y - 14} width={6} height={6} />
        </g>

        {/* Annotations, on screens wide enough to read them. */}
        <g className="hero-annotation">
          <g className="thin">
            <line x1={f(at(origin, 0, BIG_TIP + 6).x)} y1={f(at(origin, 0, BIG_TIP + 6).y)} x2={f(at(origin, 0, OFFSET + 8).x)} y2={f(at(origin, 0, OFFSET + 8).y)} />
            <line x1={f(at(pinion, 0, pinionTip + 6).x)} y1={f(at(pinion, 0, pinionTip + 6).y)} x2={f(at(pinion, 0, OFFSET + 8).x)} y2={f(at(pinion, 0, OFFSET + 8).y)} />
            <line x1={f(d1.x)} y1={f(d1.y)} x2={f(d2.x)} y2={f(d2.y)} />
          </g>
          <path d={`${arrow(d1, 1)} ${arrow(d2, -1)}`} className="solid" />
          <g className="label">
            <text x={f(label.x)} y={f(label.y)} textAnchor="middle" transform={`rotate(${angle} ${f(label.x)} ${f(label.y)})`}>
              a = {CENTRE_DISTANCE}
            </text>
            <text x={-150} y={-120}>
              z = {BIG_TEETH}
            </text>
            <text x={f(pinion.x + 26)} y={f(pinion.y - pinionTip - 14)}>
              z = {PINION_TEETH}
            </text>
          </g>
        </g>
      </svg>

      <img
        className="portrait-photo"
        style={{ left: pct(BIG_TIP - PHOTO_R), top: pct(BIG_TIP - PHOTO_R), width: pct(2 * PHOTO_R) }}
        src={personal.photo}
        srcSet={`${personal.photoSmall} 256w, ${personal.photo} 720w`}
        sizes="(orientation: landscape) and (min-width: 560px) 300px, 220px"
        alt={`Portrait of ${personal.name}`}
        width={720}
        height={720}
        fetchPriority="high"
      />
    </div>
  );
}
