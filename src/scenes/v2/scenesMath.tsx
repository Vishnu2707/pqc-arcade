import { useMemo, useState } from 'react';
import { SceneShell, Segmented, Slider, Toggle, VH, VW, beatP, cssVar, useHiDpiCanvas, useTimeline, type Beat } from './engine';
import { Tag, svgPoint, type Pt } from './net';
import type { V2Props } from './scenesNet';

/* ================= 2D lattice explorer ================= */

type V = [number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dist2 = (a: V, b: V) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

/** coordinates of t in basis (b1, b2) */
function coords(t: V, b1: V, b2: V): V {
  const det = b1[0] * b2[1] - b1[1] * b2[0];
  if (Math.abs(det) < 1e-6) return [0, 0];
  return [(t[0] * b2[1] - t[1] * b2[0]) / det, (b1[0] * t[1] - b1[1] * t[0]) / det];
}

export function LatticeExplorerScene({ s, paused, label }: V2Props) {
  const good: [V, V] = [
    [52, 10],
    [-14, 50],
  ];
  // same lattice, long skewed vectors: b1' = 3 b1 + b2, b2' = 5 b1 + 2 b2 (determinant 1)
  const bad: [V, V] = [add(mul(good[0], 3), good[1]), add(mul(good[0], 5), mul(good[1], 2))];
  const [which, setWhich] = useState<'good' | 'bad'>(s.basis ?? 'good');
  const [custom, setCustom] = useState<[V, V] | null>(null);
  // chosen so Babai succeeds with the short basis and misses with the long one
  const [target, setTarget] = useState<V>([110, 95]);
  const [noise, setNoise] = useState<number>(s.noise ?? 0);
  const B = custom ?? (which === 'good' ? good : bad);
  const beats: Beat[] = [{ label: 'A lattice and a short basis' }, { label: 'Same lattice, long skewed basis' }, { label: 'Pick a target point' }, { label: 'Babai rounding in this basis' }, { label: 'Noise hides the lattice point' }];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused, autoplay: false });
  const o: Pt = { x: VW / 2, y: VH / 2 - 10 };
  const toS = (v: V): Pt => ({ x: o.x + v[0], y: o.y - v[1] });
  const fromS = (p: Pt): V => [p.x - o.x, o.y - p.y];
  const showBad = tl.t >= 1 && !custom;
  const basis = custom ?? (showBad ? (which === 'good' && tl.beat === 1 ? bad : B) : B);

  const points = useMemo(() => {
    const out: V[] = [];
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) {
      const v = add(mul(good[0], i), mul(good[1], j));
      if (Math.abs(v[0]) < VW / 2 - 10 && Math.abs(v[1]) < VH / 2 - 30) out.push(v);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a noisy target sits near a lattice point; the "secret" point is the one we started from
  const secret: V = add(mul(good[0], 2), mul(good[1], 1));
  const tgt: V = tl.t >= 4 ? add(secret, [noise * 0.9, -noise * 0.6]) : target;
  const c = coords(tgt, basis[0], basis[1]);
  const babai = add(mul(basis[0], Math.round(c[0])), mul(basis[1], Math.round(c[1])));
  const closest = points.reduce((best, v) => (dist2(v, tgt) < dist2(best, tgt) ? v : best), points[0]);
  const babaiOk = dist2(babai, closest) < 1;

  const drag = (kind: 'b1' | 'b2' | 't') => (e: React.PointerEvent) => {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!;
    e.preventDefault();
    const mv = (ev: PointerEvent) => {
      const v = fromS(svgPoint(ev, svg));
      if (kind === 't') setTarget(v);
      else setCustom((cur) => {
        const base = cur ?? basis;
        return kind === 'b1' ? [v, base[1]] : [base[0], v];
      });
    };
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  };
  const keyMove = (kind: 't') => (e: React.KeyboardEvent) => {
    const d: Record<string, V> = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] };
    if (!d[e.key]) return;
    e.preventDefault();
    e.stopPropagation();
    if (kind === 't') setTarget((t) => add(t, d[e.key]));
  };

  const arrow = (v: V, col: string, id: string) => {
    const a = toS([0, 0]);
    const b = toS(v);
    return (
      <g key={id}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={col} strokeWidth={4} strokeLinecap="round" />
        <circle cx={b.x} cy={b.y} r={9} fill={col} stroke="var(--ink)" strokeWidth={2} style={{ cursor: 'grab', touchAction: 'none' }} onPointerDown={drag(id as 'b1')} aria-label={`basis vector ${id}`} />
      </g>
    );
  };
  // fundamental parallelogram for the current basis
  const par = [toS([0, 0]), toS(basis[0]), toS(add(basis[0], basis[1])), toS(basis[1])].map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="Basis"
            value={which}
            onChange={(v) => {
              setCustom(null);
              setWhich(v);
            }}
            options={[
              { v: 'good', label: 'Short basis' },
              { v: 'bad', label: 'Long basis' },
            ]}
          />
          <Slider label="Noise" value={noise} min={0} max={40} onChange={setNoise} />
          {custom && (
            <Toggle on={false} onClick={() => setCustom(null)}>
              Reset vectors
            </Toggle>
          )}
        </>
      }
    >
      {points.map((v, i) => {
        const p = toS(v);
        return <circle key={i} cx={p.x} cy={p.y} r={3.4} fill="var(--ink)" opacity={0.55} />;
      })}
      <polygon points={par} fill="var(--lilac)" opacity={0.55} stroke="var(--lilac-ink)" strokeWidth={1.5} />
      {arrow(basis[0], 'var(--mint-ink)', 'b1')}
      {arrow(basis[1], 'var(--peach-ink)', 'b2')}
      {tl.t >= 2 && (
        <g>
          {(() => {
            const tp = toS(tgt);
            return (
              <g>
                <circle cx={tp.x} cy={tp.y} r={8} fill="var(--rose)" stroke="var(--ink)" strokeWidth={2} tabIndex={0} role="button" aria-label="target point, use arrow keys to move" onPointerDown={tl.t < 4 ? drag('t') : undefined} onKeyDown={keyMove('t')} style={{ cursor: 'grab', touchAction: 'none' }} />
                {tl.t >= 3 && (
                  <g>
                    <line x1={tp.x} y1={tp.y} x2={toS(babai).x} y2={toS(babai).y} stroke={babaiOk ? 'var(--mint-ink)' : 'var(--rose-ink)'} strokeWidth={2.5} strokeDasharray="5 4" />
                    <circle cx={toS(babai).x} cy={toS(babai).y} r={9} fill="none" stroke={babaiOk ? 'var(--mint-ink)' : 'var(--rose-ink)'} strokeWidth={3} />
                    {!babaiOk && <circle cx={toS(closest).x} cy={toS(closest).y} r={9} fill="none" stroke="var(--mint-ink)" strokeWidth={3} strokeDasharray="3 3" />}
                  </g>
                )}
              </g>
            );
          })()}
        </g>
      )}
      {tl.t >= 4 && <circle cx={toS(secret).x} cy={toS(secret).y} r={13} fill="none" stroke="var(--lilac-ink)" strokeWidth={2} strokeDasharray="2 3" />}
      <g>
        <Tag x={150} y={30}>{`|b1| = ${Math.round(Math.hypot(...basis[0]))}  |b2| = ${Math.round(Math.hypot(...basis[1]))}`}</Tag>
        {tl.t >= 3 && <Tag x={VW - 190} y={30} tone={babaiOk ? 'good' : 'bad'}>{babaiOk ? 'Babai found the closest point' : 'Babai missed: closest is dashed'}</Tag>}
        {tl.t >= 4 && <Tag x={VW / 2} y={VH - 25} tone="warn">{noise < 20 ? 'small noise: still recoverable in 2D' : 'large noise: wrong point, and in 700 dimensions no shortcut'}</Tag>}
      </g>
    </SceneShell>
  );
}

/* ================= LWE noise cloud (canvas) ================= */

function gauss(rand: () => number) {
  // Box-Muller
  const u = Math.max(1e-9, rand());
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function rng(seed: number) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}

export function LweCloudScene({ s, paused, label }: V2Props) {
  const q = 3329; // the ML-KEM modulus
  const [sigma, setSigma] = useState<number>(s.sigma ?? 120);
  const [count, setCount] = useState<number>(400);
  const beats: Beat[] = [{ label: 'b = A·s exactly: points on the grid' }, { label: 'Add small noise e' }, { label: 'Encrypt bits at 0 and q/2' }, { label: 'Decrypt: round to nearest' }, { label: 'Too much noise: wrong bits' }];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const spread = Math.min(1, beatP(tl, 1));
  const showBits = tl.t >= 2;
  const showRegions = tl.t >= 3;
  const sig = tl.t >= 4 ? Math.max(sigma, 700) : sigma;

  const samples = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 1200 }, () => ({ bit: r() < 0.5 ? 0 : 1, n: gauss(r), a: r() }));
  }, []);
  const errs = samples.slice(0, count).filter((p) => {
    const v = (((p.bit * q) / 2 + p.n * sig) % q + q) % q;
    const decoded = v > q / 4 && v < (3 * q) / 4 ? 1 : 0;
    return decoded !== p.bit;
  }).length;

  const ref = useHiDpiCanvas(
    (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.36;
      const ink = cssVar('--ink');
      // decoding regions on the ring: near 0 means bit 0, near q/2 means bit 1
      if (showRegions) {
        ctx.lineWidth = R * 0.42;
        ctx.strokeStyle = cssVar('--mint');
        ctx.beginPath();
        ctx.arc(cx, cy, R, -Math.PI / 2 - Math.PI / 2, -Math.PI / 2 + Math.PI / 2);
        ctx.stroke();
        ctx.strokeStyle = cssVar('--sky');
        ctx.beginPath();
        ctx.arc(cx, cy, R, Math.PI / 2 - Math.PI / 2, Math.PI / 2 + Math.PI / 2);
        ctx.stroke();
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();
      // tick marks at 0 and q/2
      ctx.fillStyle = ink;
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('0', cx, cy - R - 26);
      ctx.fillText('q/2', cx, cy + R + 36);
      ctx.fillText(`q = ${q}`, cx, cy + 4);
      const bad = cssVar('--rose-ink');
      for (const p of samples.slice(0, count)) {
        const base = showBits ? (p.bit * q) / 2 : Math.floor(p.a * 8) * (q / 8);
        const v = base + p.n * sig * spread;
        const ang = (v / q) * Math.PI * 2 - Math.PI / 2;
        const rr = R + (p.a - 0.5) * R * 0.3;
        const x = cx + Math.cos(ang) * rr;
        const y = cy + Math.sin(ang) * rr;
        const m = (((v % q) + q) % q);
        const wrong = showRegions && (m > q / 4 && m < (3 * q) / 4 ? 1 : 0) !== p.bit;
        ctx.fillStyle = wrong ? bad : showBits ? (p.bit ? cssVar('--sky-ink') : cssVar('--mint-ink')) : ink;
        ctx.globalAlpha = wrong ? 1 : 0.7;
        ctx.beginPath();
        ctx.arc(x, y, wrong ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    [spread, showBits, showRegions, sig, count, samples],
  );

  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Slider label="σ" value={sigma} min={0} max={900} step={10} onChange={setSigma} />
          <Slider label="samples" value={count} min={50} max={1200} step={50} onChange={setCount} />
        </>
      }
      overlay={
        <>
          <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
          <div className="pointer-events-none absolute top-2 left-2 space-y-1 text-[11px]">
            <div className="arcade-sm px-2 py-1 font-mono">b = A·s + e (mod q)</div>
            {showRegions && (
              <div className={`arcade-sm px-2 py-1 font-bold ${errs ? 'bg-rose' : 'bg-mint'}`}>
                {errs} / {count} bits wrong
              </div>
            )}
          </div>
          <div className="pointer-events-none absolute right-2 bottom-2 max-w-[42%] text-right text-[10.5px] text-ink-soft">Each dot is one ciphertext. Its angle is the decrypted value before rounding. Errors start once noise reaches q/4.</div>
        </>
      }
    >
      <g />
    </SceneShell>
  );
}

/* ================= Shor vs Grover ================= */

function modpow(a: number, e: number, n: number) {
  let r = 1;
  let b = a % n;
  while (e > 0) {
    if (e & 1) r = (r * b) % n;
    b = (b * b) % n;
    e >>= 1;
  }
  return r;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export function ShorGroverScene({ s, paused, label }: V2Props) {
  const choices: Record<string, [number, number]> = { '15': [15, 7], '21': [21, 2], '35': [35, 2] };
  const [nk, setNk] = useState<string>(s.N ?? '15');
  const [bits, setBits] = useState<number>(s.bits ?? 128);
  const [gBits, setGBits] = useState<number>(6);
  const [N, a] = choices[nk];
  const beats: Beat[] = [{ label: 'f(x) = aˣ mod N repeats' }, { label: 'Fourier transform shows the period' }, { label: 'gcd turns the period into factors' }, { label: 'Grover boosts one answer slowly' }, { label: 'What it means for key sizes' }];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const xs = Array.from({ length: 32 }, (_, x) => modpow(a, x, N));
  let r = 1;
  while (modpow(a, r, N) !== 1) r++;
  const half = modpow(a, r / 2, N);
  const f1 = r % 2 === 0 ? gcd(half - 1, N) : 1;
  const f2 = r % 2 === 0 ? gcd(half + 1, N) : 1;
  const M = 2 ** gBits;
  const iters = Math.floor((Math.PI / 4) * Math.sqrt(M));
  const k = Math.round(Math.min(1, beatP(tl, 3)) * iters);
  const theta = Math.asin(1 / Math.sqrt(M));
  const amp = Math.sin((2 * k + 1) * theta);
  const rest = Math.sqrt(Math.max(0, (1 - amp * amp) / (M - 1)));
  const wave = tl.t < 1 ? Math.min(1, beatP(tl, 0)) : 1;
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="N"
            value={nk}
            onChange={setNk}
            options={Object.keys(choices).map((v) => ({ v, label: `N=${v}` }))}
          />
          <Slider label="Grover n" value={gBits} min={3} max={8} onChange={setGBits} fmt={(v) => `${v} bit`} />
          <Slider label="Key" value={bits} min={64} max={256} step={64} onChange={setBits} fmt={(v) => `${v} bit`} />
        </>
      }
    >
      {/* left: Shor */}
      <g transform="translate(30 40)">
        <text fontSize={13} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">{`Shor: f(x) = ${a}^x mod ${N}`}</text>
        {xs.map((v, x) => {
          const shown = x / 32 <= wave;
          const h = (v / N) * 120;
          const isOne = v === 1;
          return shown ? <rect key={x} x={x * 12} y={150 - h} width={9} height={h} rx={2} fill={isOne ? 'var(--mint)' : 'var(--sky)'} stroke="var(--ink)" strokeWidth={1.2} /> : null;
        })}
        {tl.t >= 1 && (
          <g transform="translate(0 185)">
            <text fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
              QFT output: peaks at multiples of 32/r
            </text>
            {Array.from({ length: 32 }, (_, y) => {
              const peak = Math.abs((y * r) / 32 - Math.round((y * r) / 32)) < 0.08;
              const h = peak ? 70 : 6;
              return <rect key={y} x={y * 12} y={90 - h} width={9} height={h} rx={2} fill={peak ? 'var(--lilac)' : 'var(--card)'} stroke="var(--ink)" strokeWidth={1.2} />;
            })}
          </g>
        )}
        {tl.t >= 2 && (
          <g transform="translate(0 310)">
            <Tag x={140} y={0} tone="good">{`period r = ${r}`}</Tag>
            <Tag x={140} y={32} tone={f1 > 1 && f1 < N ? 'good' : 'warn'}>{r % 2 === 0 ? `gcd(${a}^${r / 2}±1, ${N}) = ${f1}, ${f2}` : 'odd period: pick another a'}</Tag>
          </g>
        )}
      </g>
      {/* right: Grover */}
      <g transform="translate(480 40)">
        <text fontSize={13} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">{`Grover: ${M} items, iteration ${k}/${iters}`}</text>
        {tl.t >= 3 &&
          Array.from({ length: Math.min(M, 64) }, (_, i) => {
            const target = i === 5;
            const v = target ? amp : rest;
            const h = Math.max(1, v * 140);
            const w = 380 / Math.min(M, 64);
            return <rect key={i} x={i * w} y={160 - h} width={Math.max(1, w - 1)} height={h} fill={target ? 'var(--rose)' : 'var(--lemon)'} stroke="var(--ink)" strokeWidth={0.8} />;
          })}
        {tl.t >= 3 && (
          <text y={185} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
            {`P(target) = ${(amp * amp * 100).toFixed(1)}%  after ~(π/4)·√${M} steps`}
          </text>
        )}
      </g>
      {tl.t >= 4 && (
        <g transform="translate(480 260)">
          <text fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">{`${bits}-bit key`}</text>
          {[
            ['classical brute force', `2^${bits}`, 'warn'],
            ['Grover (ideal, serial)', `2^${bits / 2}`, bits / 2 >= 128 ? 'good' : bits / 2 >= 64 ? 'warn' : 'bad'],
            ['RSA / ECC with Shor', 'polynomial: broken', 'bad'],
          ].map(([n, v, tone], i) => (
            <g key={n} transform={`translate(0 ${24 + i * 34})`}>
              <text y={4} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
                {n}
              </text>
              <Tag x={300} y={0} tone={tone as 'good'}>{v}</Tag>
            </g>
          ))}
          <text y={150} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
            Grover cannot be split across many machines well,
          </text>
          <text y={166} fontSize={11} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
            so AES-128 is still widely judged acceptable.
          </text>
        </g>
      )}
    </SceneShell>
  );
}
