import { useMemo, useState } from 'react';
import { SceneShell, Segmented, Slider, Toggle, VW, beatP, cssVar, useHiDpiCanvas, useInspect, useTimeline, type Beat } from './engine';
import { Device, Tag, Wire, curve, type DeviceKind, type Tint } from './net';
import { gauss, rng } from './rand';
import type { V2Props } from './scenesNet';

/* ================= Timing side channel ================= */

type Code = 'branch' | 'div' | 'ct';
const CODE: Record<Code, { leak: number; lines: string[]; note: string }> = {
  branch: {
    leak: 40,
    lines: ['if (secret_bit)', '  slow_path();', 'else', '  fast_path();'],
    note: 'A branch on a secret bit: the two paths take different time.',
  },
  div: {
    leak: 6,
    lines: ['t = (secret << 1) + 1664;', 't = t / 3329;   // DIV', 'msg |= t & 1;'],
    note: 'Division by a public constant, but the numerator is secret. On some CPUs DIV time depends on its inputs.',
  },
  ct: {
    leak: 0,
    lines: ['t = (secret << 1) + 1665;', 't = (t * 80635) >> 28; // no DIV', 'msg |= t & 1;'],
    note: 'Multiply and shift give the same bit for every input, in fixed time.',
  },
};
const BITS = 32;

export function TimingScene({ s, paused, label }: V2Props) {
  const [code, setCode] = useState<Code>(s.code ?? 'branch');
  const [noise, setNoise] = useState<number>(s.noise ?? 12);
  const [runs, setRuns] = useState<number>(s.runs ?? 10);
  const beats: Beat[] = [
    { label: 'The attacker sends many ciphertexts' },
    { label: 'Each decapsulation is timed' },
    { label: 'Timings split by secret bit' },
    { label: 'Average several runs per bit' },
    { label: 'Guess every secret bit' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const leak = CODE[code].leak;

  const secret = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: BITS }, () => (r() < 0.5 ? 0 : 1));
  }, []);
  // every bit gets 200 timed runs; the slider decides how many the attacker averages
  const raw = useMemo(() => {
    const r = rng(99);
    return secret.map(() => Array.from({ length: 200 }, () => gauss(r)));
  }, [secret]);
  const guesses = secret.map((b, i) => {
    let sum = 0;
    for (let k = 0; k < runs; k++) sum += b * leak + raw[i][k] * noise;
    return sum / runs > leak / 2 ? 1 : 0;
  });
  const right = guesses.filter((g, i) => g === secret[i]).length;

  const split = beatP(tl, 2);
  const ref = useHiDpiCanvas(
    (ctx, w, h) => {
      const left = 24;
      const right = w * 0.62;
      const base = h * 0.62;
      const span = right - left;
      const lo = -4 * Math.max(noise, 4);
      const hi = 60 + 4 * Math.max(noise, 4);
      const X = (v: number) => left + ((v - lo) / (hi - lo)) * span;
      ctx.strokeStyle = cssVar('--ink');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, base);
      ctx.lineTo(right, base);
      ctx.stroke();
      ctx.fillStyle = cssVar('--ink-soft');
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('extra cycles →', right - 100, base + 16);
      const shown = Math.floor(beatP(tl, 1) * 2000);
      if (!shown) return;
      const nb = 48;
      const hist = [new Array(nb).fill(0), new Array(nb).fill(0)];
      let n = 0;
      for (let i = 0; i < BITS && n < shown; i++)
        for (let k = 0; k < 200 && n < shown; k++, n++) {
          const b = secret[i];
          const v = b * leak + raw[i][k] * noise;
          const bin = Math.floor(((v - lo) / (hi - lo)) * nb);
          if (bin >= 0 && bin < nb) hist[split > 0 ? b : 0][bin]++;
        }
      const max = Math.max(1, ...hist[0], ...hist[1]);
      const bw = span / nb;
      const colors = [cssVar('--mint'), cssVar('--rose')];
      for (const b of [0, 1]) {
        ctx.globalAlpha = split > 0 ? 0.75 : 0.9;
        ctx.fillStyle = split > 0 ? colors[b] : cssVar('--sky');
        hist[b].forEach((c, i) => {
          const bh = (c / max) * base * 0.8;
          ctx.fillRect(left + i * bw + 1, base - bh, bw - 2, bh);
        });
      }
      ctx.globalAlpha = 1;
      if (split > 0) {
        ctx.fillStyle = cssVar('--ink');
        ctx.fillText('bit = 0', X(0) - 20, 18);
        ctx.fillText('bit = 1', X(leak) - 20, 34);
      }
    },
    [shownKey(tl.t), split, noise, leak, raw, secret],
  );

  const guessP = beatP(tl, 4);
  const inspect = useInspect();
  const openBit = (i: number) => {
    const show = guessP * BITS > i;
    const ok = guesses[i] === secret[i];
    inspect({
      title: `Secret bit ${i}`,
      tone: show ? (ok ? 'bad' : 'good') : undefined,
      fields: [
        { k: 'real value', v: String(secret[i]) },
        { k: 'runs averaged', v: String(runs) },
        { k: 'attacker guess', v: show ? String(guesses[i]) : 'not yet' },
      ],
      note: show ? (ok ? 'The attacker got this bit.' : 'The noise fooled the attacker on this bit.') : undefined,
    });
  };
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Segmented
            label="Code"
            value={code}
            onChange={setCode}
            options={[
              { v: 'branch', label: 'Branch' },
              { v: 'div', label: 'Division' },
              { v: 'ct', label: 'Constant time' },
            ]}
          />
          <Slider label="noise" value={noise} min={1} max={40} onChange={setNoise} />
          <Slider label="runs per bit" value={runs} min={1} max={200} onChange={setRuns} />
        </>
      }
      overlay={
        <>
          <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
          <div className="absolute top-2 right-2 w-[34%] text-[11px]">
            <pre className="arcade-sm overflow-hidden bg-card px-2 py-1.5 font-mono text-[11px] leading-snug">{CODE[code].lines.join('\n')}</pre>
            <p className="mt-1.5 text-ink-soft">{CODE[code].note}</p>
          </div>
        </>
      }
    >
      <g transform={`translate(40 ${420})`}>
        <text x={0} y={-14} fontSize={12} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
          {guessP > 0 ? `Attacker's guess: ${right} / ${BITS} bits right` : 'Secret key bits'}
        </text>
        {secret.map((b, i) => {
          const g = guesses[i];
          const show = guessP * BITS > i;
          const ok = g === b;
          return (
            <g
              key={i}
              transform={`translate(${i * 25} 0)`}
              tabIndex={0}
              role="button"
              aria-label={`Bit ${i}`}
              onClick={() => openBit(i)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openBit(i))}
              style={{ cursor: 'pointer' }}
            >
              <rect width={21} height={26} rx={4} fill={show ? (ok ? 'var(--rose)' : 'var(--mint)') : 'var(--card)'} stroke="var(--ink)" strokeWidth={1.5} />
              <text x={10.5} y={18} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)" fontFamily="var(--font-mono)">
                {show ? g : '?'}
              </text>
            </g>
          );
        })}
        {guessP >= 1 && (
          <Tag x={VW / 2 - 40} y={50} tone={right > BITS * 0.8 ? 'bad' : 'good'}>
            {right > BITS * 0.8 ? 'Key leaks through timing' : leak === 0 ? 'Nothing to measure: guesses are coin flips' : 'Too noisy for now: add more runs'}
          </Tag>
        )}
      </g>
    </SceneShell>
  );
}
// redraw the canvas in coarse steps while samples stream in
const shownKey = (t: number) => Math.round(t * 20);

/* ================= Inventory and Mosca ================= */

interface Asset {
  id: string;
  name: string;
  kind: DeviceKind;
  x: number;
  y: number;
  alg: string;
  use: 'key exchange' | 'signature' | 'encryption';
  vulnerable: boolean;
  /** years the data or trust must last */
  shelf: number;
  /** years to migrate */
  effort: number;
  owner: string;
}
const ASSETS: Asset[] = [
  { id: 'web', name: 'Web shop', kind: 'cdn', x: 140, y: 120, alg: 'TLS 1.3, X25519 + ECDSA P-256', use: 'key exchange', vulnerable: true, shelf: 2, effort: 1, owner: 'CDN provider' },
  { id: 'api', name: 'Partner API', kind: 'server', x: 330, y: 120, alg: 'mTLS, ECDHE + RSA-2048', use: 'key exchange', vulnerable: true, shelf: 7, effort: 4, owner: 'Platform team' },
  { id: 'vpn', name: 'Branch VPN', kind: 'sdwan', x: 520, y: 120, alg: 'IKEv2, DH group 14', use: 'key exchange', vulnerable: true, shelf: 10, effort: 3, owner: 'Network team' },
  { id: 'ssh', name: 'Admin SSH', kind: 'laptop', x: 710, y: 120, alg: 'curve25519-sha256, Ed25519 host keys', use: 'key exchange', vulnerable: true, shelf: 3, effort: 1, owner: 'Ops' },
  { id: 'db', name: 'Customer DB', kind: 'server', x: 140, y: 290, alg: 'AES-256-GCM at rest', use: 'encryption', vulnerable: false, shelf: 25, effort: 0, owner: 'Data team' },
  { id: 'backup', name: 'Backups', kind: 'cloud', x: 330, y: 290, alg: 'AES-256, key wrapped with RSA-3072', use: 'key exchange', vulnerable: true, shelf: 15, effort: 4, owner: 'Ops' },
  { id: 'sign', name: 'Code signing', kind: 'hsm', x: 520, y: 290, alg: 'RSA-3072 in an HSM', use: 'signature', vulnerable: true, shelf: 12, effort: 5, owner: 'Security' },
  { id: 'iot', name: 'Trackers', kind: 'sensor', x: 710, y: 290, alg: 'ECDSA P-256 firmware signing', use: 'signature', vulnerable: true, shelf: 12, effort: 8, owner: 'Hardware team' },
];

function wave(a: Asset, z: number) {
  if (!a.vulnerable) return 0;
  const late = a.shelf + a.effort > z;
  if (late && a.use !== 'signature') return 1;
  if (late) return 2;
  return 3;
}

export function CbomScene({ s, paused, label }: V2Props) {
  const [z, setZ] = useState<number>(s.z ?? 12);
  const beats: Beat[] = [
    { label: 'Map the estate' },
    { label: 'Scan: which crypto, where' },
    { label: 'Classify: quantum-vulnerable or not' },
    { label: 'Rank with Mosca: x + y > z?' },
    { label: 'Plan migration waves' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused, autoplay: false });
  const inspect = useInspect();
  const scanned = beatP(tl, 1);
  const tint = (a: Asset, i: number): Tint => {
    if (tl.t >= 4) return (['mint', 'rose', 'peach', 'lemon'] as Tint[])[wave(a, z)];
    if (tl.t >= 3) return !a.vulnerable ? 'mint' : a.shelf + a.effort > z ? 'rose' : 'lemon';
    if (tl.t >= 2) return a.vulnerable ? 'peach' : 'mint';
    return scanned * ASSETS.length > i ? 'sky' : 'card';
  };
  const open = (a: Asset) =>
    inspect({
      title: a.name,
      tone: !a.vulnerable ? 'good' : a.shelf + a.effort > z ? 'bad' : 'warn',
      fields: [
        { k: 'algorithm', v: a.alg },
        { k: 'used for', v: a.use },
        { k: 'quantum-vulnerable', v: a.vulnerable ? 'yes' : 'no (symmetric)' },
        { k: 'x: must stay safe', v: `${a.shelf} years` },
        { k: 'y: time to migrate', v: `${a.effort} years` },
        { k: 'owner', v: a.owner },
      ],
      note: !a.vulnerable ? 'AES-256 stays. Grover gives only a square-root speed-up.' : a.shelf + a.effort > z ? `x + y = ${a.shelf + a.effort} > z = ${z}: data sent today is at risk.` : `x + y = ${a.shelf + a.effort} ≤ z = ${z}: on the plan, not urgent.`,
    });
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={<Slider label="z: years to a CRQC" value={z} min={3} max={30} onChange={setZ} />}
    >
      <text x={VW / 2} y={36} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink-soft)" fontFamily="var(--font-mono)">
        Kestrel Freight (fictional): click any system
      </text>
      {ASSETS.map((a, i) => (
        <g key={a.id} onClick={() => open(a)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open(a))} style={{ cursor: 'pointer' }}>
          <Device kind={a.kind} x={a.x} y={a.y} label={a.name} sub={scanned * ASSETS.length > i ? a.alg.split(',')[0] : undefined} tint={tint(a, i)} alert={tl.t >= 3 && a.vulnerable && a.shelf + a.effort > z} focusable ariaLabel={`${a.name}: ${a.alg}`} />
          {tl.t >= 3 && a.vulnerable && (
            <g transform={`translate(${a.x - 40} ${a.y + 70})`}>
              <rect width={80} height={8} rx={3} fill="var(--card)" stroke="var(--line)" />
              <rect width={Math.min(80, (a.shelf / 30) * 80)} height={8} rx={3} fill="var(--sky)" />
              <rect x={Math.min(80, (a.shelf / 30) * 80)} width={Math.min(80 - Math.min(80, (a.shelf / 30) * 80), (a.effort / 30) * 80)} height={8} fill="var(--peach)" />
              <line x1={(z / 30) * 80} x2={(z / 30) * 80} y1={-4} y2={12} stroke="var(--rose-ink)" strokeWidth={2} />
            </g>
          )}
          {tl.t >= 4 && wave(a, z) > 0 && (
            <Tag x={a.x + 34} y={a.y - 34} size={11} tone={wave(a, z) === 1 ? 'bad' : wave(a, z) === 2 ? 'warn' : undefined}>
              {`wave ${wave(a, z)}`}
            </Tag>
          )}
        </g>
      ))}
      <g transform="translate(140 440)" fontFamily="var(--font-mono)" fontSize={11.5} fill="var(--ink)">
        {tl.t >= 4 ? (
          <text>Wave 1: key exchange at risk now (harvest). Wave 2: long-lived signatures. Wave 3: the rest.</text>
        ) : tl.t >= 3 ? (
          <text>Bars: blue = x (shelf life), orange = y (migration time), red line = z. Past the line means act now.</text>
        ) : tl.t >= 2 ? (
          <text>Orange: public-key crypto a quantum computer breaks. Green: symmetric crypto that stays.</text>
        ) : (
          <text>Every system is a row in the cryptographic bill of materials (CBOM).</text>
        )}
      </g>
    </SceneShell>
  );
}

/* ================= QKD link ================= */

const PHOTONS = 16;

export function QkdScene({ s, paused, label }: V2Props) {
  const [eve, setEve] = useState<boolean>(!!s.eve);
  const [km, setKm] = useState<number>(s.km ?? 50);
  const [relay, setRelay] = useState<boolean>(!!s.relay);
  const beats: Beat[] = [
    { label: 'Alice sends single photons in random bases' },
    { label: 'Bob measures in his own random bases' },
    { label: 'Sift: keep bits where bases matched' },
    { label: 'Compare a sample: the error rate' },
    { label: 'The public channel still needs authentication' },
    { label: 'Long links need trusted relays' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused });
  const rows = useMemo(() => {
    const r = rng(2024);
    return Array.from({ length: PHOTONS }, () => {
      const bit = r() < 0.5 ? 0 : 1;
      const a = r() < 0.5 ? '+' : '×';
      const b = r() < 0.5 ? '+' : '×';
      const e = r() < 0.5 ? '+' : '×';
      return { bit, a, b, e, coin: r() < 0.5 ? 0 : 1, coin2: r() < 0.5 ? 0 : 1 };
    });
  }, []);
  const out = rows.map((p) => {
    // intercept-resend: Eve measures in her basis and sends what she saw
    let sentBasis = p.a;
    let sentBit = p.bit;
    if (eve) {
      sentBit = p.e === p.a ? p.bit : p.coin;
      sentBasis = p.e;
    }
    const got = p.b === sentBasis ? sentBit : p.coin2;
    return { ...p, got, kept: p.a === p.b, err: p.a === p.b && got !== p.bit };
  });
  const kept = out.filter((o) => o.kept);
  const errs = kept.filter((o) => o.err).length;
  const span = relay ? km / 2 : km;
  // standard telecom fibre loses about 0.2 dB per km
  const arrive = Math.pow(10, (-0.2 * span) / 10);
  const A = { x: 90, y: 120 };
  const B = { x: 810, y: 120 };
  const M = { x: 450, y: 120 };
  const fibre = curve(A, B, 0);
  const t1 = beatP(tl, 0);
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Toggle on={eve} onClick={() => setEve(!eve)}>
            Eve on the fibre
          </Toggle>
          <Toggle on={relay} onClick={() => setRelay(!relay)}>
            Trusted relay
          </Toggle>
          <Slider label="km" value={km} min={10} max={400} step={10} onChange={setKm} />
        </>
      }
    >
      <Wire cv={fibre} label={`${km} km fibre`} active />
      <Device kind="laptop" x={A.x} y={A.y} label="Alice" tint="mint" />
      <Device kind="server" x={B.x} y={B.y} label="Bob" tint="sky" />
      {relay && <Device kind="hsm" x={M.x} y={M.y} label="Trusted relay" sub="sees the key" tint="lemon" alert={tl.t >= 5} />}
      {eve && <Device kind="tap" x={relay ? 280 : M.x} y={M.y + 90} label="Eve" tint="rose" />}
      {Array.from({ length: 6 }, (_, i) => {
        const p = (t1 * 1.6 + i / 6) % 1;
        if (t1 <= 0 || t1 >= 1) return null;
        const x = A.x + (B.x - A.x) * p;
        return <circle key={i} cx={x} cy={A.y} r={6} fill="var(--lemon)" stroke="var(--ink)" strokeWidth={1.5} />;
      })}
      <g transform="translate(70 230)" fontFamily="var(--font-mono)" fontSize={12} fill="var(--ink)">
        {['Alice bit', 'Alice basis', 'Bob basis', 'Bob reads', 'kept?'].map((h, r) => (
          <text key={h} x={0} y={r * 30 + 18} fontWeight={700}>
            {h}
          </text>
        ))}
        {out.map((o, i) => {
          const x = 120 + i * 40;
          const show = (row: number) => (row <= 1 ? true : row <= 3 ? tl.t >= 1 : tl.t >= 2);
          return (
            <g key={i} transform={`translate(${x} 0)`}>
              {[o.bit, o.a, o.b, o.got, o.kept ? (tl.t >= 3 && o.err ? '✗' : '✓') : '·'].map((v, r) =>
                show(r) ? (
                  <g key={r} transform={`translate(0 ${r * 30})`} opacity={tl.t >= 2 && !o.kept ? 0.3 : 1}>
                    <rect width={30} height={24} rx={5} fill={r === 4 && o.kept ? (tl.t >= 3 && o.err ? 'var(--rose)' : 'var(--mint)') : 'var(--card)'} stroke="var(--ink)" strokeWidth={1.2} />
                    <text x={15} y={17} textAnchor="middle" fontWeight={700}>
                      {String(v)}
                    </text>
                  </g>
                ) : null,
              )}
            </g>
          );
        })}
      </g>
      {tl.t >= 3 && (
        <Tag x={VW / 2} y={415} tone={errs ? 'bad' : 'good'}>
          {`Error rate on kept bits: ${errs}/${kept.length}${eve ? ' (intercept-resend adds about 25%)' : ''}`}
        </Tag>
      )}
      <g transform="translate(70 450)" fontFamily="var(--font-mono)" fontSize={11.5} fill="var(--ink)">
        <text>{`Photons arriving per hop: ${arrive >= 0.01 ? (arrive * 100).toFixed(1) + '%' : arrive.toExponential(1)}  (0.2 dB/km)`}</text>
        {tl.t >= 4 && <text y={20}>Basis talk is public. Without authentication, Eve can sit in the middle of it.</text>}
        {tl.t >= 5 && <text y={40}>{relay ? 'A relay decrypts and re-encrypts the key: it must be trusted.' : 'Turn on a relay to see how long links are built.'}</text>}
      </g>
    </SceneShell>
  );
}

/* ================= CRQC resources ================= */

const ESTIMATES = [
  { label: 'Gidney & Ekerå 2019', qubits: 20e6, hours: 8 },
  { label: 'Gidney 2025', qubits: 1e6, hours: 7 * 24 },
];

export function CrqcScene({ s, paused, label }: V2Props) {
  const [logQ, setLogQ] = useState<number>(s.logQ ?? 4);
  const [errBp, setErrBp] = useState<number>(s.errBp ?? 10); // gate error in basis points of 1% (10 = 0.1%)
  const beats: Beat[] = [
    { label: 'Physical qubits are noisy' },
    { label: 'Error correction builds logical qubits' },
    { label: '2019: 20 million qubits, 8 hours' },
    { label: '2025: under 1 million, under a week' },
    { label: 'Compare a machine you set' },
  ];
  const tl = useTimeline(beats.length, { start: s.beat ?? 0, paused, autoplay: false });
  const p = errBp / 10000;
  // surface code rule of thumb: logical error ≈ 0.1 (p / 1%)^((d+1)/2), about 2(d+1)^2 physical qubits per logical one
  let d = 3;
  while (p < 0.01 && 0.1 * Math.pow(p / 0.01, (d + 1) / 2) > 1e-15 && d < 99) d += 2;
  const perLogical = p >= 0.01 ? Infinity : 2 * (d + 1) ** 2;
  const qubits = 10 ** logQ;
  const meets = qubits >= 1e6 && p <= 0.001;
  const X = (q: number) => 120 + ((Math.log10(q) - 3) / 5) * 660;
  const Y = (h: number) => 380 - ((Math.log10(h) - 0) / 3) * 260;
  return (
    <SceneShell
      tl={tl}
      beats={beats}
      label={label}
      toolbar={
        <>
          <Slider label="physical qubits" value={logQ} min={3} max={8} step={0.1} onChange={setLogQ} fmt={(v) => Math.round(10 ** v).toLocaleString('en')} />
          <Slider label="gate error" value={errBp} min={1} max={120} onChange={setErrBp} fmt={(v) => `${(v / 100).toFixed(2)}%`} />
        </>
      }
    >
      <g fontFamily="var(--font-mono)" fill="var(--ink)">
        <line x1={120} y1={380} x2={780} y2={380} stroke="var(--ink)" strokeWidth={2} />
        <line x1={120} y1={380} x2={120} y2={110} stroke="var(--ink)" strokeWidth={2} />
        {[3, 4, 5, 6, 7, 8].map((e) => (
          <text key={e} x={X(10 ** e)} y={400} textAnchor="middle" fontSize={11}>
            {`10^${e}`}
          </text>
        ))}
        <text x={450} y={425} textAnchor="middle" fontSize={12} fontWeight={700}>
          physical qubits (log scale)
        </text>
        {[1, 10, 100, 1000].map((h) => (
          <text key={h} x={110} y={Y(h) + 4} textAnchor="end" fontSize={11}>
            {h === 1000 ? '1000 h' : `${h} h`}
          </text>
        ))}
        {tl.t < 2 && (
          <g transform="translate(450 200)">
            <Tag x={0} y={0}>{tl.t >= 1 ? `At ${(p * 100).toFixed(2)}% error: about ${perLogical === Infinity ? '∞' : perLogical.toLocaleString('en')} physical per logical qubit` : 'Today’s qubits fail roughly 1 in 1000 operations or worse'}</Tag>
            {tl.t >= 1 && (
              <text y={40} textAnchor="middle" fontSize={11.5}>
                {perLogical === Infinity ? 'Above about 1% error, adding qubits makes things worse.' : `Code distance ${d} to reach about 1e-15 logical error (rule of thumb).`}
              </text>
            )}
          </g>
        )}
        {ESTIMATES.map((e, i) =>
          tl.t >= 2 + i ? (
            <g key={e.label}>
              <circle cx={X(e.qubits)} cy={Y(e.hours)} r={9} fill={i ? 'var(--rose)' : 'var(--lemon)'} stroke="var(--ink)" strokeWidth={2} />
              <text x={X(e.qubits) + (i ? 14 : -14)} y={Y(e.hours) - 10} fontSize={12} fontWeight={700} textAnchor={i ? 'start' : 'end'}>
                {e.label}
              </text>
              <text x={X(e.qubits) + (i ? 14 : -14)} y={Y(e.hours) + 6} fontSize={11} textAnchor={i ? 'start' : 'end'}>
                {i ? '< 1M qubits, < 1 week, 0.1% error' : '20M qubits, 8 hours, 0.1% error'}
              </text>
            </g>
          ) : null,
        )}
        {tl.t >= 4 && (
          <g>
            <line x1={X(qubits)} x2={X(qubits)} y1={110} y2={380} stroke={meets ? 'var(--rose-ink)' : 'var(--sky-ink)'} strokeWidth={3} strokeDasharray="6 5" />
            <Tag x={Math.min(700, Math.max(200, X(qubits)))} y={95} tone={meets ? 'bad' : 'good'}>
              {meets ? 'Qubit count and error rate reach the 2025 estimate' : 'Short of the 2025 estimate'}
            </Tag>
          </g>
        )}
      </g>
    </SceneShell>
  );
}
