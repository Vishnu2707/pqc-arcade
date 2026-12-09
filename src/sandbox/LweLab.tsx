import { useMemo, useState } from 'react';
import { Lock, Shuffle, Unlock } from 'lucide-react';
import { useI18n } from '../i18n';
import { rng } from '../scenes/v2/rand';
import { Range } from './kit';

const Q = 97;
const N = 4;
const M = 8;
const mod = (x: number) => ((x % Q) + Q) % Q;
const HALF = Math.floor(Q / 2);
const decode = (d: number) => (Math.min(d, Q - d) < Math.abs(d - HALF) ? 0 : 1);

function keys(seed: number, B: number) {
  const r = rng(seed);
  const ri = (k: number) => Math.floor(r() * k);
  const s = Array.from({ length: N }, () => ri(Q));
  const A = Array.from({ length: M }, () => Array.from({ length: N }, () => ri(Q)));
  const e = Array.from({ length: M }, () => ri(2 * B + 1) - B);
  const b = A.map((row, i) => mod(row.reduce((acc, a, j) => acc + a * s[j], 0) + e[i]));
  return { s, A, e, b };
}

/** fraction of random encryptions that decrypt wrongly at noise bound B */
function failRate(B: number, trials = 300) {
  const r = rng(1000 + B);
  let bad = 0;
  for (let k = 0; k < trials; k++) {
    let noise = 0;
    for (let i = 0; i < M; i++) if (r() < 0.5) noise += Math.floor(r() * (2 * B + 1)) - B;
    const bit = r() < 0.5 ? 0 : 1;
    if (decode(mod(noise + bit * HALF)) !== bit) bad++;
  }
  return bad / trials;
}

export default function LweLab() {
  const { t } = useI18n();
  const [B, setB] = useState(3);
  const [seed, setSeed] = useState(7);
  const [rows, setRows] = useState<boolean[]>([true, false, true, true, false, false, true, false]);
  const [bit, setBit] = useState<0 | 1>(1);
  const [ct, setCt] = useState<{ u: number[]; v: number; bit: 0 | 1; noise: number } | null>(null);
  const [reveal, setReveal] = useState(false);
  const k = useMemo(() => keys(seed, B), [seed, B]);
  const curve = useMemo(() => Array.from({ length: 25 }, (_, b) => failRate(b)), []);

  const encrypt = () => {
    const u = Array.from({ length: N }, (_, j) => mod(k.A.reduce((acc, row, i) => acc + (rows[i] ? row[j] : 0), 0)));
    const v = mod(k.b.reduce((acc, x, i) => acc + (rows[i] ? x : 0), 0) + bit * HALF);
    const noise = k.e.reduce((acc, x, i) => acc + (rows[i] ? x : 0), 0);
    setCt({ u, v, bit, noise });
  };
  const d = ct ? mod(ct.v - ct.u.reduce((acc, x, j) => acc + x * k.s[j], 0)) : null;
  const out = d === null ? null : decode(d);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[1fr_260px]">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
            q = {Q} · n = {N} · m = {M}
            <button
              className="btn text-xs"
              onClick={() => {
                setSeed((x) => x + 1);
                setCt(null);
              }}
            >
              <Shuffle size={13} /> {t('sb.lwe.newKeys')}
            </button>
          </div>
          <div className="arcade-sm overflow-x-auto">
            <table className="w-full font-mono text-[12px]">
              <caption className="sr-only">{t('sb.lwe.table')}</caption>
              <thead>
                <tr className="border-b-2 border-ink bg-paper-2">
                  <th className="px-2 py-1">{t('sb.lwe.use')}</th>
                  <th className="px-2 py-1 text-left">A (row i)</th>
                  <th className="px-2 py-1">b = A·s + e</th>
                  {reveal && <th className="px-2 py-1">e</th>}
                </tr>
              </thead>
              <tbody>
                {k.A.map((row, i) => (
                  <tr key={i} className={`border-b border-line last:border-0 ${rows[i] ? 'bg-lilac' : ''}`}>
                    <td className="px-2 py-1 text-center">
                      <input type="checkbox" aria-label={`row ${i + 1}`} checked={rows[i]} onChange={() => setRows((r) => r.map((x, j) => (j === i ? !x : x)))} />
                    </td>
                    <td className="px-2 py-1">[{row.map((x) => String(x).padStart(2, ' ')).join(', ')}]</td>
                    <td className="px-2 py-1 text-center font-bold">{k.b[i]}</td>
                    {reveal && <td className="px-2 py-1 text-center text-rose-ink">{k.e[i]}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <label className="mt-2 flex items-center gap-2 text-[12px]">
            <input type="checkbox" checked={reveal} onChange={(e) => setReveal(e.target.checked)} /> {t('sb.lwe.reveal')} (s = [{k.s.join(', ')}])
          </label>
        </div>
        <div className="space-y-3">
          <Range
            label={t('sb.lwe.noise')}
            value={B}
            min={0}
            max={24}
            onChange={(v) => {
              setB(v);
              setCt(null);
            }}
            fmt={(v) => `±${v}`}
          />
          <div role="radiogroup" aria-label={t('sb.lwe.bit')} className="flex gap-2">
            {([0, 1] as const).map((b) => (
              <button key={b} role="radio" aria-checked={bit === b} onClick={() => setBit(b)} className={`flex-1 rounded-lg border-2 py-1.5 text-sm font-bold ${bit === b ? 'border-ink bg-mint' : 'border-line'}`}>
                bit {b}
              </button>
            ))}
          </div>
          <button className="btn btn-primary w-full justify-center text-xs" onClick={encrypt} disabled={!rows.some(Boolean)}>
            <Lock size={14} /> {t('sb.lwe.encrypt')}
          </button>
          {ct && (
            <div className="arcade-sm space-y-1 p-3 font-mono text-[12px]">
              <div>u = Σ A_i = [{ct.u.join(', ')}]</div>
              <div>
                v = Σ b_i + bit·{HALF} = {ct.v}
              </div>
              <div className="flex items-center gap-1 pt-1 font-bold">
                <Unlock size={13} /> v − u·s = {d}
              </div>
              {reveal && (
                <div className="text-rose-ink">
                  Σ e_i = {ct.noise} ({t('sb.lwe.limit', { n: Math.floor(Q / 4) })})
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {d !== null && ct && (
        <div>
          <svg viewBox="0 0 600 70" className="w-full" role="img" aria-label={t('sb.lwe.line', { d, b: out ?? 0 })}>
            <rect x={10} y={20} width={580 / 4} height={20} fill="var(--sky)" />
            <rect x={10 + 580 / 4} y={20} width={580 / 2} height={20} fill="var(--peach)" />
            <rect x={10 + (3 * 580) / 4} y={20} width={580 / 4} height={20} fill="var(--sky)" />
            <rect x={10} y={20} width={580} height={20} fill="none" stroke="var(--ink)" strokeWidth={2} />
            <text x={10 + 580 / 8} y={34} textAnchor="middle" fontSize={11} fontWeight={700}>
              0
            </text>
            <text x={300} y={34} textAnchor="middle" fontSize={11} fontWeight={700}>
              1
            </text>
            <text x={10 + (7 * 580) / 8} y={34} textAnchor="middle" fontSize={11} fontWeight={700}>
              0
            </text>
            <line x1={10 + (d / Q) * 580} x2={10 + (d / Q) * 580} y1={12} y2={48} stroke="var(--ink)" strokeWidth={3} />
            <text x={10 + (d / Q) * 580} y={62} textAnchor="middle" fontSize={11} fontFamily="monospace">
              {d}
            </text>
            <text x={10} y={62} fontSize={10}>
              0
            </text>
            <text x={590} y={62} fontSize={10} textAnchor="end">
              {Q - 1}
            </text>
          </svg>
          <div role="status" className={`arcade-sm mt-2 p-3 text-sm font-bold ${out === ct.bit ? 'bg-mint' : 'bg-rose'}`}>
            {t('sb.lwe.result', { b: out ?? 0, sent: ct.bit })} {out === ct.bit ? '' : t('sb.lwe.failed')}
          </div>
        </div>
      )}

      <div>
        <div className="mb-2 text-xs font-bold">{t('sb.lwe.curve')}</div>
        <svg viewBox="0 0 600 160" className="w-full rounded-xl border-2 border-ink bg-card" role="img" aria-label={t('sb.lwe.curve')}>
          {[0, 0.25, 0.5].map((y) => (
            <g key={y}>
              <line x1={40} x2={590} y1={140 - y * 240} y2={140 - y * 240} stroke="var(--line)" />
              <text x={34} y={144 - y * 240} fontSize={10} textAnchor="end">
                {Math.round(y * 100)}%
              </text>
            </g>
          ))}
          <polyline points={curve.map((f, b) => `${40 + (b / 24) * 550},${140 - f * 240}`).join(' ')} fill="none" stroke="var(--rose-ink)" strokeWidth={3} />
          <line x1={40 + (B / 24) * 550} x2={40 + (B / 24) * 550} y1={10} y2={140} stroke="var(--ink)" strokeDasharray="4 3" />
          <text x={40 + (B / 24) * 550 + 4} y={22} fontSize={11} fontWeight={700}>
            ±{B}: {Math.round(curve[B] * 100)}%
          </text>
          <text x={590} y={155} fontSize={10} textAnchor="end">
            {t('sb.lwe.noise')}
          </text>
        </svg>
      </div>
    </div>
  );
}
