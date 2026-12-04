/**
 * Landing-page backdrop: a spur-gear pair drawn like an engineering drawing
 * (pitch circles, centre lines, a centre-distance dimension). A nod to Vishal's
 * gear-mesh stiffness research. Where the browser supports scroll-driven
 * animations, the gears turn in mesh as the page scrolls (styles.css).
 */

const MODULE = 10;

interface GearSpec {
  cx: number;
  cy: number;
  teeth: number;
  /** Rotation that sets where the teeth sit, in radians. */
  phase: number;
  bore: number;
}

function gearPath({ cx, cy, teeth, phase }: GearSpec) {
  const pitch = (MODULE * teeth) / 2;
  const tip = pitch + MODULE;
  const root = pitch - 1.25 * MODULE;
  const step = (2 * Math.PI) / teeth;
  const rootHalf = step * 0.27;
  const tipHalf = step * 0.15;
  const point = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;

  let d = '';
  for (let i = 0; i < teeth; i++) {
    const c = phase + i * step;
    d += `${i === 0 ? 'M' : 'L'} ${point(root, c - rootHalf)} `;
    d += `L ${point(tip, c - tipHalf)} L ${point(tip, c + tipHalf)} L ${point(root, c + rootHalf)} `;
    d += `A ${root} ${root} 0 0 1 ${point(root, c + step - rootHalf)} `;
  }
  return `${d}Z`;
}

function Gear({ spec, className }: { spec: GearSpec; className: string }) {
  const { cx, cy, teeth, bore } = spec;
  const pitch = (MODULE * teeth) / 2;
  return (
    <g className={`gear ${className}`} style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <path d={gearPath(spec)} fill="currentColor" fillOpacity={0.035} stroke="currentColor" strokeWidth={1.4} />
      <circle cx={cx} cy={cy} r={pitch * 0.45} fill="none" stroke="currentColor" strokeOpacity={0.55} />
      <circle cx={cx} cy={cy} r={bore} fill="none" stroke="currentColor" strokeWidth={1.4} />
      <rect x={cx - 4} y={cy - bore - 6} width={8} height={8} fill="none" stroke="currentColor" />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        const r = pitch * 0.7;
        return (
          <circle key={k} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={pitch * 0.09} fill="none" stroke="currentColor" strokeOpacity={0.7} />
        );
      })}
    </g>
  );
}

export function HeroBackdrop() {
  const a: GearSpec = { cx: 300, cy: 300, teeth: 24, phase: 0, bore: 22 };
  const b: GearSpec = { cx: 500, cy: 300, teeth: 16, phase: Math.PI - Math.PI / 16, bore: 16 };
  const dash = '22 5 3 5';

  return (
    <svg className="hero-drawing" viewBox="0 0 800 600" aria-hidden="true" focusable="false">
      {/* Pitch circles and centre lines (chain lines, as on a drawing). */}
      <g fill="none" stroke="currentColor" strokeOpacity={0.6} strokeDasharray={dash}>
        <circle cx={a.cx} cy={a.cy} r={120} />
        <circle cx={b.cx} cy={b.cy} r={80} />
        <line x1={120} y1={300} x2={660} y2={300} />
        <line x1={300} y1={130} x2={300} y2={470} />
        <line x1={500} y1={200} x2={500} y2={430} />
      </g>

      <Gear spec={a} className="gear-a" />
      <Gear spec={b} className="gear-b" />

      {/* Annotations, on screens wide enough to read them. */}
      <g className="hero-annotation">
        <g stroke="currentColor" strokeOpacity={0.75} fill="none">
          <line x1={300} y1={440} x2={300} y2={532} />
          <line x1={500} y1={400} x2={500} y2={532} />
          <line x1={306} y1={520} x2={494} y2={520} />
          <path d="M 306 520 l 12 -4 v 8 z M 494 520 l -12 -4 v 8 z" fill="currentColor" stroke="none" />
        </g>
        <g fill="currentColor" fillOpacity={0.9} fontFamily="Archivo, sans-serif" fontSize={18} fontWeight={600}>
          <text x={400} y={510} textAnchor="middle">
            a = 200
          </text>
          <text x={168} y={156}>z = 24</text>
          <text x={448} y={196}>z = 16</text>
        </g>
      </g>
    </svg>
  );
}
