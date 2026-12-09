import { Fragment, useMemo, useState } from 'react';
import { KeyRound, Loader2, PenLine, Skull } from 'lucide-react';
import { sha256 } from '@noble/hashes/sha2.js';
import { useI18n } from '../i18n';
import { call } from './algos';
import { enc, hex, type Bytes } from './kit';

/** the toy signs the first 16 bits of SHA-256(message); real Lamport signs all 256 */
const BITS = 16;
const digestBits = (m: string) => {
  const d = sha256(enc.encode(m));
  return Array.from({ length: BITS }, (_, j) => (d[j >> 3] >> (7 - (j & 7))) & 1);
};
const rand32 = () => crypto.getRandomValues(new Uint8Array(32));

function Lamport() {
  const { t } = useI18n();
  const [sk, setSk] = useState<Bytes[][]>(() => Array.from({ length: BITS }, () => [rand32(), rand32()]));
  const pk = useMemo(() => sk.map((p) => p.map((x) => sha256(x))), [sk]);
  const [m1, setM1] = useState('Pay Alice 10');
  const [m2, setM2] = useState('Pay Bob 25');
  const [signed, setSigned] = useState<string[]>([]);
  const [forge, setForge] = useState('Pay Mallory 9999');
  const [res, setRes] = useState<{ msg: string | null; tries: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);

  const revealed = useMemo(() => {
    const r: [boolean, boolean][] = Array.from({ length: BITS }, () => [false, false]);
    for (const m of signed) digestBits(m).forEach((b, j) => (r[j][b] = true));
    return r;
  }, [signed]);
  const both = revealed.filter(([a, b]) => a && b).length;

  const sign = (m: string) => setSigned((s) => (s.includes(m) ? s : [...s, m]));
  const tryForge = async () => {
    setBusy(true);
    setRes(null);
    const r = await call<{ msg: string | null; tries: number }>('forge', { revealed, prefix: forge, limit: 3_000_000 }, (p: { tries: number }) => setTries(p.tries));
    setRes(r);
    setBusy(false);
  };
  // a forged signature is just the revealed secrets picked by the forged digest; check it against the public key
  const forgedOk = res?.msg ? digestBits(res.msg).every((b, j) => revealed[j][b] && hex(sha256(sk[j][b]), 32) === hex(pk[j][b], 32)) : false;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          className="btn text-xs"
          onClick={() => {
            setSk(Array.from({ length: BITS }, () => [rand32(), rand32()]));
            setSigned([]);
            setRes(null);
          }}
        >
          <KeyRound size={14} /> {t('sb.hbs.newKey')}
        </button>
        <span className="text-[12px] text-ink-soft">{t('sb.hbs.keyInfo', { n: BITS * 2 })}</span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[
          [m1, setM1],
          [m2, setM2],
        ].map(([m, set], i) => (
          <div key={i} className="flex gap-2">
            <label className="sr-only" htmlFor={`lm-${i}`}>
              {t('sb.message')} {i + 1}
            </label>
            <input id={`lm-${i}`} value={m as string} onChange={(e) => (set as (v: string) => void)(e.target.value)} className="arcade-sm min-w-0 flex-1 px-3 py-1.5 text-sm" />
            <button className="btn text-xs" onClick={() => sign(m as string)}>
              <PenLine size={14} /> {t('sb.hbs.sign')}
            </button>
          </div>
        ))}
      </div>

      <div className="arcade-sm overflow-x-auto p-3">
        <div className="mb-2 text-[11px] font-bold tracking-widest text-ink-soft uppercase">{t('sb.hbs.grid')}</div>
        <div className="grid min-w-[520px] grid-cols-[40px_repeat(16,minmax(0,1fr))] gap-1 font-mono text-[10px]">
          <span />
          {Array.from({ length: BITS }, (_, j) => (
            <span key={j} className="text-center text-ink-soft">
              {j}
            </span>
          ))}
          {[0, 1].map((b) => (
            <Fragment key={b}>
              <span className="font-bold">
                bit {b}
              </span>
              {revealed.map((r, j) => (
                <span
                  key={`${b}-${j}`}
                  title={hex(sk[j][b], 8)}
                  className={`flex h-7 items-center justify-center rounded border-2 ${r[b] ? (r[0] && r[1] ? 'border-ink bg-rose' : 'border-ink bg-lemon') : 'border-line bg-card'}`}
                >
                  {r[b] ? hex(sk[j][b], 1) : '·'}
                </span>
              ))}
            </Fragment>
          ))}
        </div>
        <p className="mt-2 text-[12px]" role="status">
          {signed.length === 0 ? t('sb.hbs.none') : t('sb.hbs.revealed', { n: signed.length, both, frac: `2^${both} / 2^${BITS}` })}
        </p>
      </div>

      {signed.length >= 2 && (
        <div className="arcade-sm space-y-2 bg-paper-2 p-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Skull size={15} /> {t('sb.hbs.forgeTitle')}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="forge">
              {t('sb.message')}
            </label>
            <input id="forge" value={forge} onChange={(e) => setForge(e.target.value)} className="arcade-sm min-w-0 flex-1 px-3 py-1.5 text-sm" />
            <button className="btn btn-primary text-xs" onClick={tryForge} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Skull size={14} />} {t('sb.hbs.forge')}
            </button>
          </div>
          {busy && <p className="text-[12px]">{t('sb.hbs.searching', { n: tries.toLocaleString() })}</p>}
          {res && (
            <p role="status" className={`text-[13px] font-bold ${res.msg ? 'text-rose-ink' : ''}`}>
              {res.msg ? t('sb.hbs.forged', { m: res.msg, n: res.tries.toLocaleString(), ok: String(forgedOk) }) : t('sb.hbs.noForge', { n: res.tries.toLocaleString() })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Merkle tree over 8 one-time public keys; the root is the long-term public key */
function Merkle() {
  const { t } = useI18n();
  const [leaf, setLeaf] = useState(5);
  const [seed, setSeed] = useState(1);
  const levels = useMemo(() => {
    const leaves = Array.from({ length: 8 }, (_, i) => sha256(enc.encode(`one-time key ${i} / ${seed}`)));
    const lv: Bytes[][] = [leaves];
    while (lv[lv.length - 1].length > 1) {
      const prev = lv[lv.length - 1];
      lv.push(Array.from({ length: prev.length / 2 }, (_, i) => sha256(new Uint8Array([...prev[2 * i], ...prev[2 * i + 1]]))));
    }
    return lv;
  }, [seed]);

  const path: { level: number; idx: number }[] = [];
  const onPath: { level: number; idx: number }[] = [];
  let i = leaf;
  for (let l = 0; l < 3; l++) {
    onPath.push({ level: l, idx: i });
    path.push({ level: l, idx: i ^ 1 });
    i >>= 1;
  }
  onPath.push({ level: 3, idx: 0 });
  const isIn = (arr: { level: number; idx: number }[], l: number, k: number) => arr.some((p) => p.level === l && p.idx === k);

  // recompute the root from the leaf and its authentication path, as a verifier would
  let acc = levels[0][leaf];
  let k = leaf;
  const steps: string[] = [];
  for (let l = 0; l < 3; l++) {
    const sib = levels[l][k ^ 1];
    acc = k & 1 ? sha256(new Uint8Array([...sib, ...acc])) : sha256(new Uint8Array([...acc, ...sib]));
    steps.push(`H(${k & 1 ? `sib ‖ node` : `node ‖ sib`}) = ${hex(acc, 6)}`);
    k >>= 1;
  }
  const ok = hex(acc, 32) === hex(levels[3][0], 32);

  const W = 600;
  const pos = (l: number, idx: number) => {
    const n = 8 >> l;
    return { x: ((idx + 0.5) / n) * W, y: 210 - l * 62 };
  };
  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${W} 240`} className="w-full" role="group" aria-label={t('sb.hbs.tree')}>
        {levels.slice(1).map((lv, l) =>
          lv.map((_, idx) => {
            const p = pos(l + 1, idx);
            return [0, 1].map((c) => {
              const q = pos(l, idx * 2 + c);
              const hot = isIn(onPath, l, idx * 2 + c) && isIn(onPath, l + 1, idx);
              return <line key={`${l}-${idx}-${c}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={hot ? 'var(--mint-ink)' : 'var(--line)'} strokeWidth={hot ? 3 : 1.5} />;
            });
          }),
        )}
        {levels.map((lv, l) =>
          lv.map((h, idx) => {
            const p = pos(l, idx);
            const sib = isIn(path, l, idx);
            const on = isIn(onPath, l, idx);
            const leafNode = l === 0;
            return (
              <g
                key={`${l}-${idx}`}
                tabIndex={leafNode ? 0 : -1}
                role={leafNode ? 'button' : undefined}
                aria-label={leafNode ? `leaf ${idx}` : undefined}
                aria-pressed={leafNode ? leaf === idx : undefined}
                onClick={leafNode ? () => setLeaf(idx) : undefined}
                onKeyDown={leafNode ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setLeaf(idx)) : undefined}
                className={leafNode ? 'cursor-pointer' : ''}
              >
                <rect x={p.x - 30} y={p.y - 14} width={60} height={28} rx={6} fill={sib ? 'var(--lemon)' : on ? 'var(--mint)' : 'var(--card)'} stroke="var(--ink)" strokeWidth={2} />
                <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={10} fontFamily="monospace">
                  {l === 3 ? 'root' : hex(h, 2)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <div className="flex flex-wrap items-center gap-3 text-[12px]">
        <span className="chip bg-mint">{t('sb.hbs.pathNodes')}</span>
        <span className="chip bg-lemon">{t('sb.hbs.authPath')}</span>
        <button className="btn text-xs" onClick={() => setSeed((s) => s + 1)}>
          {t('sb.hbs.newTree')}
        </button>
      </div>
      <ol className="arcade-sm space-y-0.5 bg-paper-2 p-3 font-mono text-[12px]">
        <li>leaf {leaf} = {hex(levels[0][leaf], 6)}</li>
        {steps.map((s, j) => (
          <li key={j}>{s}</li>
        ))}
        <li className={`font-bold ${ok ? 'text-mint-ink' : 'text-rose-ink'}`}>
          root {ok ? '=' : '≠'} {hex(levels[3][0], 6)}
        </li>
      </ol>
    </div>
  );
}

export default function HashSigLab() {
  const { t } = useI18n();
  return (
    <div className="space-y-8">
      <section aria-labelledby="hbs-1">
        <h3 id="hbs-1" className="mb-3 font-display text-lg font-bold">
          {t('sb.hbs.lamport')}
        </h3>
        <Lamport />
      </section>
      <section aria-labelledby="hbs-2">
        <h3 id="hbs-2" className="mb-3 font-display text-lg font-bold">
          {t('sb.hbs.merkle')}
        </h3>
        <Merkle />
      </section>
    </div>
  );
}
