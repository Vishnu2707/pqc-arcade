import { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, PenLine, XCircle, Zap } from 'lucide-react';
import { useI18n } from '../i18n';
import { call, type SigId } from './algos';
import { Bars, ByteStrip, Out, Seg, enc, fmtMs, hex, type Bytes } from './kit';

const ALGS: { v: SigId; label: string }[] = [
  { v: 'ML-DSA-44', label: 'ML-DSA-44' },
  { v: 'ML-DSA-65', label: 'ML-DSA-65' },
  { v: 'ML-DSA-87', label: 'ML-DSA-87' },
  { v: 'SLH-DSA-SHA2-128f', label: 'SLH-DSA-128f' },
  { v: 'SLH-DSA-SHA2-128s', label: 'SLH-DSA-128s' },
  { v: 'Falcon-512', label: 'Falcon-512 (Round 3)' },
  { v: 'Ed25519', label: 'Ed25519' },
];

interface Run {
  pk?: Bytes;
  sk?: Bytes;
  sig?: Bytes;
  signed?: string;
  verdict?: { ok: boolean; what: 'as-is' | 'message' | 'signature' };
  t: Record<string, number>;
}
type Seen = Record<string, { pk: number; sig: number; sign: number; verify?: number }>;

export default function SigLab() {
  const { t } = useI18n();
  const [alg, setAlg] = useState<SigId>('ML-DSA-65');
  const [msg, setMsg] = useState('Release 4.2.0 firmware, build 1187');
  const [r, setR] = useState<Run>({ t: {} });
  const [busy, setBusy] = useState('');
  const [seen, setSeen] = useState<Seen>({});

  const go = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    try {
      await fn();
    } finally {
      setBusy('');
    }
  };
  const keygen = () =>
    go('keygen', async () => {
      const k = await call<{ pk: Bytes; sk: Bytes; ms: number }>('sigKeygen', { alg });
      setR({ pk: k.pk, sk: k.sk, t: { keygen: k.ms } });
    });
  const sign = () =>
    go('sign', async () => {
      const s = await call<{ sig: Bytes; ms: number }>('sigSign', { alg, sk: r.sk, msg: enc.encode(msg) });
      setR((p) => ({ ...p, sig: s.sig, signed: msg, verdict: undefined, t: { ...p.t, sign: s.ms } }));
      setSeen((x) => ({ ...x, [alg]: { pk: r.pk!.length, sig: s.sig.length, sign: s.ms, verify: x[alg]?.verify } }));
    });
  const verify = (what: 'as-is' | 'message' | 'signature') =>
    go('verify', async () => {
      let sig = r.sig!;
      if (what === 'signature') {
        sig = sig.slice();
        sig[Math.floor(sig.length / 3)] ^= 0x04;
      }
      const m = what === 'message' ? `${r.signed}!` : msg;
      const v = await call<{ ok: boolean; ms: number }>('sigVerify', { alg, sig, msg: enc.encode(m), pk: r.pk });
      setR((p) => ({ ...p, verdict: { ok: v.ok, what }, t: { ...p.t, verify: v.ms } }));
      if (what === 'as-is') setSeen((x) => (x[alg] ? { ...x, [alg]: { ...x[alg], verify: v.ms } } : x));
    });

  const seenRows = Object.entries(seen);
  return (
    <div className="space-y-5">
      <Seg
        label={t('sb.algorithm')}
        value={alg}
        options={ALGS}
        onChange={(v) => {
          setAlg(v);
          setR({ t: {} });
        }}
      />
      <label className="block text-xs font-bold">
        {t('sb.message')}
        <input value={msg} onChange={(e) => setMsg(e.target.value)} className="arcade-sm mt-1 block w-full px-3 py-2 text-sm font-normal" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary text-xs" onClick={keygen} disabled={!!busy}>
          {busy === 'keygen' ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />} 1. KeyGen
        </button>
        <button className="btn text-xs" onClick={sign} disabled={!!busy || !r.sk}>
          {busy === 'sign' ? <Loader2 size={14} className="animate-spin" /> : <PenLine size={14} />} 2. Sign
        </button>
        <button className="btn text-xs" onClick={() => verify('as-is')} disabled={!!busy || !r.sig}>
          <CheckCircle2 size={14} /> 3. Verify
        </button>
        <button className="btn text-xs" onClick={() => verify('message')} disabled={!!busy || !r.sig}>
          <Zap size={14} /> {t('sb.sig.tamperMsg')}
        </button>
        <button className="btn text-xs" onClick={() => verify('signature')} disabled={!!busy || !r.sig}>
          <Zap size={14} /> {t('sb.sig.tamperSig')}
        </button>
      </div>
      {busy && alg === 'SLH-DSA-SHA2-128s' && <p className="text-[12px] text-ink-soft">{t('sb.sig.slow')}</p>}

      <div className="grid gap-3 md:grid-cols-3">
        <Out label="public key" value={hex(r.pk, 24)} bytes={r.pk?.length}>
          <ByteStrip bytes={r.pk} label="public key bytes" />
        </Out>
        <Out label="secret key" value={hex(r.sk, 24)} bytes={r.sk?.length}>
          <ByteStrip bytes={r.sk} label="secret key bytes" />
        </Out>
        <Out label="signature" value={hex(r.sig, 24)} bytes={r.sig?.length}>
          <ByteStrip bytes={r.sig} label="signature bytes" />
        </Out>
      </div>
      {r.verdict && (
        <div role="status" className={`arcade-sm flex items-center gap-2 p-3 text-sm font-bold ${r.verdict.ok ? 'bg-mint' : 'bg-rose'}`}>
          {r.verdict.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          verify = {String(r.verdict.ok)} · {t(`sb.sig.case.${r.verdict.what}`)}
        </div>
      )}

      {seenRows.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <div className="mb-2 text-xs font-bold">{t('sb.sig.sizes')}</div>
            <Bars rows={seenRows.map(([k, v]) => ({ label: k, value: v.sig, tint: k.startsWith('SLH') ? 'bg-peach' : k.startsWith('ML') ? 'bg-mint' : 'bg-sky' }))} unit={(v) => `${v.toLocaleString()} B`} />
          </div>
          <div>
            <div className="mb-2 text-xs font-bold">{t('sb.sig.signTime')}</div>
            <Bars log rows={seenRows.map(([k, v]) => ({ label: k, value: v.sign, tint: 'bg-lemon' }))} unit={fmtMs} />
          </div>
        </div>
      )}
      {seenRows.length > 0 && seenRows.length < 3 && <p className="text-[12px] text-ink-soft">{t('sb.sig.compareHint')}</p>}
    </div>
  );
}
