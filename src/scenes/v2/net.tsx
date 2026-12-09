import { useRef, type ReactNode } from 'react';
import { useInspect, type InspectData } from './engine';

/* Flat line-art devices drawn in a 56x56 box centred on (0,0). */

export type DeviceKind =
  | 'phone'
  | 'laptop'
  | 'wifi'
  | 'tower'
  | 'isp'
  | 'cdn'
  | 'server'
  | 'hsm'
  | 'sensor'
  | 'car'
  | 'satellite'
  | 'sdwan'
  | 'router5g'
  | 'tap'
  | 'quantum'
  | 'qrng'
  | 'cloud'
  | 'person';

export type Tint = 'mint' | 'lilac' | 'peach' | 'sky' | 'lemon' | 'rose' | 'card';

const S = { fill: 'none', stroke: 'var(--ink)', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Glyph({ kind }: { kind: DeviceKind }) {
  switch (kind) {
    case 'phone':
      return (
        <g {...S}>
          <rect x={-11} y={-19} width={22} height={38} rx={4} />
          <path d="M-4 -15 H4 M-2 14 H2" />
        </g>
      );
    case 'laptop':
      return (
        <g {...S}>
          <rect x={-16} y={-14} width={32} height={21} rx={2} />
          <path d="M-21 12 H21 L18 16 H-18 Z" />
        </g>
      );
    case 'wifi':
      return (
        <g {...S}>
          <rect x={-17} y={4} width={34} height={11} rx={3} />
          <path d="M-9 4 L-12 -6 M9 4 L12 -6 M-6 -9 Q0 -15 6 -9 M-10 -14 Q0 -24 10 -14" />
          <circle cx={-9} cy={9.5} r={1.2} fill="var(--ink)" />
        </g>
      );
    case 'tower':
      return (
        <g {...S}>
          <path d="M0 -12 L-9 18 M0 -12 L9 18 M-6 6 H6 M-4 -1 H4" />
          <circle cx={0} cy={-15} r={2.5} />
          <path d="M-9 -22 Q-14 -15 -9 -8 M9 -22 Q14 -15 9 -8" />
        </g>
      );
    case 'isp':
      return (
        <g {...S}>
          <rect x={-19} y={-12} width={38} height={24} rx={3} />
          <path d="M-13 -4 H13 M-13 4 H13" />
          <circle cx={-12} cy={-4} r={1.3} fill="var(--ink)" />
          <circle cx={-12} cy={4} r={1.3} fill="var(--ink)" />
        </g>
      );
    case 'cdn':
      return (
        <g {...S}>
          <circle r={16} />
          <path d="M-16 0 H16 M0 -16 Q-9 0 0 16 M0 -16 Q9 0 0 16" />
        </g>
      );
    case 'server':
      return (
        <g {...S}>
          <rect x={-14} y={-20} width={28} height={12} rx={2} />
          <rect x={-14} y={-6} width={28} height={12} rx={2} />
          <rect x={-14} y={8} width={28} height={12} rx={2} />
          <path d="M-9 -14 H-3 M-9 0 H-3 M-9 14 H-3" />
        </g>
      );
    case 'hsm':
      return (
        <g {...S}>
          <rect x={-16} y={-14} width={32} height={28} rx={3} />
          <rect x={-6} y={-4} width={12} height={10} rx={1.5} />
          <path d="M-4 -4 V-8 A4 4 0 0 1 4 -8 V-4" />
          <path d="M-20 -8 H-16 M-20 0 H-16 M-20 8 H-16 M16 -8 H20 M16 0 H20 M16 8 H20" />
        </g>
      );
    case 'sensor':
      return (
        <g {...S}>
          <rect x={-10} y={-10} width={20} height={20} rx={3} />
          <circle r={4} />
          <path d="M-15 -15 Q-19 0 -15 15 M15 -15 Q19 0 15 15" />
        </g>
      );
    case 'car':
      return (
        <g {...S}>
          <path d="M-20 6 V-1 L-14 -2 L-9 -11 H8 L14 -2 L20 0 V6 Z" />
          <circle cx={-11} cy={8} r={4} fill="var(--card)" />
          <circle cx={11} cy={8} r={4} fill="var(--card)" />
        </g>
      );
    case 'satellite':
      return (
        <g {...S}>
          <rect x={-5} y={-5} width={10} height={10} rx={1} transform="rotate(45)" />
          <rect x={-21} y={-4} width={12} height={8} />
          <rect x={9} y={-4} width={12} height={8} />
          <path d="M-15 -4 V4 M15 -4 V4 M0 7 V12 M-4 15 Q0 11 4 15" />
        </g>
      );
    case 'sdwan':
      return (
        <g {...S}>
          <rect x={-18} y={-8} width={36} height={16} rx={3} />
          <path d="M-12 -8 L-12 -16 M12 -8 L12 -16 M-6 0 H6 M3 -3 L6 0 L3 3" />
        </g>
      );
    case 'router5g':
      return (
        <g {...S}>
          <rect x={-18} y={-4} width={36} height={18} rx={3} />
          <path d="M-12 -4 V-18 M12 -4 V-18" />
          <text x={0} y={9} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--ink)" stroke="none" fontFamily="var(--font-mono)">
            5G
          </text>
        </g>
      );
    case 'tap':
      return (
        <g {...S}>
          <path d="M-18 0 Q0 -16 18 0 Q0 16 -18 0 Z" />
          <circle r={6} fill="var(--ink)" />
        </g>
      );
    case 'quantum':
      return (
        <g {...S}>
          <path d="M-14 -16 H14 M-11 -16 V-6 M11 -16 V-6 M-11 -6 H11 M-7 -6 V4 M7 -6 V4 M-7 4 H7 M-3 4 V14 M3 4 V14" />
          <circle cx={0} cy={17} r={3} />
        </g>
      );
    case 'qrng':
      return (
        <g {...S}>
          <rect x={-15} y={-12} width={30} height={24} rx={3} />
          <path d="M-9 4 L-5 -5 L-1 6 L3 -7 L7 3 L10 -2" />
        </g>
      );
    case 'cloud':
      return (
        <g {...S}>
          <path d="M-14 10 A9 9 0 0 1 -12 -7 A11 11 0 0 1 8 -10 A9 9 0 0 1 15 10 Z" />
        </g>
      );
    case 'person':
      return (
        <g {...S}>
          <circle cy={-9} r={7} />
          <path d="M-13 17 Q-13 2 0 2 Q13 2 13 17" />
        </g>
      );
  }
}

export function Device({
  kind,
  x,
  y,
  label,
  sub,
  tint = 'card',
  dim,
  alert,
  onPointerDown,
  onKeyDown,
  focusable,
  ariaLabel,
}: {
  kind: DeviceKind;
  x: number;
  y: number;
  label?: string;
  sub?: string;
  tint?: Tint;
  dim?: boolean;
  alert?: boolean;
  onPointerDown?: (e: React.PointerEvent) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  focusable?: boolean;
  ariaLabel?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      opacity={dim ? 0.35 : 1}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      style={onPointerDown ? { cursor: 'grab', touchAction: 'none' } : undefined}
      tabIndex={focusable ? 0 : undefined}
      role={focusable ? 'button' : undefined}
      aria-label={ariaLabel ?? label}
    >
      <rect x={-27} y={-25} width={58} height={56} rx={12} fill="var(--shadow)" />
      <rect x={-30} y={-28} width={58} height={56} rx={12} fill={`var(--${tint})`} stroke={alert ? 'var(--rose-ink)' : 'var(--ink)'} strokeWidth={alert ? 3.5 : 2.4} />
      <g transform="translate(-1 0)">
        <Glyph kind={kind} />
      </g>
      {label && (
        <text y={44} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
      {sub && (
        <text y={59} textAnchor="middle" fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
          {sub}
        </text>
      )}
    </g>
  );
}

/* ---------------- wires and packets ---------------- */

export interface Pt {
  x: number;
  y: number;
}

/** quadratic curve between two points, bowed by `bend` */
export function curve(a: Pt, b: Pt, bend = 0.18) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return { a, b, c: { x: mx - dy * bend, y: my + dx * bend } };
}
export type Curve = ReturnType<typeof curve>;

export function along(cv: Curve, t: number): Pt {
  const u = 1 - t;
  return { x: u * u * cv.a.x + 2 * u * t * cv.c.x + t * t * cv.b.x, y: u * u * cv.a.y + 2 * u * t * cv.c.y + t * t * cv.b.y };
}

export const pathOf = (cv: Curve) => `M${cv.a.x} ${cv.a.y} Q${cv.c.x} ${cv.c.y} ${cv.b.x} ${cv.b.y}`;

export function Wire({ cv, tone, dashed, label, active }: { cv: Curve; tone?: 'good' | 'bad' | 'warn'; dashed?: boolean; label?: string; active?: boolean }) {
  const col = tone === 'bad' ? 'var(--rose-ink)' : tone === 'good' ? 'var(--mint-ink)' : tone === 'warn' ? 'var(--lemon-ink)' : 'var(--ink)';
  const mid = along(cv, 0.5);
  return (
    <g>
      <path d={pathOf(cv)} fill="none" stroke={col} strokeWidth={active ? 3.5 : 2.2} strokeDasharray={dashed ? '6 6' : undefined} opacity={active === false ? 0.4 : 1} />
      {label && (
        <text x={mid.x} y={mid.y - 8} textAnchor="middle" fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
    </g>
  );
}

export interface PacketSpec {
  label: string;
  bytes: number;
  tint?: Tint;
  inspect?: InspectData;
  tone?: 'good' | 'bad' | 'warn';
}

/**
 * A labelled packet riding a wire. If bytes exceed the MTU it is drawn as
 * a train of fragments. Click or Enter opens the inspector.
 */
export function Packet({ cv, p, spec, mtu, copy }: { cv: Curve; p: number; spec: PacketSpec; mtu?: number; copy?: boolean }) {
  const inspect = useInspect();
  const ref = useRef<SVGGElement>(null);
  if (p <= 0 || p >= 1) return null;
  const frags = mtu ? Math.max(1, Math.ceil(spec.bytes / mtu)) : 1;
  const open = () => spec.inspect && inspect(spec.inspect);
  const w = Math.max(64, spec.label.length * 7.4 + 18);
  const fill = spec.tone === 'bad' ? 'var(--rose)' : spec.tone === 'good' ? 'var(--mint)' : `var(--${spec.tint ?? 'lemon'})`;
  return (
    <g>
      {Array.from({ length: Math.min(frags, 6) }, (_, i) => {
        const q = Math.min(0.999, Math.max(0.001, p - i * 0.045));
        const pt = along(cv, q);
        const lead = i === 0;
        return (
          <g
            key={i}
            ref={lead ? ref : undefined}
            transform={`translate(${pt.x} ${pt.y})`}
            onClick={lead ? open : undefined}
            onKeyDown={lead ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open()) : undefined}
            tabIndex={lead && spec.inspect ? 0 : undefined}
            role={lead && spec.inspect ? 'button' : undefined}
            aria-label={lead ? `${spec.label}, ${spec.bytes} bytes${frags > 1 ? `, ${frags} fragments` : ''}` : undefined}
            style={lead && spec.inspect ? { cursor: 'pointer' } : undefined}
          >
            {lead ? (
              <>
                <rect x={-w / 2 + 2} y={-11} width={w} height={22} rx={6} fill="var(--shadow)" />
                <rect x={-w / 2} y={-13} width={w} height={22} rx={6} fill={fill} stroke="var(--ink)" strokeWidth={2} strokeDasharray={copy ? '4 3' : undefined} />
                <text y={2} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
                  {spec.label}
                </text>
                <text y={24} textAnchor="middle" fontSize={10} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                  {spec.bytes.toLocaleString()} B{frags > 1 ? ` · ${frags} frags` : ''}
                </text>
              </>
            ) : (
              <rect x={-8} y={-8} width={16} height={16} rx={4} fill={fill} stroke="var(--ink)" strokeWidth={2} />
            )}
          </g>
        );
      })}
    </g>
  );
}

export function Tag({ x, y, children, tone, size = 12 }: { x: number; y: number; children: ReactNode; tone?: 'good' | 'bad' | 'warn'; size?: number }) {
  const text = String(children);
  const w = text.length * size * 0.62 + 16;
  const fill = tone === 'bad' ? 'var(--rose)' : tone === 'good' ? 'var(--mint)' : tone === 'warn' ? 'var(--lemon)' : 'var(--card)';
  return (
    <g transform={`translate(${x - w / 2} ${y - 11})`}>
      <rect x={2} y={2} width={w} height={22} rx={6} fill="var(--shadow)" />
      <rect width={w} height={22} rx={6} fill={fill} stroke="var(--ink)" strokeWidth={1.8} />
      <text x={w / 2} y={15} textAnchor="middle" fontSize={size} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
        {text}
      </text>
    </g>
  );
}

/** bar for byte budgets; widths scale to `max` */
export function Bar({ x, y, w, h = 14, value, max, tint = 'sky', label }: { x: number; y: number; w: number; h?: number; value: number; max: number; tint?: Tint; label?: string }) {
  const fw = Math.max(2, Math.min(1, value / max) * w);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="var(--card)" stroke="var(--line)" strokeWidth={1.5} />
      <rect x={x} y={y} width={fw} height={h} rx={4} fill={`var(--${tint})`} stroke="var(--ink)" strokeWidth={1.5} />
      {label && (
        <text x={x + w + 6} y={y + h - 3} fontSize={11} fill="var(--ink)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
    </g>
  );
}

/** convert a pointer event to viewBox coordinates */
export function svgPoint(e: React.PointerEvent | PointerEvent, svg: SVGSVGElement): Pt {
  const pt = svg.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  const m = svg.getScreenCTM();
  if (!m) return { x: 0, y: 0 };
  const r = pt.matrixTransform(m.inverse());
  return { x: r.x, y: r.y };
}
