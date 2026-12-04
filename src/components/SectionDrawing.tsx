/**
 * Section backdrops. Each section is a sheet from the same drawing set: a patch of
 * drafting grid and one line drawing about what the section covers. Decorative
 * only. Where each sits is set in styles.css (.sheet-*): always beside a heading,
 * never behind body text.
 */
import { useId, type ReactNode } from 'react';

export type SheetKind = 'results' | 'experience' | 'skills' | 'about' | 'education' | 'contact';

export function SectionDrawing({ kind }: { kind: SheetKind }) {
  const Drawing = DRAWINGS[kind];
  return (
    <div className={`sheet sheet-${kind}`} aria-hidden="true">
      <Drawing />
    </div>
  );
}

function Sheet({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg className="drawing sheet-drawing" viewBox={`0 0 ${w} ${h}`} focusable="false">
      {children}
    </svg>
  );
}

type Point = [number, number];

/** Filled arrowhead with its tip at (x, y), pointing along `angle` (degrees). */
function arrowHead(x: number, y: number, angle: number, length = 8, half = 2.6) {
  const a = (angle * Math.PI) / 180;
  const bx = x - length * Math.cos(a);
  const by = y - length * Math.sin(a);
  const px = -Math.sin(a) * half;
  const py = Math.cos(a) * half;
  return `M ${x} ${y} L ${(bx + px).toFixed(2)} ${(by + py).toFixed(2)} L ${(bx - px).toFixed(2)} ${(by - py).toFixed(2)} Z`;
}

const points = (list: Point[]) => list.map(([x, y]) => `${x},${y}`).join(' ');

/** Results: an individuals control chart, before and after an improvement. */
function ControlChart() {
  const before = [72, 56, 88, 64, 96, 62, 80, 26, 90, 70, 58, 84];
  const after = [140, 131, 138, 146, 129, 136, 142, 133, 139, 127, 135, 141];
  const bx = (i: number) => 34 + i * 19;
  const ax = (i: number) => 288 + i * 18;
  const beforePts = before.map((y, i): Point => [bx(i), y]);
  const afterPts = after.map((y, i): Point => [ax(i), y]);

  return (
    <Sheet w={540} h={200}>
      <path d="M22 8 V184 H500" />
      <g className="thin">
        {[...beforePts, ...afterPts].map(([x]) => (
          <line key={x} x1={x} y1={184} x2={x} y2={189} />
        ))}
      </g>
      {/* Centre lines and the moment of change as chain lines, control limits dashed. */}
      <g className="chain">
        <line x1={22} y1={74} x2={262} y2={74} />
        <line x1={274} y1={136} x2={496} y2={136} />
        <line x1={268} y1={8} x2={268} y2={184} />
      </g>
      <g className="dashed">
        <line x1={22} y1={34} x2={262} y2={34} />
        <line x1={22} y1={114} x2={262} y2={114} />
        <line x1={274} y1={120} x2={496} y2={120} />
        <line x1={274} y1={152} x2={496} y2={152} />
      </g>
      <polyline points={points(beforePts)} />
      <polyline points={points(afterPts)} />
      <g className="solid">
        {[...beforePts, ...afterPts].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={2.6} />
        ))}
      </g>
      {/* The out-of-control point that started the investigation. */}
      <circle cx={bx(7)} cy={before[7]} r={7} />
      <g className="label" fontSize={11}>
        <text x={502} y={124}>
          UCL
        </text>
        <text x={502} y={140}>
          CL
        </text>
        <text x={502} y={156}>
          LCL
        </text>
      </g>
    </Sheet>
  );
}

/** Experience: a flow process chart (ASME symbols) with a rework loop. */
function ProcessChart() {
  const y = 96;
  const transport = (x: number) =>
    `M ${x - 18} ${y - 7} H ${x + 6} V ${y - 14} L ${x + 18} ${y} L ${x + 6} ${y + 14} V ${y + 7} H ${x - 18} Z`;
  const links: [number, number][] = [
    [50, 86],
    [122, 163],
    [189, 230],
    [258, 299],
    [327, 371],
    [397, 434],
    [470, 510],
  ];

  return (
    <Sheet w={560} h={150}>
      {links.map(([x1, x2]) => (
        <line key={x1} x1={x1} y1={y} x2={x2} y2={y} />
      ))}
      {/* Operation, transport, inspection, operation, delay, combined, transport, storage. */}
      <circle cx={36} cy={y} r={14} />
      <path d={transport(104)} />
      <rect x={163} y={y - 13} width={26} height={26} />
      <circle cx={244} cy={y} r={14} />
      <path d={`M 300 ${y - 13} H 313 A 13 13 0 0 1 313 ${y + 13} H 300 Z`} />
      <rect x={371} y={y - 13} width={26} height={26} />
      <circle cx={384} cy={y} r={9.5} />
      <path d={transport(452)} />
      <path d={`M 510 ${y - 12} H 538 L 524 ${y + 12} Z`} />
      <g className="label" fontSize={12} textAnchor="middle">
        <text x={36} y={y + 4.5}>
          1
        </text>
        <text x={244} y={y + 4.5}>
          2
        </text>
      </g>

      {/* Rework loop: inspection sends parts back to the first operation. */}
      <path d={`M 176 ${y - 13} V 52 Q 176 44 168 44 H 44 Q 36 44 36 52 V ${y - 24}`} className="thin" />
      <path d={arrowHead(36, y - 15, 90)} className="solid" />

      {/* Lead time across the whole flow. */}
      <g className="thin">
        <line x1={36} y1={y + 18} x2={36} y2={140} />
        <line x1={524} y1={y + 16} x2={524} y2={140} />
        <line x1={36} y1={134} x2={524} y2={134} />
      </g>
      <path d={`${arrowHead(36, 134, 180)} ${arrowHead(524, 134, 0)}`} className="solid" />
      <text x={280} y={129} className="label" fontSize={11} textAnchor="middle">
        lead time
      </text>
    </Sheet>
  );
}

/** Skills: a value stream map: supplier to customer, three processes, inventory and a kaizen burst. */
function ValueStream() {
  const factory = (x: number) =>
    `M ${x} 64 V 36 L ${x + 15} 26 V 36 L ${x + 30} 26 V 36 L ${x + 45} 26 V 36 H ${x + 60} V 64 Z`;
  const processes = [120, 260, 400];
  const pushArrow = (x1: number, x2: number, y: number) => {
    const stripes = [];
    for (let x = x1 + 4; x < x2 - 12; x += 6) stripes.push(`M ${x} ${y + 4} L ${x + 4} ${y - 4}`);
    return { band: `M ${x1} ${y - 4} H ${x2 - 10} M ${x1} ${y + 4} H ${x2 - 10}`, stripes: stripes.join(' '), head: arrowHead(x2, y, 0, 11, 7) };
  };
  const burst = Array.from({ length: 16 }, (_, i): Point => {
    const r = i % 2 ? 7 : 15;
    const a = -Math.PI / 2 + (i * Math.PI) / 8;
    return [Number((318 + r * Math.cos(a)).toFixed(1)), Number((82 + r * Math.sin(a)).toFixed(1))];
  });

  return (
    <Sheet w={600} h={220}>
      <path d={factory(14)} />
      <path d={factory(526)} />

      {/* Production control: orders out to the supplier, schedule in from the customer. */}
      <rect x={258} y={10} width={84} height={30} />
      <g className="thin">
        <path d="M 258 25 H 80" />
        <path d="M 520 25 H 416 L 404 35 L 392 15 L 380 25 H 350" />
      </g>
      <path d={`${arrowHead(76, 25, 180)} ${arrowHead(342, 25, 180)}`} className="solid" />

      {processes.map((x) => (
        <g key={x}>
          <rect x={x} y={92} width={80} height={44} />
          <line x1={x} y1={104} x2={x + 80} y2={104} className="thin" />
          <rect x={x} y={142} width={80} height={42} className="thin" />
          <path d={`M ${x + 8} 153 H ${x + 52} M ${x + 8} 163 H ${x + 64} M ${x + 8} 173 H ${x + 44}`} className="thin" />
        </g>
      ))}

      {/* Inventory between processes, pushed downstream. */}
      {[
        [202, 256],
        [342, 396],
      ].map(([x1, x2]) => {
        const arrow = pushArrow(x1, x2, 100);
        const cx = (x1 + x2 - 6) / 2;
        return (
          <g key={x1}>
            <path d={arrow.band} />
            <path d={arrow.stripes} className="thin" />
            <path d={arrow.head} className="solid" />
            <path d={`M ${cx - 12} 134 L ${cx} 112 L ${cx + 12} 134 Z`} />
            <text x={cx} y={130} className="label" fontSize={11} textAnchor="middle">
              I
            </text>
          </g>
        );
      })}

      {/* Material in from the supplier and out to the customer. */}
      <g className="thin">
        <path d="M 44 64 V 114 H 114" />
        <path d="M 480 114 H 556 V 70" />
      </g>
      <path d={`${arrowHead(118, 114, 0)} ${arrowHead(556, 66, -90)}`} className="solid" />

      <polygon points={points(burst)} />

      {/* Timeline: waiting time down, processing time up. */}
      <path d="M 100 208 H 120 V 196 H 200 V 208 H 260 V 196 H 340 V 208 H 400 V 196 H 480 V 208 H 500" />
    </Sheet>
  );
}

/** About: a bracket in third-angle projection, with the projection symbol. */
function Orthographic() {
  return (
    <Sheet w={430} h={230}>
      {/* Top view. */}
      <rect x={50} y={24} width={120} height={60} />
      <line x1={70} y1={24} x2={70} y2={84} />
      <circle cx={120} cy={54} r={8} />
      {/* Front view. */}
      <path d="M 50 112 H 70 V 172 H 170 V 192 H 50 Z" />
      {/* Right side view. */}
      <rect x={210} y={112} width={60} height={80} />
      <line x1={210} y1={172} x2={270} y2={172} />

      {/* Hidden edges of the hole. */}
      <g className="dashed">
        <path d="M 112 172 V 192 M 128 172 V 192 M 232 172 V 192 M 248 172 V 192" />
      </g>
      <g className="chain">
        <path d="M 104 54 H 136 M 120 38 V 70 M 120 164 V 200 M 240 164 V 200" />
      </g>

      {/* Dimensions. */}
      <g className="thin">
        <path d="M 50 196 V 218 M 170 196 V 218 M 50 212 H 170" />
        <path d="M 46 112 H 24 M 46 192 H 24 M 30 112 V 192" />
        <path d="M 124.96 47.72 L 150 16 H 186" />
      </g>
      <path
        d={`${arrowHead(50, 212, 180)} ${arrowHead(170, 212, 0)} ${arrowHead(30, 112, -90)} ${arrowHead(30, 192, 90)} ${arrowHead(124.96, 47.72, 128.3)}`}
        className="solid"
      />
      <g className="label" fontSize={11}>
        <text x={110} y={208} textAnchor="middle">
          120
        </text>
        <text x={26} y={152} textAnchor="middle" transform="rotate(-90 26 152)">
          80
        </text>
        <text x={153} y={12}>
          Ø16
        </text>
      </g>

      {/* Third-angle projection symbol. */}
      <circle cx={330} cy={160} r={16} />
      <circle cx={330} cy={160} r={8} />
      <path d="M 356 152 L 400 144 V 176 L 356 168 Z" />
      <g className="chain">
        <path d="M 306 160 H 412 M 330 138 V 182" />
      </g>
    </Sheet>
  );
}

/** Education: a stress–strain curve, with the 0.2% offset line and modulus triangle. */
function StressStrain() {
  return (
    <Sheet w={400} h={240}>
      <path d="M 44 22 V 214 H 382" />
      <path d={`${arrowHead(44, 16, -90)} ${arrowHead(388, 214, 0)}`} className="solid" />
      <path d="M 44 214 L 84 92 C 96 70 140 54 228 50 C 286 48 314 62 336 96" className="curve" />
      <path d="M 331 91 L 341 101 M 341 91 L 331 101" />
      <path d="M 56 214 L 105 64" className="dashed" />
      <path d="M 236 56 V 214" className="dashed" />
      <path d="M 60 165.2 H 72 V 128.6" className="thin" />
      <circle cx={101} cy={75.5} r={3.5} />
      <circle cx={236} cy={49.8} r={3.5} />
      <g className="label" fontSize={12}>
        <text x={54} y={28}>
          σ
        </text>
        <text x={384} y={234} textAnchor="end">
          ε
        </text>
        <text x={76} y={152}>
          E
        </text>
      </g>
      <g className="label" fontSize={11}>
        <text x={110} y={86}>
          yield
        </text>
        <text x={236} y={38} textAnchor="middle">
          UTS
        </text>
        <text x={346} y={114}>
          fracture
        </text>
      </g>
    </Sheet>
  );
}

/** Contact: a bolted joint in section, the two plates hatched in opposite directions. */
function BoltedJoint() {
  const id = useId();
  const top = `${id}-top`;
  const bottom = `${id}-bottom`;
  const topPlate =
    'M 40 92 H 162 V 120 H 40 C 34 113 46 99 40 92 Z M 198 92 H 320 C 326 99 314 113 320 120 H 198 Z';
  const bottomPlate =
    'M 40 120 H 162 V 148 H 40 C 34 141 46 127 40 120 Z M 198 120 H 320 C 326 127 314 141 320 148 H 198 Z';
  const hatch = (dir: 1 | -1) => {
    let d = '';
    for (let x = -40; x < 360; x += 8) d += dir > 0 ? `M ${x} 152 L ${x + 64} 88 ` : `M ${x} 88 L ${x + 64} 152 `;
    return d;
  };

  return (
    <Sheet w={360} h={210}>
      <defs>
        <clipPath id={top}>
          <path d={topPlate} />
        </clipPath>
        <clipPath id={bottom}>
          <path d={bottomPlate} />
        </clipPath>
      </defs>
      <path d={hatch(1)} clipPath={`url(#${top})`} className="thin" />
      <path d={hatch(-1)} clipPath={`url(#${bottom})`} className="thin" />
      <path d={topPlate} />
      <path d={bottomPlate} />

      {/* Bolt head, shank, thread and nut (standard parts are not sectioned). */}
      <path d="M 150 92 V 74 L 156 68 H 204 L 210 74 V 92 Z" />
      <path d="M 166 68 V 92 M 194 68 V 92" className="thin" />
      <path d="M 164 92 V 148 M 196 92 V 148 M 164 172 V 176 M 196 172 V 176 M 164 176 L 168 180 H 192 L 196 176" />
      <path d="M 164 128 H 196" />
      <path d="M 167 128 V 148 M 193 128 V 148 M 167 172 V 178 M 193 172 V 178" className="thin" />
      <path d="M 146 148 V 166 L 152 172 H 208 L 214 166 V 148 Z" />
      <path d="M 162 148 V 172 M 198 148 V 172" className="thin" />
      <path d="M 180 54 V 194" className="chain" />
    </Sheet>
  );
}

const DRAWINGS: Record<SheetKind, () => ReactNode> = {
  results: ControlChart,
  experience: ProcessChart,
  skills: ValueStream,
  about: Orthographic,
  education: StressStrain,
  contact: BoltedJoint,
};
