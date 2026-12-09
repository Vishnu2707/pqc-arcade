import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export const W = 900;
export const H = 520;

export const PALETTE = {
  alice: '#2f9e7a',
  bob: '#e0703a',
  eve: '#7b55d6',
  mallory: '#c23b54',
  server: '#3b6fd1',
  ink: 'var(--ink)',
  card: 'var(--card)',
  soft: 'var(--ink-soft)',
  line: 'var(--line)',
  good: '#22a35a',
  bad: '#d64545',
  warn: '#d19a17',
  lattice: '#7b55d6',
};

export const ease = [0.22, 1, 0.36, 1] as const;

/** iso projection helper: grid units to screen */
export function iso(x: number, y: number, z = 0, u = 30, cx = W / 2, cy = H / 2) {
  return { x: cx + (x - y) * 0.866 * u, y: cy + (x + y) * 0.5 * u - z * u };
}

export function Pill({
  x,
  y,
  children,
  icon,
  tone,
  size = 15,
}: {
  x: number;
  y: number;
  children: ReactNode;
  icon?: ReactNode;
  tone?: 'good' | 'bad' | 'warn' | 'plain';
  size?: number;
}) {
  const text = String(children);
  const w = Math.max(44, text.length * size * 0.62 + (icon ? 30 : 20));
  const h = size + 16;
  const fill = tone === 'good' ? 'var(--mint)' : tone === 'bad' ? 'var(--rose)' : tone === 'warn' ? 'var(--lemon)' : 'var(--card)';
  return (
    <g transform={`translate(${x - w / 2}, ${y - h / 2})`}>
      <rect x={2} y={3} width={w} height={h} rx={h / 2} fill="var(--shadow)" />
      <rect width={w} height={h} rx={h / 2} fill={fill} stroke="var(--ink)" strokeWidth={2} />
      {icon && <g transform={`translate(10, ${h / 2 - 7})`}>{icon}</g>}
      <text
        x={icon ? w / 2 + 9 : w / 2}
        y={h / 2 + size * 0.35}
        textAnchor="middle"
        fontSize={size}
        fontWeight={700}
        fill="var(--ink)"
        fontFamily="var(--font-mono)"
      >
        {children}
      </text>
    </g>
  );
}

export function Bubble({ x, y, text, tone, maxChars = 24 }: { x: number; y: number; text: string; tone?: 'good' | 'bad' | 'warn'; maxChars?: number }) {
  const t = text.length > maxChars ? text.slice(0, maxChars - 1) + '…' : text;
  const w = Math.max(60, t.length * 8.4 + 22);
  const stroke = tone === 'bad' ? PALETTE.bad : tone === 'good' ? PALETTE.good : 'var(--ink)';
  return (
    <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease }}>
      <g transform={`translate(${x - w / 2}, ${y - 34})`}>
        <rect width={w} height={30} rx={10} fill="var(--card)" stroke={stroke} strokeWidth={2} />
        <path d={`M${w / 2 - 7} 29 L${w / 2} 38 L${w / 2 + 7} 29`} fill="var(--card)" stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
        <rect x={w / 2 - 8} y={26} width={16} height={4} fill="var(--card)" />
        <text x={w / 2} y={20} textAnchor="middle" fontSize={13} fontFamily="var(--font-mono)" fill="var(--ink)" fontWeight={600}>
          {t}
        </text>
      </g>
    </motion.g>
  );
}

/** A little iso person standing on a round plinth. (x,y) is the plinth centre. */
export function Actor({
  x,
  y,
  color,
  name,
  hair = '#2a211b',
  skin = '#f1c7a1',
  headset,
  mask,
}: {
  x: number;
  y: number;
  color: string;
  name?: string;
  hair?: string;
  skin?: string;
  headset?: boolean;
  mask?: boolean;
}) {
  return (
    <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
      <g transform={`translate(${x}, ${y})`}>
        {/* plinth */}
        <ellipse cx={0} cy={8} rx={30} ry={13} fill={color} stroke="var(--ink)" strokeWidth={2} />
        <rect x={-30} y={0} width={60} height={8} fill={color} />
        <ellipse cx={0} cy={0} rx={30} ry={13} fill={color} stroke="var(--ink)" strokeWidth={2} style={{ filter: 'brightness(1.18)' }} />
        <line x1={-30} y1={0} x2={-30} y2={8} stroke="var(--ink)" strokeWidth={2} />
        <line x1={30} y1={0} x2={30} y2={8} stroke="var(--ink)" strokeWidth={2} />
        {/* legs */}
        <rect x={-9} y={-30} width={7} height={28} rx={3} fill="#2c2c3a" stroke="var(--ink)" strokeWidth={1.5} />
        <rect x={2} y={-30} width={7} height={28} rx={3} fill="#2c2c3a" stroke="var(--ink)" strokeWidth={1.5} />
        {/* body */}
        <rect x={-15} y={-62} width={30} height={36} rx={9} fill={color} stroke="var(--ink)" strokeWidth={2} />
        <rect x={-20} y={-58} width={7} height={24} rx={3.5} fill={color} stroke="var(--ink)" strokeWidth={1.5} />
        <rect x={13} y={-58} width={7} height={24} rx={3.5} fill={color} stroke="var(--ink)" strokeWidth={1.5} />
        {/* head */}
        <circle cx={0} cy={-77} r={14} fill={skin} stroke="var(--ink)" strokeWidth={2} />
        <path d="M-14 -79 Q-13 -94 0 -94 Q13 -94 14 -80 Q6 -86 -2 -85 Q-10 -84 -14 -79Z" fill={hair} stroke="var(--ink)" strokeWidth={1.5} />
        <circle cx={-5} cy={-75} r={1.8} fill="var(--ink)" />
        <circle cx={5} cy={-75} r={1.8} fill="var(--ink)" />
        <path d="M-4 -69 Q0 -66 4 -69" stroke="var(--ink)" strokeWidth={1.5} fill="none" strokeLinecap="round" />
        {mask && <rect x={-14} y={-80} width={28} height={8} rx={3} fill="#1d1b16" />}
        {headset && (
          <>
            <path d="M-15 -78 Q-15 -96 0 -96 Q15 -96 15 -78" stroke="var(--ink)" strokeWidth={3} fill="none" />
            <rect x={-19} y={-82} width={6} height={11} rx={2} fill="var(--ink)" />
            <rect x={13} y={-82} width={6} height={11} rx={2} fill="var(--ink)" />
          </>
        )}
      </g>
      {name && <Pill x={x} y={y + 42}>{name}</Pill>}
    </motion.g>
  );
}

/** iso cuboid with its bottom-front corner at screen (x,y) */
export function IsoBox({
  x,
  y,
  w = 60,
  d = 60,
  h = 40,
  top = 'var(--card)',
  left = 'var(--paper-2)',
  right = 'var(--line)',
  children,
}: {
  x: number;
  y: number;
  w?: number;
  d?: number;
  h?: number;
  top?: string;
  left?: string;
  right?: string;
  children?: ReactNode;
}) {
  const c = 0.866;
  const s = 0.5;
  const A = [x, y];
  const B = [x + w * c, y - w * s];
  const C = [x + w * c - d * c, y - w * s - d * s];
  const D = [x - d * c, y - d * s];
  const up = (p: number[]) => [p[0], p[1] - h];
  const pts = (arr: number[][]) => arr.map((p) => p.join(',')).join(' ');
  return (
    <g>
      <polygon points={pts([D, A, up(A), up(D)])} fill={left} stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      <polygon points={pts([A, B, up(B), up(A)])} fill={right} stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      <polygon points={pts([up(A), up(B), up(C), up(D)])} fill={top} stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      {children}
    </g>
  );
}

/** small envelope icon centred at 0,0 */
export function Envelope({ color = 'var(--card)', sealed }: { color?: string; sealed?: 'key' | 'padlock' | 'signed' | 'quantum' | 'broken' | 'none' }) {
  const sealFill =
    sealed === 'quantum' ? PALETTE.good : sealed === 'broken' ? PALETTE.bad : sealed === 'signed' ? PALETTE.warn : sealed === 'none' ? undefined : PALETTE.eve;
  return (
    <g>
      <rect x={-16} y={-11} width={32} height={22} rx={3} fill={color} stroke="var(--ink)" strokeWidth={2} />
      <path d="M-16 -10 L0 3 L16 -10" fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      {sealFill && <circle cx={0} cy={4} r={6} fill={sealFill} stroke="var(--ink)" strokeWidth={1.5} />}
    </g>
  );
}

/** something that travels from a to b forever (SMIL, so it can be paused) */
export function Traveller({
  from,
  to,
  dur = 2.4,
  begin = 0,
  children,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  dur?: number;
  begin?: number;
  children: ReactNode;
}) {
  return (
    <g>
      <g>
        {children}
        <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={`M${from.x},${from.y} L${to.x},${to.y}`} keyPoints="0;1;1" keyTimes="0;0.75;1" calcMode="linear" />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" />
      </g>
    </g>
  );
}

export function Arrow({
  from,
  to,
  dashed,
  color = 'var(--ink)',
  width = 2.5,
}: {
  from: { x: number; y: number };
  to: { x: number; y: number };
  dashed?: boolean;
  color?: string;
  width?: number;
}) {
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  const hx = to.x - Math.cos(ang) * 10;
  const hy = to.y - Math.sin(ang) * 10;
  const p1 = `${hx + Math.cos(ang + Math.PI / 2) * 6},${hy + Math.sin(ang + Math.PI / 2) * 6}`;
  const p2 = `${hx + Math.cos(ang - Math.PI / 2) * 6},${hy + Math.sin(ang - Math.PI / 2) * 6}`;
  return (
    <g>
      <motion.line
        x1={from.x}
        y1={from.y}
        x2={hx}
        y2={hy}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? '7 6' : undefined}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease }}
      />
      <polygon points={`${to.x},${to.y} ${p1} ${p2}`} fill={color} />
    </g>
  );
}

export function Card({
  x,
  y,
  w,
  title,
  lines,
  icon,
}: {
  x: number;
  y: number;
  w: number;
  title?: string;
  lines: { text: string; tone?: 'good' | 'bad' | 'warn' }[];
  icon?: ReactNode;
}) {
  const h = (title ? 34 : 12) + lines.length * 22 + 8;
  return (
    <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease }}>
      <rect x={x + 4} y={y + 4} width={w} height={h} rx={10} fill="var(--shadow)" />
      <rect x={x} y={y} width={w} height={h} rx={10} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
      {icon}
      {title && (
        <text x={x + 14} y={y + 22} fontSize={11} fontWeight={700} letterSpacing={1.5} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
          {title.toUpperCase()}
        </text>
      )}
      {lines.map((l, i) => {
        const ly = y + (title ? 34 : 12) + i * 22;
        const bg = l.tone === 'good' ? 'var(--mint)' : l.tone === 'bad' ? 'var(--rose)' : l.tone === 'warn' ? 'var(--lemon)' : undefined;
        return (
          <g key={i}>
            {bg && <rect x={x + 8} y={ly} width={w - 16} height={20} rx={4} fill={bg} />}
            <text x={x + 14} y={ly + 14.5} fontSize={13} fill="var(--ink)" fontFamily="var(--font-mono)" fontWeight={l.tone ? 700 : 500}>
              {l.text}
            </text>
          </g>
        );
      })}
    </motion.g>
  );
}

export function Label({ x, y, children, size = 13, anchor = 'middle', color = 'var(--ink)', weight = 600 }: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  color?: string;
  weight?: number;
}) {
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={color} fontFamily="var(--font-mono)" fontWeight={weight}>
      {children}
    </text>
  );
}

/** rhombus iso floor tile */
export function IsoTile({ cx, cy, w, fill = 'var(--card)', children }: { cx: number; cy: number; w: number; fill?: string; children?: ReactNode }) {
  const hw = w / 2;
  const hh = w * 0.29;
  return (
    <g>
      <polygon points={`${cx},${cy - hh + 10} ${cx + hw},${cy + 10} ${cx},${cy + hh + 10} ${cx - hw},${cy + 10}`} fill="var(--shadow)" opacity={0.8} />
      <polygon points={`${cx},${cy - hh} ${cx + hw},${cy} ${cx},${cy + hh} ${cx - hw},${cy}`} fill={fill} stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      {children}
    </g>
  );
}
