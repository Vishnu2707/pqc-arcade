import { useState } from 'react';
import { Layers, Loader2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n';
import { Out, hex, same, type Bytes } from './kit';

interface R {
  clientShare: Bytes;
  serverShare: Bytes;
  kemSs: Bytes;
  xSs: Bytes;
  ikm: Bytes;
  keyC: Bytes;
  keyS: Bytes;
}

export default function HybridLab() {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<R>();
  const [brokenX, setBrokenX] = useState(false);
  const [brokenK, setBrokenK] = useState(false);

  const run = async () => {
    setBusy(true);
    const [{ ml_kem768 }, { x25519 }, { extract }, { sha256 }] = await Promise.all([
      import('@noble/post-quantum/ml-kem.js'),
      import('@noble/curves/ed25519.js'),
      import('@noble/hashes/hkdf.js'),
      import('@noble/hashes/sha2.js'),
    ]);
    const kem = ml_kem768.keygen();
    const cx = x25519.keygen();
    const clientShare = new Uint8Array([...kem.publicKey, ...cx.publicKey]);
    const { cipherText, sharedSecret: kemS } = ml_kem768.encapsulate(kem.publicKey);
    const sx = x25519.keygen();
    const xS = x25519.getSharedSecret(sx.secretKey, cx.publicKey);
    const serverShare = new Uint8Array([...cipherText, ...sx.publicKey]);
    const kemC = ml_kem768.decapsulate(cipherText, kem.secretKey);
    const xC = x25519.getSharedSecret(cx.secretKey, sx.publicKey);
    const cat = (a: Bytes, b: Bytes) => new Uint8Array([...a, ...b]);
    // TLS 1.3 feeds the concatenated secret into HKDF-Extract as the (EC)DHE input
    const zero = new Uint8Array(32);
    const keyC = extract(sha256, cat(kemC, xC), zero);
    const keyS = extract(sha256, cat(kemS, xS), zero);
    setR({ clientShare, serverShare, kemSs: kemC, xSs: xC, ikm: cat(kemC, xC), keyC, keyS });
    setBusy(false);
  };

  const safe = !(brokenX && brokenK);
  // the attacker sees only the halves they have broken; the rest is 32 unknown bytes
  const unknown = '??'.repeat(16);
  const attackerView = r ? `${brokenK ? hex(r.kemSs, 16) : unknown} ‖ ${brokenX ? hex(r.xSs, 16) : unknown}` : '';
  return (
    <div className="space-y-5">
      <button className="btn btn-primary text-xs" onClick={run} disabled={busy}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />} {t('sb.hybrid.run')}
      </button>
      <div className="grid gap-3 md:grid-cols-2">
        <Out label="ClientHello key_share = ML-KEM ek ‖ X25519 pub" value={hex(r?.clientShare, 32)} bytes={r?.clientShare.length} />
        <Out label="ServerHello key_share = ML-KEM c ‖ X25519 pub" value={hex(r?.serverShare, 32)} bytes={r?.serverShare.length} />
      </div>

      <div className="grid items-stretch gap-3 md:grid-cols-[1fr_1fr_auto_1fr]">
        <Out label="ML-KEM-768 secret (32 B)" value={hex(r?.kemSs, 16)} tone={r ? (brokenK ? 'bad' : 'good') : undefined} />
        <Out label="X25519 secret (32 B)" value={hex(r?.xSs, 16)} tone={r ? (brokenX ? 'bad' : 'good') : undefined} />
        <div className="hidden items-center justify-center font-pixel text-lg md:flex" aria-hidden>
          →
        </div>
        <Out label="HKDF-Extract(0, ML-KEM ‖ X25519)" value={hex(r?.keyC, 16)} tone={r ? (same(r.keyC, r.keyS) ? 'good' : 'bad') : undefined} />
      </div>

      <div className="arcade-sm space-y-3 bg-paper-2 p-4">
        <div className="text-sm font-bold">{t('sb.hybrid.breakTitle')}</div>
        <div className="flex flex-wrap gap-2">
          <button aria-pressed={brokenK} onClick={() => setBrokenK((v) => !v)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${brokenK ? 'border-ink bg-rose' : 'border-line bg-card'}`}>
            {t('sb.hybrid.breakKem')}
          </button>
          <button aria-pressed={brokenX} onClick={() => setBrokenX((v) => !v)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${brokenX ? 'border-ink bg-rose' : 'border-line bg-card'}`}>
            {t('sb.hybrid.breakX')}
          </button>
        </div>
        {r && (brokenK || brokenX) && (
          <>
            <Out label={t('sb.hybrid.attacker')} value={attackerView} tone={safe ? 'good' : 'bad'} />
            {!safe && <Out label={t('sb.hybrid.attackerKey')} value={hex(r.keyC, 16)} tone="bad" />}
            <p role="status" className="flex items-start gap-2 text-[13px]">
              {safe ? <ShieldCheck size={16} className="mt-0.5 shrink-0" /> : <ShieldAlert size={16} className="mt-0.5 shrink-0" />}
              {safe ? t('sb.hybrid.stillSafe') : t('sb.hybrid.bothBroken')}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
