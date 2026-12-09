import { motion } from 'framer-motion';
import type { SceneProps } from '../content/types';
import { Actor, Arrow, Card, Label, PALETTE, Pill, Traveller, ease } from './kit';

/* ---------------- Diffie-Hellman with paint ---------------- */
function Pot({ x, y, color, label, hidden }: { x: number; y: number; color: string; label?: string; hidden?: boolean }) {
  return (
    <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease }} style={{ originX: `${x}px`, originY: `${y}px` }}>
      <ellipse cx={x} cy={y + 22} rx={26} ry={9} fill="var(--shadow)" opacity={0.25} />
      <path d={`M${x - 24} ${y - 14} L${x - 20} ${y + 18} Q${x} ${y + 26} ${x + 20} ${y + 18} L${x + 24} ${y - 14}`} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
      <ellipse cx={x} cy={y - 14} rx={24} ry={8} fill={color} stroke="var(--ink)" strokeWidth={2} />
      {hidden && <path d={`M${x - 8} ${y + 4} h16 v10 h-16z M${x - 5} ${y + 4} v-4 a5 5 0 0 1 10 0 v4`} fill="var(--ink)" />}
      {label && (
        <Label x={x} y={y + 46} size={11} color="var(--ink-soft)">
          {label}
        </Label>
      )}
    </motion.g>
  );
}
export function PaintScene({ s }: { s: SceneProps }) {
  const st: number = s.stage ?? 0;
  const yellow = '#f2cf3a';
  const red = '#d9483b';
  const blue = '#2e6fd8';
  const orange = '#e88a2e';
  const green = '#3fa05a';
  const brown = '#7a5a2a';
  return (
    <g>
      <Actor x={160} y={330} color={PALETTE.alice} name="Alice" hair="#6b3b1f" />
      <Actor x={740} y={330} color={PALETTE.bob} name="Bob" />
      {st >= 0 && st < 1 && (
        <Card x={300} y={150} w={300} title="the problem" lines={[{ text: 'AES needs a shared key' }, { text: 'but every wire is public', tone: 'bad' }, { text: 'and they have never met' }]} />
      )}
      {st >= 1 && <Pot x={450} y={110} color={yellow} label="public colour" />}
      {st >= 1 && <Pot x={160} y={140} color={red} label="Alice's secret" hidden />}
      {st >= 1 && <Pot x={740} y={140} color={blue} label="Bob's secret" hidden />}
      {st >= 2 && (
        <>
          <Pot x={270} y={250} color={orange} label="yellow + red" />
          <Pot x={630} y={250} color={green} label="yellow + blue" />
          <Traveller from={{ x: 300, y: 270 }} to={{ x: 600, y: 300 }} dur={3}>
            <circle r={11} fill={orange} stroke="var(--ink)" strokeWidth={2} />
          </Traveller>
          <Traveller from={{ x: 600, y: 270 }} to={{ x: 300, y: 300 }} dur={3} begin={1.5}>
            <circle r={11} fill={green} stroke="var(--ink)" strokeWidth={2} />
          </Traveller>
          <Actor x={450} y={440} color={PALETTE.eve} name="Eve" headset hair="#3a2a55" />
          <Label x={450} y={340} size={12} color="var(--ink-soft)">
            Eve sees yellow, orange and green
          </Label>
        </>
      )}
      {st >= 3 && (
        <>
          <Pot x={160} y={440} color={brown} label="orange + blue" />
          <Pot x={740} y={440} color={brown} label="green + red" />
          <Pill x={450} y={260} tone="good">same secret colour</Pill>
        </>
      )}
      {st >= 4 && (
        <Card
          x={570}
          y={20}
          w={310}
          title="real maths"
          lines={[{ text: 'yellow  →  g, p (public)' }, { text: 'red     →  a (secret)' }, { text: 'orange  →  A = gᵃ mod p' }, { text: 'shared  →  Bᵃ = Aᵇ = gᵃᵇ', tone: 'good' }]}
        />
      )}
      {st >= 5 && <Pill x={450} y={200} tone="bad">Shor: un-mixes the paint</Pill>}
    </g>
  );
}

/* ---------------- Period finding (RSA / Shor) ---------------- */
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
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
export function PeriodScene({ s }: { s: SceneProps }) {
  const a: number = s.a ?? 2;
  const N: number = s.N ?? 15;
  const st: number = s.stage ?? 0;
  const xs = Array.from({ length: 24 }, (_, i) => i);
  const vals = xs.map((x) => modpow(a, x, N));
  let r = 1;
  while (modpow(a, r, N) !== 1) r++;
  const half = modpow(a, r / 2, N);
  const f1 = gcd(half - 1, N);
  const f2 = gcd(half + 1, N);
  const x0 = 90;
  const dx = 31;
  const y0 = 380;
  const sy = 280 / N;
  return (
    <g>
      <Card x={40} y={436} w={250} title={`N = ${N}`} lines={[{ text: `a = ${a}` }, { text: `f(x) = ${a}ˣ mod ${N}` }]} />
      {st === 0 && (
        <g>
          <Pill x={600} y={130}>{`N = ${N} = ? × ?`}</Pill>
          <Label x={600} y={180} size={13} color="var(--ink-soft)">multiply: easy · factor: hard</Label>
          <Pill x={600} y={250} tone="warn">RSA-2048: N has 617 digits</Pill>
        </g>
      )}
      {st >= 1 && (
        <g>
          <line x1={x0 - 10} y1={y0} x2={x0 + 24 * dx} y2={y0} stroke="var(--ink)" strokeWidth={2} />
          <line x1={x0 - 10} y1={y0} x2={x0 - 10} y2={y0 - 290} stroke="var(--ink)" strokeWidth={2} />
          {xs.map((x) => {
            const inPeriod = st >= 2 && x < r;
            const isOne = st >= 2 && vals[x] === 1;
            return (
              <g key={x}>
                <motion.circle
                  cx={x0 + x * dx}
                  r={isOne ? 8 : 6}
                  fill={isOne ? PALETTE.bad : inPeriod ? PALETTE.lattice : 'var(--card)'}
                  stroke="var(--ink)"
                  strokeWidth={2}
                  initial={{ cy: y0, opacity: 0 }}
                  animate={{ cy: y0 - vals[x] * sy, opacity: 1 }}
                  transition={{ delay: x * 0.05, duration: 0.5, ease }}
                />
                <Label x={x0 + x * dx} y={y0 + 20} size={10} color="var(--ink-soft)">{x}</Label>
              </g>
            );
          })}
          <Label x={x0 + 12 * dx} y={y0 + 42} size={12} color="var(--ink-soft)">x</Label>
          {st >= 2 &&
            Array.from({ length: Math.floor(23 / r) }, (_, k) => (k + 1) * r).map((px) => (
              <line key={px} x1={x0 + px * dx} y1={y0 - 290} x2={x0 + px * dx} y2={y0} stroke={PALETTE.bad} strokeDasharray="4 5" />
            ))}
          {st >= 2 && <Pill x={x0 + (r / 2) * dx} y={y0 - 300} tone="warn" size={13}>{`period r = ${r}`}</Pill>}
        </g>
      )}
      {st >= 3 && !s.fourier && (
        <Card
          x={560}
          y={20}
          w={320}
          title="period → factors"
          lines={[
            { text: `${a}^(${r}/2) mod ${N} = ${half}` },
            { text: `gcd(${half} − 1, ${N}) = ${f1}` },
            { text: `gcd(${half} + 1, ${N}) = ${f2}` },
            { text: `${N} = ${f1} × ${f2}`, tone: 'bad' },
          ]}
        />
      )}
      {s.fourier && (
        <g>
          <Card x={560} y={20} w={320} title="quantum Fourier transform" lines={[{ text: 'spacing r  →  peaks at k/r' }, { text: `peaks: 0, 1/${r}, 2/${r}, …` }, { text: `→ r = ${r} → factors ${f1} × ${f2}`, tone: 'bad' }]} />
        </g>
      )}
    </g>
  );
}

/* ---------------- Qubit ---------------- */
export function QubitScene({ s }: { s: SceneProps }) {
  const mode: string = s.mode ?? 'bit';
  if (mode === 'many' || mode === 'grover' || mode === 'interfere') {
    const n = mode === 'many' ? 16 : 16;
    const target = 11;
    const amps = Array.from({ length: n }, (_, i) => {
      if (mode === 'many') return 0.25;
      if (mode === 'grover') return i === target ? 0.95 : 0.08;
      return i === target ? 0.9 : i % 3 === 0 ? -0.15 : 0.12;
    });
    return (
      <g>
        <Label x={450} y={60} size={12} color="var(--ink-soft)">
          {mode === 'many' ? '4 QUBITS = 16 AMPLITUDES' : mode === 'grover' ? 'GROVER: AMPLIFY THE MARKED ANSWER' : 'INTERFERENCE: WRONG ANSWERS CANCEL'}
        </Label>
        <line x1={100} y1={300} x2={800} y2={300} stroke="var(--ink)" strokeWidth={2} />
        {amps.map((amp, i) => {
          const h = amp * 200;
          return (
            <g key={i}>
              <motion.rect
                x={110 + i * 43}
                width={30}
                rx={4}
                fill={i === target && mode !== 'many' ? 'var(--mint)' : amp < 0 ? 'var(--rose)' : 'var(--sky)'}
                stroke="var(--ink)"
                strokeWidth={1.5}
                initial={{ y: 300, height: 0 }}
                animate={{ y: h >= 0 ? 300 - h : 300, height: Math.abs(h) }}
                transition={{ duration: 0.8, delay: i * 0.03, ease }}
              />
              <Label x={125 + i * 43} y={h >= 0 ? 322 : 322 - h} size={10} color="var(--ink-soft)">
                {i.toString(2).padStart(4, '0')}
              </Label>
            </g>
          );
        })}
        <Label x={450} y={440} size={12} color="var(--ink-soft)">
          bar height = amplitude · probability = amplitude²
        </Label>
      </g>
    );
  }
  if (mode === 'noise') {
    return (
      <g>
        {Array.from({ length: 7 }, (_, r) =>
          Array.from({ length: 12 }, (_, c) => {
            const logical = c >= 4 && c <= 7 && r >= 2 && r <= 4;
            return (
              <motion.circle
                key={`${r}-${c}`}
                cx={190 + c * 48}
                cy={110 + r * 48}
                r={13}
                fill={logical ? 'var(--mint)' : 'var(--sky)'}
                stroke="var(--ink)"
                strokeWidth={1.5}
                animate={{ opacity: [1, 0.55, 1] }}
                transition={{ duration: 1.4 + ((r * 7 + c) % 5) * 0.3, repeat: Infinity }}
              />
            );
          }),
        )}
        <rect x={370} y={190} width={208} height={160} rx={18} fill="none" stroke={PALETTE.good} strokeWidth={3} strokeDasharray="8 6" />
        <Pill x={474} y={180} tone="good" size={12}>one logical qubit</Pill>
        <Label x={450} y={470} size={12} color="var(--ink-soft)">
          many noisy physical qubits are combined to make one reliable logical qubit
        </Label>
      </g>
    );
  }
  const p0 = mode === 'bit' ? 1 : 0.5;
  const angle = mode === 'bit' ? 0 : 45;
  return (
    <g>
      <g transform="translate(300, 260)">
        <circle r={150} fill="var(--card)" stroke="var(--ink)" strokeWidth={2.5} />
        <ellipse rx={150} ry={44} fill="none" stroke="var(--line)" strokeWidth={2} strokeDasharray="6 6" />
        <Label x={0} y={-162} size={15} weight={800}>|0⟩</Label>
        <Label x={0} y={178} size={15} weight={800}>|1⟩</Label>
        <motion.g initial={{ rotate: 0 }} animate={{ rotate: mode === 'measure' ? [angle, angle, 0] : angle }} transition={{ duration: mode === 'measure' ? 2.2 : 1, ease, times: mode === 'measure' ? [0, 0.6, 1] : undefined }}>
          <line x1={0} y1={0} x2={0} y2={-140} stroke={PALETTE.lattice} strokeWidth={5} strokeLinecap="round" />
          <circle cy={-140} r={10} fill={PALETTE.lattice} stroke="var(--ink)" strokeWidth={2} />
        </motion.g>
        <circle r={7} fill="var(--ink)" />
      </g>
      <Card
        x={530}
        y={130}
        w={330}
        title={mode === 'bit' ? 'classical bit' : mode === 'measure' ? 'measurement' : 'qubit state'}
        lines={
          mode === 'bit'
            ? [{ text: 'value: 0' }, { text: 'always reads 0', tone: 'good' }]
            : mode === 'measure'
              ? [{ text: 'P(0) = 50%  P(1) = 50%' }, { text: 'result: 0 (this time)', tone: 'warn' }, { text: 'state collapses to |0⟩' }]
              : [{ text: 'amplitude of |0⟩: 0.71' }, { text: 'amplitude of |1⟩: 0.71' }, { text: `P(0) = ${Math.round(p0 * 100)}%` }]
        }
      />
    </g>
  );
}

/* ---------------- Lattice ---------------- */
export function LatticeScene({ s }: { s: SceneProps }) {
  const cx = 450;
  const cy = 280;
  const u = 30;
  // iso-ish projection of 2D lattice plane
  const P = (x: number, y: number) => ({ x: cx + (x - y) * 0.95 * u, y: cy + (x + y) * 0.5 * u });
  const good = [
    [2, 0],
    [0.6, 2],
  ];
  // same lattice, unimodular change of basis [[2,1],[3,2]]: long and nearly parallel
  const bad = [
    [2 * 2 + 0.6 * 1, 0 * 2 + 2 * 1],
    [2 * 3 + 0.6 * 2, 0 * 3 + 2 * 2],
  ];
  const basis = s.basis ?? 'good';
  const pts: { x: number; y: number; i: number; j: number }[] = [];
  for (let i = -6; i <= 6; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * good[0][0] + j * good[1][0];
      const y = i * good[0][1] + j * good[1][1];
      if (Math.abs(x) <= 7.2 && Math.abs(y) <= 7.2) pts.push({ x, y, i, j });
    }
  const target = { x: 3.3, y: 2.7 };
  // closest point (true)
  let best = pts[0];
  let bd = 1e9;
  for (const p of pts) {
    const d = (p.x - target.x) ** 2 + (p.y - target.y) ** 2;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  // bad-basis rounding result (solve in bad basis and round)
  const [b1, b2] = bad;
  const det = b1[0] * b2[1] - b2[0] * b1[1];
  const c1 = Math.round((target.x * b2[1] - b2[0] * target.y) / det);
  const c2 = Math.round((b1[0] * target.y - target.x * b1[1]) / det);
  const badPt = { x: c1 * b1[0] + c2 * b2[0], y: c1 * b1[1] + c2 * b2[1] };
  const plane = [P(-7.6, -7.6), P(7.6, -7.6), P(7.6, 7.6), P(-7.6, 7.6)];
  const O = P(0, 0);
  const vec = (v: number[], color: string, key: string) => {
    const e = P(v[0], v[1]);
    return <Arrow key={key} from={O} to={e} color={color} width={4} />;
  };
  return (
    <g>
      <polygon points={plane.map((p) => `${p.x},${p.y + 10}`).join(' ')} fill="var(--shadow)" opacity={0.8} />
      <polygon points={plane.map((p) => `${p.x},${p.y}`).join(' ')} fill="var(--lilac)" stroke="var(--ink)" strokeWidth={2.5} opacity={0.9} />
      {pts.map((p, k) => {
        const q = P(p.x, p.y);
        const isO = p.i === 0 && p.j === 0;
        return (
          <motion.circle key={k} cx={q.x} cy={q.y} r={isO ? 6 : 5} fill={isO ? 'var(--ink)' : PALETTE.lattice} stroke="var(--ink)" strokeWidth={1.2} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: s.hidden ? 0.2 : 1, scale: 1 }} transition={{ delay: k * 0.004 }} />
        );
      })}
      {s.vectors && (basis === 'good' || basis === 'both') && [vec(good[0], PALETTE.good, 'g0'), vec(good[1], PALETTE.good, 'g1')]}
      {s.vectors && (basis === 'bad' || basis === 'both') && [vec(bad[0], PALETTE.bad, 'b0'), vec(bad[1], PALETTE.bad, 'b1')]}
      {s.short && <circle cx={P(good[0][0], good[0][1]).x} cy={P(good[0][0], good[0][1]).y} r={13} fill="none" stroke={PALETTE.good} strokeWidth={3} />}
      {s.target && (
        <g>
          <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}>
            <rect x={P(target.x, target.y).x - 8} y={P(target.x, target.y).y - 8} width={16} height={16} transform={`rotate(45 ${P(target.x, target.y).x} ${P(target.x, target.y).y})`} fill={PALETTE.warn} stroke="var(--ink)" strokeWidth={2} />
          </motion.g>
          <Pill x={P(target.x, target.y).x + 70} y={P(target.x, target.y).y - 24} size={12} tone="warn">target</Pill>
        </g>
      )}
      {s.closest && !s.round && <Arrow from={P(target.x, target.y)} to={P(best.x, best.y)} color={PALETTE.good} />}
      {s.closest && !s.round && <circle cx={P(best.x, best.y).x} cy={P(best.x, best.y).y} r={12} fill="none" stroke={PALETTE.good} strokeWidth={3} />}
      {s.round && (
        <g>
          <Arrow from={P(target.x, target.y)} to={P(Math.max(-7, Math.min(7, badPt.x)), Math.max(-7, Math.min(7, badPt.y)))} color={PALETTE.bad} dashed />
          <circle cx={P(best.x, best.y).x} cy={P(best.x, best.y).y} r={12} fill="none" stroke={PALETTE.good} strokeWidth={3} strokeDasharray="4 4" />
          <Pill x={P(badPt.x, badPt.y).x} y={Math.min(470, P(Math.max(-7, Math.min(7, badPt.x)), Math.max(-7, Math.min(7, badPt.y))).y + 28)} size={12} tone="bad">bad-basis guess</Pill>
        </g>
      )}
      {s.dims && (
        <g>
          <Pill x={450} y={60} size={16} tone="warn">{`${s.dims} dimensions`}</Pill>
          <Label x={450} y={96} size={12} color="var(--ink-soft)">(we can only draw 2)</Label>
        </g>
      )}
      <Pill x={450} y={496} size={13}>a lattice</Pill>
      <g transform="translate(30, 30)">
        {(basis === 'good' || basis === 'both') && s.vectors && (
          <>
            <rect width={14} height={6} y={4} fill={PALETTE.good} />
            <Label x={22} y={12} anchor="start" size={12}>good basis (secret)</Label>
          </>
        )}
        {(basis === 'bad' || basis === 'both') && s.vectors && (
          <>
            <rect width={14} height={6} y={26} fill={PALETTE.bad} />
            <Label x={22} y={34} anchor="start" size={12}>bad basis (public)</Label>
          </>
        )}
      </g>
    </g>
  );
}

/* ---------------- LWE equations ---------------- */
const LWE_A = [
  [12, 45, 7],
  [33, 4, 61],
  [5, 72, 18],
  [88, 23, 40],
];
const LWE_S = [3, 14, 9];
const LWE_E = [1, -1, 0, 1];
export function LweScene({ s }: { s: SceneProps }) {
  const q = 97;
  const rows = LWE_A.slice(0, s.rows ?? 4);
  const b = rows.map((r, i) => (((r[0] * LWE_S[0] + r[1] * LWE_S[1] + r[2] * LWE_S[2] + (s.noise ? LWE_E[i] : 0)) % q) + q) % q);
  const hl = s.highlight;
  return (
    <g>
      <Label x={450} y={50} size={12} color="var(--ink-soft)">{`ALL MATHS MOD q = ${q}`}</Label>
      {rows.map((r, i) => (
        <motion.g key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12, ease }}>
          <rect x={90} y={80 + i * 66} width={720} height={52} rx={10} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
          <Label x={120} y={112 + i * 66} anchor="start" size={17} weight={700}>
            {`${r[0]}·s₁ + ${r[1]}·s₂ + ${r[2]}·s₃`}
          </Label>
          {s.noise && (
            <g>
              <rect x={432} y={92 + i * 66} width={70} height={28} rx={6} fill={hl === 'e' ? 'var(--lemon)' : 'var(--rose)'} stroke="var(--ink)" strokeWidth={1.5} />
              <Label x={467} y={112 + i * 66} size={15} weight={700}>{`${LWE_E[i] >= 0 ? '+' : '−'} ${Math.abs(LWE_E[i])}`}</Label>
            </g>
          )}
          <Label x={540} y={112 + i * 66} anchor="start" size={17} weight={700}>{`≡ ${b[i]}`}</Label>
          <Label x={790} y={112 + i * 66} anchor="end" size={11} color="var(--ink-soft)">{s.noise ? 'noisy' : 'exact'}</Label>
        </motion.g>
      ))}
      {s.solved && (
        <motion.g initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Card
            x={90}
            y={360}
            w={420}
            title="Eve runs elimination"
            lines={s.noise ? [{ text: 's = (71, 2, 50) ?' }, { text: 'check: equations do not hold', tone: 'good' }] : [{ text: `s = (${LWE_S.join(', ')})` }, { text: 'secret recovered', tone: 'bad' }]}
          />
        </motion.g>
      )}
      {s.encrypt && (
        <Card
          x={90}
          y={360}
          w={720}
          title="encrypt bit m = 1"
          lines={[{ text: 'sum rows 1 + 3: u = (17, 20, 25), v = b₁ + b₃ + 48' }, { text: 'Alice: v − u·s = 48 + (small noise) → 1', tone: 'good' }]}
        />
      )}
      {!s.solved && !s.encrypt && (
        <Card x={560} y={360} w={250} title="secret" lines={[{ text: 's = (?, ?, ?)' }, { text: s.noise ? 'e small: −1, 0, +1' : 'no noise' }]} />
      )}
    </g>
  );
}

/* ---------------- Structure: plain / ring / module ---------------- */
export function StructureScene({ s }: { s: SceneProps }) {
  const mode: string = s.mode ?? 'plain';
  const k: number = s.k ?? 3;
  if (mode === 'plain') {
    return (
      <g>
        {Array.from({ length: 24 }, (_, r) =>
          Array.from({ length: 24 }, (_, c) => (
            <rect key={`${r}-${c}`} x={270 + c * 15} y={60 + r * 15} width={13} height={13} fill={`hsl(${(r * 31 + c * 17) % 360} 50% 70%)`} stroke="var(--ink)" strokeWidth={0.4} />
          )),
        )}
        <Pill x={450} y={460} tone="bad">768 × 768 independent numbers</Pill>
      </g>
    );
  }
  if (mode === 'ring') {
    const coeffs = [5, 3301, 12, 870, 2, 1660, 3328, 44];
    return (
      <g>
        <Card x={120} y={60} w={660} title="one polynomial in ℤ₃₃₂₉[x]/(x²⁵⁶+1)" lines={[{ text: 'a(x) = 5 + 3301x + 12x² + 870x³ + … + 44x²⁵⁵' }, { text: '256 coefficients, each between 0 and 3328' }, { text: 'x²⁵⁶ wraps around to −1', tone: 'warn' }]} />
        {coeffs.map((c, i) => (
          <motion.g key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <rect x={140 + i * 80} y={260} width={68} height={68} rx={10} fill="var(--sky)" stroke="var(--ink)" strokeWidth={2} />
            <Label x={174 + i * 80} y={300} size={15} weight={700}>{c}</Label>
          </motion.g>
        ))}
        <Label x={450} y={370} size={12} color="var(--ink-soft)">… 248 more coefficients</Label>
        <Pill x={450} y={440}>one polynomial ≈ a 256 × 256 structured block</Pill>
      </g>
    );
  }
  const size = 80;
  const x0 = 450 - (k * (size + 12)) / 2;
  return (
    <g>
      <Label x={450} y={50} size={12} color="var(--ink-soft)">{`MATRIX A: ${k} × ${k} POLYNOMIALS`}</Label>
      {Array.from({ length: k }, (_, r) =>
        Array.from({ length: k }, (_, c) => (
          <motion.g key={`${r}-${c}`} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: (r * k + c) * 0.06, ease }}>
            <rect x={x0 + c * (size + 12)} y={80 + r * (size + 12)} width={size} height={size} rx={12} fill={mode === 'ntt' ? 'var(--mint)' : 'var(--lilac)'} stroke="var(--ink)" strokeWidth={2} />
            <Label x={x0 + c * (size + 12) + size / 2} y={80 + r * (size + 12) + size / 2 + 5} size={13} weight={700}>
              {mode === 'ntt' ? `Â${r}${c}` : `a${r}${c}(x)`}
            </Label>
          </motion.g>
        )),
      )}
      <Card x={60} y={400} w={360} title="from a seed" lines={[{ text: 'A = SHAKE128(ρ), ρ is 32 bytes', tone: 'good' }]} />
      <Card x={480} y={400} w={360} title={mode === 'ntt' ? 'NTT domain' : 'dimension'} lines={[{ text: mode === 'ntt' ? 'multiply coefficient-wise: fast' : `${k} × 256 = ${k * 256}`, tone: 'good' }]} />
    </g>
  );
}


