import { useState } from 'react';
import { KeyRound, Loader2, Lock, Unlock, Zap } from 'lucide-react';
import { useI18n } from '../i18n';
import { call, type KemId } from './algos';
import { Bars, ByteStrip, Out, Range, Seg, fmtMs, hex, same, type Bytes } from './kit';

const LEVELS = ['ML-KEM-512', 'ML-KEM-768', 'ML-KEM-1024'] as const;

interface State {
  pk?: Bytes;
  sk?: Bytes;
  ct?: Bytes;
  ssBob?: Bytes;
  ssAlice?: Bytes;
  bad?: Bytes;
  ssBad?: Bytes;
  t: Record<string, number>;
}

export default function KemLab() {
  const { t } = useI18n();
  const [alg, setAlg] = useState<KemId>('ML-KEM-768');
  const [s, setS] = useState<State>({ t: {} });
  const [busy, setBusy] = useState(false);
  const [pos, setPos] = useState(0);
  const [bit, setBit] = useState(0);

  const step = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  const keygen = () =>
    step(async () => {
      const r = await call<{ pk: Bytes; sk: Bytes; ms: number }>('kemKeygen', { alg });
      setS({ pk: r.pk, sk: r.sk, t: { keygen: r.ms } });
    });
  const encaps = () =>
    step(async () => {
      const r = await call<{ ct: Bytes; ss: Bytes; ms: number }>('kemEncaps', { alg, pk: s.pk });
      setS((p) => ({ ...p, ct: r.ct, ssBob: r.ss, ssAlice: undefined, bad: undefined, ssBad: undefined, t: { ...p.t, encaps: r.ms } }));
    });
  const decaps = () =>
    step(async () => {
      const r = await call<{ ss: Bytes; ms: number }>('kemDecaps', { alg, ct: s.ct, sk: s.sk });
      setS((p) => ({ ...p, ssAlice: r.ss, t: { ...p.t, decaps: r.ms } }));
    });
  const tamper = () =>
    step(async () => {
      const bad = s.ct!.slice();
      bad[pos] ^= 1 << bit;
      const r = await call<{ ss: Bytes; ms: number }>('kemDecaps', { alg, ct: bad, sk: s.sk });
      setS((p) => ({ ...p, bad, ssBad: r.ss, t: { ...p.t, 'decaps (tampered)': r.ms } }));
    });

  const match = same(s.ssBob, s.ssAlice);
  return (
    <div className="space-y-5">
      <Seg
        label={t('sb.paramSet')}
        value={alg}
        options={LEVELS}
        onChange={(v) => {
          setAlg(v);
          setS({ t: {} });
          setPos(0);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary text-xs" onClick={keygen} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />} 1. KeyGen
        </button>
        <button className="btn text-xs" onClick={encaps} disabled={busy || !s.pk}>
          <Lock size={14} /> 2. Encaps(ek)
        </button>
        <button className="btn text-xs" onClick={decaps} disabled={busy || !s.ct}>
          <Unlock size={14} /> 3. Decaps(c, dk)
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Out label="ek (public)" value={hex(s.pk, 24)} bytes={s.pk?.length}>
          <ByteStrip bytes={s.pk} label="encapsulation key bytes" />
        </Out>
        <Out label="dk (secret)" value={hex(s.sk, 24)} bytes={s.sk?.length}>
          <ByteStrip bytes={s.sk} label="decapsulation key bytes" />
        </Out>
        <Out label="c (ciphertext)" value={hex(s.ct, 24)} bytes={s.ct?.length}>
          <ByteStrip bytes={s.bad ?? s.ct} mark={s.bad ? pos : undefined} label="ciphertext bytes" />
        </Out>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Out label="K (Bob, from Encaps)" value={hex(s.ssBob, 32)} bytes={s.ssBob?.length} />
        <Out label="K (Alice, from Decaps)" value={hex(s.ssAlice, 32)} bytes={s.ssAlice?.length} tone={s.ssAlice ? (match ? 'good' : 'bad') : undefined} />
      </div>

      {s.ssAlice && s.ct && (
        <div className="arcade-sm space-y-3 bg-paper-2 p-4">
          <div className="text-sm font-bold">{t('sb.kem.tamperTitle')}</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Range label={t('sb.kem.byte')} value={pos} min={0} max={s.ct.length - 1} onChange={setPos} />
            <Range label={t('sb.kem.bit')} value={bit} min={0} max={7} onChange={setBit} />
          </div>
          <button className="btn text-xs" onClick={tamper} disabled={busy}>
            <Zap size={14} /> {t('sb.kem.flip')}
          </button>
          {s.ssBad && (
            <Out label="K (Decaps of tampered c)" value={hex(s.ssBad, 32)} bytes={s.ssBad.length} tone="bad">
              <p className="mt-2 text-[12px]">{same(s.ssBad, s.ssBob) ? t('sb.kem.same') : t('sb.kem.differ')}</p>
            </Out>
          )}
        </div>
      )}

      {Object.keys(s.t).length > 0 && (
        <div>
          <div className="mb-2 text-xs font-bold">{t('sb.timing')}</div>
          <Bars rows={Object.entries(s.t).map(([label, value]) => ({ label, value, tint: label.includes('tampered') ? 'bg-rose' : 'bg-sky' }))} unit={fmtMs} />
        </div>
      )}
    </div>
  );
}
