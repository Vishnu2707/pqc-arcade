import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, FlaskConical, KeyRound, Loader2, PenLine, Shuffle, TreePine, X, Hash, Layers } from 'lucide-react';
import { useI18n } from '../i18n';
import { SectionTitle } from '../components/ui';

type Bytes = Uint8Array;
const hex = (b?: Bytes, n = 48) => (b ? Array.from(b.slice(0, n), (x) => x.toString(16).padStart(2, '0')).join('') + (b.length > n ? '…' : '') : '');
const enc = new TextEncoder();
const now = () => performance.now();
const nextFrame = () => new Promise((r) => setTimeout(r, 30));

function Out({ label, value, bytes, tone }: { label: string; value?: string; bytes?: number; tone?: 'good' | 'bad' }) {
  return (
    <div className={`arcade-sm p-3 ${tone === 'good' ? 'bg-mint' : tone === 'bad' ? 'bg-rose' : ''}`}>
      <div className="mb-1 flex justify-between text-[10px] font-bold tracking-widest text-ink-soft uppercase">
        <span>{label}</span>
        {bytes !== undefined && <span>{bytes.toLocaleString()} bytes</span>}
      </div>
      <div className="font-mono text-[12px] break-all">{value || '—'}</div>
    </div>
  );
}

function Timing({ items }: { items: [string, number | undefined][] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(([k, v]) => (
        <span key={k} className="chip bg-lemon">
          {k}: {v === undefined ? '—' : `${v.toFixed(1)} ms`}
        </span>
      ))}
    </div>
  );
}

function KemLab() {
  const [level, setLevel] = useState<'512' | '768' | '1024'>('768');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<{ pk?: Bytes; sk?: Bytes; ct?: Bytes; ss1?: Bytes; ss2?: Bytes; t: Record<string, number>; tampered?: boolean }>({ t: {} });
  const run = async (tamper = false) => {
    setBusy(true);
    await nextFrame();
    const m = await import('@noble/post-quantum/ml-kem.js');
    const kem = level === '512' ? m.ml_kem512 : level === '768' ? m.ml_kem768 : m.ml_kem1024;
    let t0 = now();
    const { publicKey, secretKey } = kem.keygen();
    const tk = now() - t0;
    t0 = now();
    const { cipherText, sharedSecret } = kem.encapsulate(publicKey);
    const te = now() - t0;
    const ct = tamper ? cipherText.map((b, i) => (i === 7 ? b ^ 1 : b)) : cipherText;
    t0 = now();
    const ss2 = kem.decapsulate(ct, secretKey);
    const td = now() - t0;
    setR({ pk: publicKey, sk: secretKey, ct, ss1: sharedSecret, ss2, t: { keygen: tk, encaps: te, decaps: td }, tampered: tamper });
    setBusy(false);
  };
  const match = r.ss1 && r.ss2 && hex(r.ss1, 32) === hex(r.ss2, 32);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">FIPS 203 ML-KEM via the audited noble-post-quantum library. Generate keys, encapsulate a secret, decapsulate it, or flip one bit of the ciphertext to see implicit rejection.</p>
      <div className="flex flex-wrap items-center gap-2">
        {(['512', '768', '1024'] as const).map((l) => (
          <button key={l} onClick={() => setLevel(l)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${level === l ? 'border-ink bg-mint' : 'border-line'}`}>
            ML-KEM-{l}
          </button>
        ))}
        <button className="btn btn-primary ml-auto text-xs" onClick={() => run(false)} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />} Run exchange
        </button>
        <button className="btn text-xs" onClick={() => run(true)} disabled={busy}>
          <Shuffle size={14} /> Tamper ciphertext
        </button>
      </div>
      <Timing items={[['keygen', r.t.keygen], ['encaps', r.t.encaps], ['decaps', r.t.decaps]]} />
      <div className="grid gap-3 md:grid-cols-2">
        <Out label="Alice · encapsulation key (public)" value={hex(r.pk)} bytes={r.pk?.length} />
        <Out label="Alice · decapsulation key (private)" value={hex(r.sk)} bytes={r.sk?.length} />
        <Out label={`Bob → Alice · ciphertext${r.tampered ? ' (1 bit flipped)' : ''}`} value={hex(r.ct)} bytes={r.ct?.length} />
        <div />
        <Out label="Bob · shared secret" value={hex(r.ss1, 32)} bytes={r.ss1?.length} />
        <Out label="Alice · shared secret" value={hex(r.ss2, 32)} bytes={r.ss2?.length} tone={r.ss2 ? (match ? 'good' : 'bad') : undefined} />
      </div>
      {r.ss2 && (
        <div className={`flex items-center gap-2 text-sm font-bold ${match ? 'text-mint-ink' : 'text-rose-ink'}`}>
          {match ? <Check size={16} /> : <X size={16} />}
          {match ? 'Secrets match. Feed them into HKDF and start AES-GCM.' : 'Secrets differ. ML-KEM returned a pseudo-random value instead of an error (implicit rejection).'}
        </div>
      )}
    </div>
  );
}

function SigLab({ family }: { family: 'ml-dsa' | 'slh-dsa' }) {
  const opts = family === 'ml-dsa' ? ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'] : ['SLH-DSA-SHA2-128f', 'SLH-DSA-SHA2-128s', 'SLH-DSA-SHAKE-128f'];
  const [alg, setAlg] = useState(opts[family === 'ml-dsa' ? 1 : 0]);
  const [msg, setMsg] = useState('Ship firmware v2.1.0');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<{ pk?: Bytes; sk?: Bytes; sig?: Bytes; signedMsg?: string; t: Record<string, number> }>({ t: {} });
  const [verify, setVerify] = useState<{ ok: boolean; ms: number } | null>(null);
  useEffect(() => {
    setR({ t: {} });
    setVerify(null);
  }, [alg]);
  const getImpl = async () => {
    if (family === 'ml-dsa') {
      const m = await import('@noble/post-quantum/ml-dsa.js');
      return alg === 'ML-DSA-44' ? m.ml_dsa44 : alg === 'ML-DSA-65' ? m.ml_dsa65 : m.ml_dsa87;
    }
    const m = await import('@noble/post-quantum/slh-dsa.js');
    return alg === 'SLH-DSA-SHA2-128f' ? m.slh_dsa_sha2_128f : alg === 'SLH-DSA-SHA2-128s' ? m.slh_dsa_sha2_128s : m.slh_dsa_shake_128f;
  };
  const sign = async () => {
    setBusy(true);
    setVerify(null);
    await nextFrame();
    const impl = await getImpl();
    let t0 = now();
    const { publicKey, secretKey } = impl.keygen();
    const tk = now() - t0;
    t0 = now();
    const sig = impl.sign(enc.encode(msg), secretKey);
    const ts = now() - t0;
    setR({ pk: publicKey, sk: secretKey, sig, signedMsg: msg, t: { keygen: tk, sign: ts } });
    setBusy(false);
  };
  const doVerify = async () => {
    if (!r.sig || !r.pk) return;
    const impl = await getImpl();
    const t0 = now();
    const ok = impl.verify(r.sig, enc.encode(msg), r.pk);
    setVerify({ ok, ms: now() - t0 });
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        {family === 'ml-dsa'
          ? 'FIPS 204 ML-DSA. Sign a message, then edit it and verify again: any change breaks the signature.'
          : 'FIPS 205 SLH-DSA, built only from hash functions. Notice the tiny public key, the large signature and the slower signing ("s" variants are smaller but much slower).'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {opts.map((o) => (
          <button key={o} onClick={() => setAlg(o)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${alg === o ? 'border-ink bg-mint' : 'border-line'}`}>
            {o}
          </button>
        ))}
      </div>
      <label className="block text-xs font-bold">
        Message
        <input value={msg} onChange={(e) => setMsg(e.target.value)} className="arcade-sm mt-1 block w-full px-3 py-2 text-sm font-normal" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary text-xs" onClick={sign} disabled={busy}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <PenLine size={14} />} Generate keys and sign
        </button>
        <button className="btn text-xs" onClick={doVerify} disabled={!r.sig || busy}>
          <Check size={14} /> Verify current message
        </button>
      </div>
      <Timing items={[['keygen', r.t.keygen], ['sign', r.t.sign], ['verify', verify?.ms]]} />
      <div className="grid gap-3 md:grid-cols-2">
        <Out label="public key" value={hex(r.pk)} bytes={r.pk?.length} />
        <Out label="private key" value={hex(r.sk)} bytes={r.sk?.length} />
        <Out label={`signature over "${r.signedMsg ?? ''}"`} value={hex(r.sig, 96)} bytes={r.sig?.length} />
        {verify && (
          <Out
            label="verification"
            value={verify.ok ? 'VALID: message unchanged and signed by this key' : 'INVALID: message or signature does not match'}
            tone={verify.ok ? 'good' : 'bad'}
          />
        )}
      </div>
    </div>
  );
}

function HybridLab() {
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Record<string, Bytes | undefined>>({});
  const run = async () => {
    setBusy(true);
    await nextFrame();
    const [{ ml_kem768 }, { x25519 }, { hkdf }, { sha256 }] = await Promise.all([
      import('@noble/post-quantum/ml-kem.js'),
      import('@noble/curves/ed25519.js'),
      import('@noble/hashes/hkdf.js'),
      import('@noble/hashes/sha2.js'),
    ]);
    // client
    const kemKeys = ml_kem768.keygen();
    const cX = x25519.utils.randomSecretKey();
    const cXpub = x25519.getPublicKey(cX);
    const clientShare = new Uint8Array([...kemKeys.publicKey, ...cXpub]);
    // server
    const { cipherText, sharedSecret: kemSsS } = ml_kem768.encapsulate(kemKeys.publicKey);
    const sX = x25519.utils.randomSecretKey();
    const sXpub = x25519.getPublicKey(sX);
    const xSsS = x25519.getSharedSecret(sX, cXpub);
    const serverShare = new Uint8Array([...cipherText, ...sXpub]);
    // client finishes
    const kemSsC = ml_kem768.decapsulate(cipherText, kemKeys.secretKey);
    const xSsC = x25519.getSharedSecret(cX, sXpub);
    const combinedC = new Uint8Array([...kemSsC, ...xSsC]);
    const combinedS = new Uint8Array([...kemSsS, ...xSsS]);
    const info = enc.encode('pqc-arcade demo');
    const keyC = hkdf(sha256, combinedC, undefined, info, 32);
    const keyS = hkdf(sha256, combinedS, undefined, info, 32);
    setR({ clientShare, serverShare, kemSsC, xSsC, combinedC, keyC, keyS });
    setBusy(false);
  };
  const ok = r.keyC && r.keyS && hex(r.keyC, 32) === hex(r.keyS, 32);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        A simplified X25519MLKEM768 exchange, laid out the way TLS 1.3 sends it: ML-KEM bytes first, then X25519. Both secrets are concatenated and passed through HKDF. (Real TLS feeds them into its own key schedule along with the transcript.)
      </p>
      <button className="btn btn-primary text-xs" onClick={run} disabled={busy}>
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />} Run hybrid handshake
      </button>
      <div className="grid gap-3 md:grid-cols-2">
        <Out label="ClientHello key_share (ML-KEM ek ‖ X25519)" value={hex(r.clientShare)} bytes={r.clientShare?.length} />
        <Out label="ServerHello key_share (ML-KEM ct ‖ X25519)" value={hex(r.serverShare)} bytes={r.serverShare?.length} />
        <Out label="ML-KEM shared secret" value={hex(r.kemSsC, 32)} bytes={r.kemSsC?.length} />
        <Out label="X25519 shared secret" value={hex(r.xSsC, 32)} bytes={r.xSsC?.length} />
        <Out label="combined input (ML-KEM ‖ X25519)" value={hex(r.combinedC, 64)} bytes={r.combinedC?.length} />
        <Out label="derived session key (both sides)" value={hex(r.keyC, 32)} bytes={r.keyC?.length} tone={r.keyC ? (ok ? 'good' : 'bad') : undefined} />
      </div>
    </div>
  );
}

function HashLab() {
  const [a, setA] = useState('post-quantum');
  const [b, setB] = useState('post-quantun');
  const [algo, setAlgo] = useState<'SHA-256' | 'SHA3-256' | 'SHAKE256'>('SHA-256');
  const [res, setRes] = useState<{ da?: Bytes; db?: Bytes }>({});
  useEffect(() => {
    let live = true;
    (async () => {
      const [{ sha256 }, { sha3_256, shake256 }] = await Promise.all([import('@noble/hashes/sha2.js'), import('@noble/hashes/sha3.js')]);
      const f = (x: string) => (algo === 'SHA-256' ? sha256(enc.encode(x)) : algo === 'SHA3-256' ? sha3_256(enc.encode(x)) : shake256(enc.encode(x), { dkLen: 32 }));
      if (live) setRes({ da: f(a), db: f(b) });
    })();
    return () => {
      live = false;
    };
  }, [a, b, algo]);
  const diff = useMemo(() => {
    if (!res.da || !res.db) return 0;
    let n = 0;
    for (let i = 0; i < res.da.length; i++) {
      let x = res.da[i] ^ res.db[i];
      while (x) {
        n += x & 1;
        x >>= 1;
      }
    }
    return n;
  }, [res]);
  const bits = (d?: Bytes) => (d ? Array.from(d).flatMap((x) => Array.from({ length: 8 }, (_, i) => (x >> (7 - i)) & 1)) : []);
  const ba = bits(res.da);
  const bb = bits(res.db);
  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">Type two inputs that differ slightly and watch the avalanche. SHA-3 and SHAKE are used inside ML-KEM, ML-DSA and SLH-DSA.</p>
      <div className="flex flex-wrap gap-2">
        {(['SHA-256', 'SHA3-256', 'SHAKE256'] as const).map((o) => (
          <button key={o} onClick={() => setAlgo(o)} className={`rounded-lg border-2 px-3 py-1 text-xs font-bold ${algo === o ? 'border-ink bg-mint' : 'border-line'}`}>
            {o}
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          [a, setA, res.da, ba] as const,
          [b, setB, res.db, bb] as const,
        ].map(([v, set, d, bitsArr], k) => (
          <div key={k} className="space-y-2">
            <input value={v} onChange={(e) => set(e.target.value)} className="arcade-sm block w-full px-3 py-2 text-sm" />
            <Out label={`${algo} digest`} value={hex(d, 32)} bytes={d?.length} />
            <div className="grid grid-cols-[repeat(32,minmax(0,1fr))] gap-[2px]">
              {bitsArr.map((bit, i) => (
                <div key={i} className={`aspect-square rounded-[2px] border border-ink/40 ${k === 1 && ba[i] !== bit ? 'bg-[#d64545]' : bit ? 'bg-ink' : 'bg-card'}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="chip bg-lemon">
        {diff} of 256 bits differ ({Math.round((diff / 256) * 100)}%)
      </div>
    </div>
  );
}

const TABS = [
  { id: 'kem', label: 'ML-KEM', icon: KeyRound, el: <KemLab /> },
  { id: 'dsa', label: 'ML-DSA', icon: PenLine, el: <SigLab family="ml-dsa" /> },
  { id: 'slh', label: 'SLH-DSA', icon: TreePine, el: <SigLab family="slh-dsa" /> },
  { id: 'hybrid', label: 'Hybrid TLS', icon: Layers, el: <HybridLab /> },
  { id: 'hash', label: 'Hash lab', icon: Hash, el: <HashLab /> },
];

export default function Sandbox() {
  const { t } = useI18n();
  const { tool } = useParams();
  const navTo = useNavigate();
  const cur = TABS.find((x) => x.id === tool) ?? TABS[0];
  const tab = cur.id;
  const setTab = (id: string) => navTo(`/sandbox/${id}`, { replace: true });
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SectionTitle kicker="noble-post-quantum · FIPS 203 / 204 / 205" title={t('sb.title')} sub={t('sb.sub')} />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((x) => (
          <button key={x.id} onClick={() => setTab(x.id)} className={`flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-sm font-bold ${tab === x.id ? 'border-ink bg-sky shadow-[3px_3px_0_var(--shadow)]' : 'border-line'}`}>
            <x.icon size={15} /> {x.label}
          </button>
        ))}
      </div>
      <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="arcade p-6">
        <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-bold">
          <FlaskConical size={18} /> {cur.label}
        </h2>
        {cur.el}
      </motion.div>
      <p className="mt-4 text-[11px] text-ink-soft">
        For learning only. This runs a well-reviewed JavaScript implementation in your browser; production systems should use their platform’s vetted crypto library and standard protocols.
      </p>
    </div>
  );
}
