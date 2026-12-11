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

const LED = { r: 1.7, stroke: 'none' } as const;
const d = (s: number) => ({ animationDelay: `${s}s` });

/** radio arcs on both sides of a point, lighting up inner to outer */
function Waves({ x = 0, y = 0, r = 6, both = true }: { x?: number; y?: number; r?: number; both?: boolean }) {
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const rr = r + k * 4.5;
        const right = `M${x + rr * 0.7} ${y - rr * 0.7} A${rr} ${rr} 0 0 1 ${x + rr * 0.7} ${y + rr * 0.7}`;
        const left = `M${x - rr * 0.7} ${y - rr * 0.7} A${rr} ${rr} 0 0 0 ${x - rr * 0.7} ${y + rr * 0.7}`;
        return <path key={k} className="dv-wave" style={d(k * 0.3)} d={both ? `${left} ${right}` : right} strokeWidth={2} />;
      })}
    </g>
  );
}

/** arcs above a point, like a wifi symbol */
function UpWaves({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const r = 4 + k * 4.5;
        return <path key={k} className="dv-wave" style={d(k * 0.3)} d={`M${x - r * 0.75} ${y - r * 0.66} A${r} ${r} 0 0 1 ${x + r * 0.75} ${y - r * 0.66}`} strokeWidth={2} />;
      })}
    </g>
  );
}

function Wheel({ cx }: { cx: number }) {
  return (
    <g transform={`translate(${cx} 9)`}>
      <circle r={5} fill="var(--card)" />
      <g className="dv-spin">
        <path d="M-5 0 H5 M0 -5 V5" strokeWidth={1.6} />
      </g>
    </g>
  );
}

function Glyph({ kind }: { kind: DeviceKind }) {
  switch (kind) {
    case 'phone':
      return (
        <g {...S}>
          <rect x={-11} y={-20} width={22} height={40} rx={4.5} />
          <rect x={-8} y={-14} width={16} height={27} rx={1.5} strokeWidth={1.6} />
          <path d="M-3 -17.2 H3" />
          {/* chat bubbles appearing on the screen */}
          <rect className="dv-pop" style={d(0)} x={-6} y={-11} width={9} height={4} rx={2} fill="var(--sky)" strokeWidth={1.2} />
          <rect className="dv-pop" style={d(0.6)} x={-3} y={-5} width={9} height={4} rx={2} fill="var(--mint)" strokeWidth={1.2} />
          <rect className="dv-pop" style={d(1.2)} x={-6} y={1} width={10} height={4} rx={2} fill="var(--sky)" strokeWidth={1.2} />
          <circle cx={0} cy={16.5} r={1.4} fill="var(--ink)" stroke="none" />
        </g>
      );
    case 'laptop':
      return (
        <g {...S}>
          <rect x={-16} y={-16} width={32} height={22} rx={2} />
          <rect x={-13} y={-13} width={26} height={16} rx={1} strokeWidth={1.4} />
          <path className="dv-type" style={d(0)} d="M-10 -9 H4" strokeWidth={1.8} />
          <path className="dv-type" style={d(0.5)} d="M-10 -4.5 H8" strokeWidth={1.8} />
          <path className="dv-type" style={d(1)} d="M-10 0 H0" strokeWidth={1.8} />
          <path d="M-21 9 H21 L18 14 H-18 Z" />
          <path d="M-4 11.5 H4" strokeWidth={1.4} />
        </g>
      );
    case 'wifi':
      return (
        <g {...S}>
          <rect x={-18} y={4} width={36} height={12} rx={3.5} />
          <path d="M-12 4 L-15 -10 M12 4 L15 -10" />
          <circle className="dv-blink" style={d(0)} cx={-10} cy={10} {...LED} fill="var(--mint-ink)" />
          <circle className="dv-blink" style={d(0.4)} cx={-5} cy={10} {...LED} fill="var(--mint-ink)" />
          <circle className="dv-blink" style={d(0.8)} cx={0} cy={10} {...LED} fill="var(--lemon-ink)" />
          <UpWaves x={0} y={0} />
        </g>
      );
    case 'tower':
      return (
        <g {...S}>
          {/* lattice mast with antenna panels at the top */}
          <path d="M-2 -12 L-10 21 M2 -12 L10 21 M-7.5 11 L7.5 11 M-5 1 L5 1 M-7.5 11 L5 1 M7.5 11 L-5 1 M-9.5 19 L7.5 11 M9.5 19 L-7.5 11 M-5 1 L2 -12 M5 1 L-2 -12" strokeWidth={1.8} />
          <rect x={-7} y={-21} width={4} height={9} rx={1} fill="var(--card)" strokeWidth={1.8} />
          <rect x={3} y={-21} width={4} height={9} rx={1} fill="var(--card)" strokeWidth={1.8} />
          <path d="M0 -23 V-12" strokeWidth={1.8} />
          <circle className="dv-blink" cx={0} cy={-24} r={1.8} fill="var(--rose-ink)" stroke="none" />
          <Waves x={0} y={-16} r={11} />
        </g>
      );
    case 'isp':
      return (
        <g {...S}>
          {/* two stacked network switches with blinking port lights */}
          {[-11, 3].map((y, row) => (
            <g key={y}>
              <rect x={-20} y={y} width={40} height={11} rx={2} />
              {[0, 1, 2, 3, 4, 5].map((k) => (
                <g key={k}>
                  <rect x={-16 + k * 5.4} y={y + 3} width={3.6} height={3.6} rx={0.6} strokeWidth={1} />
                  <circle className="dv-blink" style={d((k * 0.37 + row * 0.5) % 1.2)} cx={-14.2 + k * 5.4} cy={y + 9} r={0.9} fill="var(--mint-ink)" stroke="none" />
                </g>
              ))}
            </g>
          ))}
          <path d="M-14 -11 V-17 M0 -11 V-19 M14 -11 V-17" strokeWidth={1.6} />
        </g>
      );
    case 'cdn':
      return (
        <g {...S}>
          <circle r={17} />
          <path d="M-17 0 H17 M-14 -9 H14 M-14 9 H14" strokeWidth={1.5} />
          <g className="dv-meridian">
            <ellipse rx={8} ry={17} strokeWidth={1.6} />
          </g>
          <circle className="dv-blink" style={d(0)} cx={-9} cy={-5} r={2.2} fill="var(--sky-ink)" stroke="none" />
          <circle className="dv-blink" style={d(0.5)} cx={8} cy={4} r={2.2} fill="var(--sky-ink)" stroke="none" />
          <circle className="dv-blink" style={d(0.9)} cx={-2} cy={11} r={2.2} fill="var(--sky-ink)" stroke="none" />
        </g>
      );
    case 'server':
      return (
        <g {...S}>
          {/* rack cabinet with four units */}
          <rect x={-15} y={-22} width={30} height={42} rx={2.5} />
          {[-18, -8, 2, 12].map((y, k) => (
            <g key={y}>
              <rect x={-12} y={y} width={24} height={7.5} rx={1.2} strokeWidth={1.6} />
                <path d={`M-9 ${y + 2.5} H0 M-9 ${y + 5} H0`} strokeWidth={1} />
              <circle className="dv-blink" style={d(k * 0.3)} cx={5} cy={y + 3.75} {...LED} fill="var(--mint-ink)" />
              <circle className="dv-blink" style={d(k * 0.3 + 0.55)} cx={9} cy={y + 3.75} {...LED} fill={k === 2 ? 'var(--lemon-ink)' : 'var(--mint-ink)'} />
            </g>
          ))}
          <path d="M-12 20 V23 M12 20 V23" />
        </g>
      );
    case 'hsm':
      return (
        <g {...S}>
          <rect x={-18} y={-12} width={36} height={26} rx={3} />
          <path d="M-18 -6 H18" strokeWidth={1.4} />
          {/* shield with a keyhole */}
          <path d="M0 -3 L8 0 V5 Q8 11 0 13 Q-8 11 -8 5 V0 Z" fill="var(--card)" />
          <circle cx={0} cy={4} r={1.8} fill="var(--ink)" stroke="none" />
          <path d="M0 5 V9" strokeWidth={1.8} />
          <circle className="dv-blink" cx={-13} cy={-9} {...LED} fill="var(--mint-ink)" />
          <circle className="dv-blink" style={d(0.6)} cx={-8} cy={-9} {...LED} fill="var(--lemon-ink)" />
          <path d="M8 -9 H14" strokeWidth={1.4} />
        </g>
      );
    case 'sensor':
      return (
        <g {...S}>
          {/* smart meter: display, dial and radio */}
          <rect x={-14} y={-14} width={28} height={32} rx={3} />
          <rect x={-10} y={-10} width={20} height={9} rx={1} fill="var(--card)" strokeWidth={1.5} />
          <path className="dv-type" d="M-7 -5.5 H6" strokeWidth={2} />
          <circle cx={0} cy={9} r={5} strokeWidth={1.6} />
          <g transform="translate(0 9)">
            {/* the clear circle centres the box so the needle spins about the dial */}
            <g className="dv-spin-slow">
              <circle r={5} fill="none" stroke="none" />
              <path d="M0 0 L3 -3" strokeWidth={1.6} />
            </g>
          </g>
          <path d="M10 -14 V-20" strokeWidth={1.6} />
          <g transform="translate(10 -20)">
            <Waves r={3} both={false} />
          </g>
        </g>
      );
    case 'car':
      return (
        <g {...S}>
          <path d="M-21 7 V0 L-15 -2 L-9 -11 H7 L14 -2 L21 0 V7 Z" />
          <path d="M-7 -8 H-1 V-2 H-12 Z M2 -8 H6 L10 -2 H2 Z" strokeWidth={1.4} />
          <circle className="dv-blink" cx={19} cy={2} r={1.6} fill="var(--lemon-ink)" stroke="none" />
          <Wheel cx={-11} />
          <Wheel cx={11} />
          <path d="M0 -11 V-17" strokeWidth={1.4} />
          <circle cx={0} cy={-18} r={1.3} fill="var(--ink)" stroke="none" />
        </g>
      );
    case 'satellite':
      return (
        <g {...S} className="dv-bob">
          <rect x={-5} y={-6} width={10} height={12} rx={1.5} />
          <rect x={-22} y={-5} width={14} height={10} />
          <rect x={8} y={-5} width={14} height={10} />
          <path d="M-17.5 -5 V5 M-12.5 -5 V5 M12.5 -5 V5 M17.5 -5 V5 M-22 0 H-8 M8 0 H22 M-8 0 H-5 M5 0 H8" strokeWidth={1.2} />
          <path d="M0 6 V10 M-5 15 Q0 9 5 15" />
          <circle className="dv-blink" cx={0} cy={-2} r={1.4} fill="var(--rose-ink)" stroke="none" />
        </g>
      );
    case 'sdwan':
      return (
        <g {...S}>
          <rect x={-19} y={-7} width={38} height={18} rx={3} />
          <path d="M-13 -7 V-17 M13 -7 V-17" />
          {[0, 1, 2, 3].map((k) => (
            <circle key={k} className="dv-blink" style={d(k * 0.3)} cx={-13 + k * 5} cy={2} {...LED} fill="var(--mint-ink)" />
          ))}
          <path className="dv-flow" d="M5 2 H15" strokeWidth={2} />
          <path d="M12 -1 L15 2 L12 5" strokeWidth={1.8} />
        </g>
      );
    case 'router5g':
      return (
        <g {...S}>
          <rect x={-18} y={-2} width={36} height={18} rx={3} />
          <path d="M-13 -2 V-15 M13 -2 V-15" />
          <text x={-2} y={11} textAnchor="middle" fontSize={10} fontWeight={800} fill="var(--ink)" stroke="none" fontFamily="var(--font-mono)">
            5G
          </text>
          <circle className="dv-blink" cx={11} cy={7} {...LED} fill="var(--mint-ink)" />
          <UpWaves x={0} y={-6} />
        </g>
      );
    case 'tap':
      return (
        <g {...S}>
          <path d="M-19 0 Q0 -17 19 0 Q0 17 -19 0 Z" />
          <g className="dv-look">
            <circle r={7} fill="var(--card)" />
            <circle r={3.6} fill="var(--ink)" stroke="none" />
            <circle cx={1.4} cy={-1.4} r={1} fill="var(--card)" stroke="none" />
          </g>
        </g>
      );
    case 'quantum':
      return (
        <g {...S}>
          {/* dilution refrigerator: stacked cold plates down to the chip */}
          <path d="M-14 -20 H14" strokeWidth={2.6} />
          <path d="M-11 -20 V-11 M11 -20 V-11 M-11 -11 H11 M-8 -11 V-2 M8 -11 V-2 M-8 -2 H8 M-5 -2 V7 M5 -2 V7 M-5 7 H5" />
          <path d="M-2 -20 Q-6 -6 -2 7 M2 -20 Q6 -6 2 7" strokeWidth={1.2} />
          <rect x={-4} y={9} width={8} height={6} rx={1} fill="var(--lilac)" />
          <circle className="dv-glow" cx={0} cy={12} r={6} fill="var(--lilac-ink)" stroke="none" opacity={0.35} />
        </g>
      );
    case 'qrng':
      return (
        <g {...S}>
          <rect x={-16} y={-13} width={32} height={26} rx={3} />
          <path className="dv-flow" d="M-11 2 L-8 -6 L-5 7 L-2 -8 L1 5 L4 -4 L7 6 L10 -3" strokeWidth={1.8} />
          <circle className="dv-blink" cx={-11} cy={-9} {...LED} fill="var(--mint-ink)" />
        </g>
      );
    case 'cloud':
      return (
        <g {...S}>
          <path d="M-15 11 A9 9 0 0 1 -13 -7 A12 12 0 0 1 9 -10 A9 9 0 0 1 16 11 Z" />
          <path d="M-7 1 H7 M-7 6 H7" strokeWidth={1.4} />
          <circle className="dv-blink" style={d(0)} cx={4} cy={1} r={1.2} fill="var(--mint-ink)" stroke="none" />
          <circle className="dv-blink" style={d(0.5)} cx={4} cy={6} r={1.2} fill="var(--mint-ink)" stroke="none" />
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
      <rect x={-29} y={-27} width={64} height={62} rx={13} fill="var(--shadow)" />
      <rect x={-32} y={-31} width={64} height={62} rx={13} fill={`var(--${tint})`} stroke={alert ? 'var(--rose-ink)' : 'var(--ink)'} strokeWidth={alert ? 3.5 : 2.4} />
      <g transform="translate(0 0) scale(1.14)">
        <Glyph kind={kind} />
      </g>
      {label && (
        <text y={48} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {label}
        </text>
      )}
      {sub && (
        <text y={63} textAnchor="middle" fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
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
