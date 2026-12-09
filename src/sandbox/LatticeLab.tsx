import { useMemo, useState } from 'react';
import { RotateCcw, StepForward, Target } from 'lucide-react';
import { useI18n } from '../i18n';
import { rng } from '../scenes/v2/rand';
import { svgPoint } from '../scenes/v2/net';

type V = [number, number];
const W = 600;
const H = 440;
const S = 17; // px per unit
const O = { x: W / 2, y: H / 2 };
const px = (v: V) => ({ x: O.x + v[0] * S, y: O.y - v[1] * S });
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const len = (a: V) => Math.hypot(a[0], a[1]);
const sub = (a: V, b: V, k = 1): V => [a[0] - k * b[0], a[1] - k * b[1]];

// a long, skewed basis for the lattice spanned by (2,1) and (-1,3)
const BAD: [V, V] = [
  [5, 6],
  [8, 11],
];

/** one Lagrange-Gauss step: keep b1 the shorter vector, then pull b2 towards orthogonal */
function gaussStep([b1, b2]: [V, V]): { basis: [V, V]; mu: number; swapped: boolean } {
  let a = b1;
  let b = b2;
  let swapped = false;
  if (len(b) < len(a)) {
    [a, b] = [b, a];
    swapped = true;
  }
  const mu = Math.round(dot(a, b) / dot(a, a));
  return { basis: [a, sub(b, a, mu)], mu, swapped };
}
function reduce(basis: [V, V]): [V, V] {
  let b = basis;
  for (let i = 0; i < 50; i++) {
    const r = gaussStep(b);
    if (r.mu === 0 && !r.swapped) return r.basis;
    b = r.basis;
  }
  return b;
}
const det = ([a, b]: [V, V]) => a[0] * b[1] - a[1] * b[0];

/** Babai rounding: write t in basis coordinates and round each one */
function babai([a, b]: [V, V], t: { x: number; y: number }): V {
  const d = det([a, b]);
  const c1 = Math.round((t.x * b[1] - t.y * b[0]) / d);
  const c2 = Math.round((a[0] * t.y - a[1] * t.x) / d);
  return [c1 * a[0] + c2 * b[0], c1 * a[1] + c2 * b[1]];
}

export default function LatticeLab() {
  const { t } = useI18n();
  const [basis, setBasis] = useState<[V, V]>(BAD);
  const [log, setLog] = useState<string[]>([]);
  const [round, setRound] = useState(1);
  const [pick, setPick] = useState<V | null>(null);
  const [score, setScore] = useState({ win: 0, tries: 0 });
  const [showBabai, setShowBabai] = useState(false);

  const d = det(basis);
  const reduced = useMemo(() => (d === 0 ? basis : reduce(basis)), [basis, d]);
  const points = useMemo(() => {
    if (d === 0) return [] as V[];
    const [a, b] = reduced;
    const out: V[] = [];
    for (let i = -30; i <= 30; i++)
      for (let j = -30; j <= 30; j++) {
        const p: V = [i * a[0] + j * b[0], i * a[1] + j * b[1]];
        if (Math.abs(p[0]) <= 17 && Math.abs(p[1]) <= 12.5) out.push(p);
      }
    return out;
  }, [reduced, d]);

  const target = useMemo(() => {
    const r = rng(round * 7919);
    return { x: (r() - 0.5) * 22, y: (r() - 0.5) * 17 };
  }, [round]);
  const dist = (p: V) => Math.hypot(p[0] - target.x, p[1] - target.y);
  const closest = points.length ? points.reduce((a, b) => (dist(b) < dist(a) ? b : a)) : null;
  const babaiPt = d !== 0 ? babai(basis, target) : null;
  const near = points.filter((p) => dist(p) < 3.2);

  const drag = (k: 0 | 1) => (e: React.PointerEvent<SVGCircleElement>) => {
    const svg = e.currentTarget.ownerSVGElement!;
    e.preventDefault();
    const move = (ev: PointerEvent) => {
      const p = svgPoint(ev, svg);
      const v: V = [Math.round((p.x - O.x) / S), Math.round((O.y - p.y) / S)];
      setBasis((b) => (k === 0 ? [v, b[1]] : [b[0], v]));
      setPick(null);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const nudge = (k: 0 | 1) => (e: React.KeyboardEvent) => {
    const m: Record<string, V> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const v = m[e.key];
    if (!v) return;
    e.preventDefault();
    setBasis((b) => {
      const n: V = [b[k][0] + v[0], b[k][1] + v[1]];
      return k === 0 ? [n, b[1]] : [b[0], n];
    });
  };
  const step = () => {
    const r = gaussStep(basis);
    setBasis(r.basis);
    setLog((l) => [...l, `${r.swapped ? 'swap, ' : ''}μ = ${r.mu} → b1 = (${r.basis[0].join(', ')}), b2 = (${r.basis[1].join(', ')})`].slice(-6));
  };
  const choose = (p: V) => {
    setPick(p);
    const win = closest && p[0] === closest[0] && p[1] === closest[1];
    setScore((s) => ({ win: s.win + (win ? 1 : 0), tries: s.tries + 1 }));
  };

  const cos = d === 0 ? 1 : Math.abs(dot(basis[0], basis[1])) / (len(basis[0]) * len(basis[1]));
  const hadamard = d === 0 ? 0 : Math.sqrt(Math.abs(d) / (len(basis[0]) * len(basis[1])));
  const vec = (v: V, tone: string, k: 0 | 1) => {
    const p = px(v);
    return (
      <g>
        <line x1={O.x} y1={O.y} x2={p.x} y2={p.y} stroke={tone} strokeWidth={4} strokeLinecap="round" />
        <circle
          cx={p.x}
          cy={p.y}
          r={10}
          fill={tone}
          stroke="var(--ink)"
          strokeWidth={2}
          tabIndex={0}
          role="slider"
          aria-label={`b${k + 1} = (${v[0]}, ${v[1]})`}
          aria-valuetext={`(${v[0]}, ${v[1]})`}
          className="cursor-grab"
          onPointerDown={drag(k)}
          onKeyDown={nudge(k)}
        />
        <text x={p.x + 12} y={p.y - 10} fontSize={13} fontWeight={700} fill="var(--ink)">
          b{k + 1}
        </text>
      </g>
    );
  };
  const P = closest && px(closest);
  const T = px([target.x, target.y]);
  const B = babaiPt && px(babaiPt);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <div>
        <svg viewBox={`0 0 ${W} ${H}`} className="paper-grid w-full touch-none rounded-xl border-2 border-ink" role="group" aria-label={t('sb.lat.canvas')}>
          {d !== 0 && (
            <polygon
              points={[[0, 0], basis[0], [basis[0][0] + basis[1][0], basis[0][1] + basis[1][1]], basis[1]].map((v) => `${px(v as V).x},${px(v as V).y}`).join(' ')}
              fill="var(--lemon)"
              fillOpacity={0.45}
              stroke="var(--ink)"
              strokeDasharray="4 4"
            />
          )}
          {points.map((p) => {
            const q = px(p);
            const isNear = near.includes(p);
            const picked = pick && pick[0] === p[0] && pick[1] === p[1];
            const shown = pick && P && closest![0] === p[0] && closest![1] === p[1];
            return (
              <circle
                key={`${p[0]},${p[1]}`}
                cx={q.x}
                cy={q.y}
                r={isNear ? 6.5 : 4}
                fill={shown ? 'var(--mint-ink)' : picked ? 'var(--rose-ink)' : 'var(--lilac-ink)'}
                stroke="var(--ink)"
                strokeWidth={isNear ? 1.5 : 0.8}
                tabIndex={isNear ? 0 : -1}
                role={isNear ? 'button' : undefined}
                aria-label={isNear ? `(${p[0]}, ${p[1]})` : undefined}
                className={isNear ? 'cursor-pointer hover:fill-[var(--mint-ink)] focus:fill-[var(--mint-ink)]' : ''}
                onClick={isNear ? () => choose(p) : undefined}
                onKeyDown={isNear ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), choose(p)) : undefined}
              />
            );
          })}
          {showBabai && B && <circle cx={B.x} cy={B.y} r={12} fill="none" stroke="var(--peach-ink)" strokeWidth={3} strokeDasharray="3 3" />}
          {pick && P && <line x1={T.x} y1={T.y} x2={P.x} y2={P.y} stroke="var(--mint-ink)" strokeWidth={2} />}
          <rect x={T.x - 8} y={T.y - 8} width={16} height={16} transform={`rotate(45 ${T.x} ${T.y})`} fill="var(--lemon)" stroke="var(--ink)" strokeWidth={2} />
          {vec(basis[0], 'var(--mint-ink)', 0)}
          {vec(basis[1], 'var(--sky-ink)', 1)}
          <circle cx={O.x} cy={O.y} r={4} fill="var(--ink)" />
        </svg>
        <p className="mt-2 text-[12px] text-ink-soft">{t('sb.lat.howto')}</p>
      </div>
      <div className="space-y-3 text-[13px]">
        <div className="arcade-sm space-y-1 p-3 font-mono text-[12px]">
          <div>b1 = ({basis[0].join(', ')}) · |b1| = {len(basis[0]).toFixed(2)}</div>
          <div>b2 = ({basis[1].join(', ')}) · |b2| = {len(basis[1]).toFixed(2)}</div>
          <div>det = {d}</div>
          <div>
            {t('sb.lat.orth')} = {hadamard.toFixed(3)}
          </div>
          <div>cos θ = {cos.toFixed(3)}</div>
          {d === 0 && <div className="font-bold text-rose-ink">{t('sb.lat.parallel')}</div>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary text-xs" onClick={step} disabled={d === 0}>
            <StepForward size={14} /> {t('sb.lat.gauss')}
          </button>
          <button
            className="btn text-xs"
            onClick={() => {
              setBasis(BAD);
              setLog([]);
              setPick(null);
            }}
          >
            <RotateCcw size={14} /> {t('sb.lat.reset')}
          </button>
        </div>
        {log.length > 0 && (
          <ol className="arcade-sm space-y-0.5 bg-paper-2 p-2 font-mono text-[11px]" aria-live="polite">
            {log.map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ol>
        )}
        <div className="arcade-sm space-y-2 p-3">
          <div className="flex items-center gap-2 font-bold">
            <Target size={14} /> {t('sb.lat.cvp')}
          </div>
          <div className="text-[12px]">{t('sb.lat.score', { n: score.win, of: score.tries })}</div>
          {pick && closest && <div className="text-[12px] font-bold">{pick[0] === closest[0] && pick[1] === closest[1] ? t('lab.correct') : t('lab.cvpMiss', { d: (dist(pick) - dist(closest)).toFixed(2) })}</div>}
          <label className="flex items-center gap-2 text-[12px]">
            <input type="checkbox" checked={showBabai} onChange={(e) => setShowBabai(e.target.checked)} /> {t('sb.lat.showBabai')}
          </label>
          {showBabai && babaiPt && closest && <div className="text-[12px]">{babaiPt[0] === closest[0] && babaiPt[1] === closest[1] ? t('sb.lat.babaiOk') : t('sb.lat.babaiMiss')}</div>}
          <button
            className="btn text-xs"
            onClick={() => {
              setRound((r) => r + 1);
              setPick(null);
            }}
          >
            {t('sb.lat.newTarget')}
          </button>
        </div>
      </div>
    </div>
  );
}
