import { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n';
import { Range, Seg } from './kit';

/** key share bytes sent by client and server (FIPS 203 sizes plus the classical share) */
const KX = {
  X25519: [32, 32],
  'P-256': [65, 65],
  X25519MLKEM768: [1216, 1120],
  SecP256r1MLKEM768: [1249, 1153],
  'ML-KEM-768': [1184, 1088],
  'ML-KEM-1024': [1568, 1568],
} as const;
/** public key and signature bytes; ECDSA signatures are DER and vary slightly */
const SIG = {
  'ECDSA P-256': [65, 72],
  Ed25519: [32, 64],
  'RSA-2048': [270, 256],
  'ML-DSA-44': [1312, 2420],
  'ML-DSA-65': [1952, 3309],
  'ML-DSA-87': [2592, 4627],
  'SLH-DSA-128s': [32, 7856],
  'SLH-DSA-128f': [32, 17088],
  'Falcon-512': [897, 666],
} as const;
type Kx = keyof typeof KX;
type Sig = keyof typeof SIG;

// rough fixed costs for everything that is not keys or signatures
const CH_BASE = 250;
const SH_BASE = 90;
const EE = 20;
const CERT_BASE = 350; // names, validity, extensions per certificate
const SCT = 47 + SIG['ECDSA P-256'][1];
const FIN = 36;

export default function HandshakeLab() {
  const { t } = useI18n();
  const [kx, setKx] = useState<Kx>('X25519MLKEM768');
  const [leaf, setLeaf] = useState<Sig>('ECDSA P-256');
  const [ica, setIca] = useState<Sig>('ECDSA P-256');
  const [root, setRoot] = useState<Sig>('ECDSA P-256');
  const [scts, setScts] = useState(2);
  const [mtu, setMtu] = useState(1500);
  const [transport, setTransport] = useState<'TCP' | 'QUIC'>('TCP');

  const ch = CH_BASE + KX[kx][0];
  const parts = [
    { k: 'ServerHello', v: SH_BASE + KX[kx][1], tint: 'bg-sky' },
    { k: 'EncryptedExtensions', v: EE, tint: 'bg-paper-2' },
    { k: `Certificate: leaf (${leaf} key, ${ica} sig)`, v: CERT_BASE + SIG[leaf][0] + SIG[ica][1] + scts * SCT, tint: 'bg-lilac' },
    { k: `Certificate: intermediate (${ica} key, ${root} sig)`, v: CERT_BASE + SIG[ica][0] + SIG[root][1], tint: 'bg-peach' },
    { k: `CertificateVerify (${leaf})`, v: 8 + SIG[leaf][1], tint: 'bg-rose' },
    { k: 'Finished', v: FIN, tint: 'bg-mint' },
  ];
  const server = parts.reduce((a, p) => a + p.v, 0);
  const payload = transport === 'TCP' ? mtu - 40 : mtu - 28 - 30;
  const chPackets = Math.ceil((transport === 'QUIC' ? Math.max(ch, 1200) : ch) / payload);
  const svPackets = Math.ceil(server / payload);
  const tcpWindow = 10 * (mtu - 40);
  const quicBudget = 3 * Math.max(1200, chPackets * payload);
  const extraRtt = transport === 'TCP' ? server > tcpWindow : server > quicBudget;

  const sigOpts = Object.keys(SIG) as Sig[];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <div>
            <div className="mb-1 text-xs font-bold">{t('sb.hs.kx')}</div>
            <Seg label={t('sb.hs.kx')} value={kx} options={Object.keys(KX) as Kx[]} onChange={setKx} />
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                [t('sb.hs.leaf'), leaf, setLeaf],
                [t('sb.hs.ica'), ica, setIca],
                [t('sb.hs.root'), root, setRoot],
              ] as const
            ).map(([label, v, set]) => (
              <label key={label} className="block text-xs font-bold">
                {label}
                <select value={v} onChange={(e) => set(e.target.value as Sig)} className="mt-1 block w-full rounded-lg border-2 border-ink bg-card px-2 py-1 text-[12px]">
                  {sigOpts.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <Seg label={t('sb.hs.transport')} value={transport} options={['TCP', 'QUIC'] as const} onChange={setTransport} />
          <Range label="MTU" value={mtu} min={1280} max={9000} step={10} onChange={setMtu} fmt={(v) => `${v} B`} />
          <Range label={t('sb.hs.scts')} value={scts} min={0} max={3} onChange={setScts} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="arcade-sm p-3">
          <div className="text-[10px] font-bold tracking-widest text-ink-soft uppercase">ClientHello</div>
          <div className="font-pixel text-xl">{ch.toLocaleString()} B</div>
          <div className="text-[12px]">{t('sb.hs.packets', { n: chPackets })}</div>
        </div>
        <div className="arcade-sm p-3">
          <div className="text-[10px] font-bold tracking-widest text-ink-soft uppercase">{t('sb.hs.serverFlight')}</div>
          <div className="font-pixel text-xl">{server.toLocaleString()} B</div>
          <div className="text-[12px]">{t('sb.hs.packets', { n: svPackets })}</div>
        </div>
        <div className={`arcade-sm p-3 ${extraRtt ? 'bg-rose' : 'bg-mint'}`}>
          <div className="text-[10px] font-bold tracking-widest text-ink-soft uppercase">{transport === 'TCP' ? t('sb.hs.cwnd', { n: tcpWindow.toLocaleString() }) : t('sb.hs.amp', { n: quicBudget.toLocaleString() })}</div>
          <div className="flex items-center gap-1.5 text-sm font-bold">
            {extraRtt ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
            {extraRtt ? t('sb.hs.extraRtt') : t('sb.hs.fits')}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2 text-xs font-bold">{t('sb.hs.breakdown')}</div>
        <div className="flex h-8 overflow-hidden rounded-lg border-2 border-ink" role="img" aria-label={parts.map((p) => `${p.k}: ${p.v} B`).join(', ')}>
          {parts.map((p) => (
            <div key={p.k} className={`${p.tint} border-r border-ink/40 last:border-0`} style={{ width: `${(p.v / server) * 100}%` }} title={`${p.k}: ${p.v} B`} />
          ))}
        </div>
        <ul className="mt-2 grid gap-1 text-[12px] sm:grid-cols-2">
          {parts.map((p) => (
            <li key={p.k} className="flex items-center gap-2">
              <span className={`inline-block h-3 w-3 shrink-0 rounded-sm border border-ink ${p.tint}`} />
              <span className="flex-1">{p.k}</span>
              <span className="font-mono">{p.v.toLocaleString()} B</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="mb-2 text-xs font-bold">{t('sb.hs.wire', { n: payload })}</div>
        <div className="space-y-1.5 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            <span className="w-16">client</span>
            {Array.from({ length: chPackets }, (_, i) => (
              <span key={i} className={`rounded border-2 border-ink px-1.5 ${i > 0 ? 'bg-lemon' : 'bg-sky'}`}>
                CH{chPackets > 1 ? ` ${i + 1}/${chPackets}` : ''}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="w-16">server</span>
            {Array.from({ length: Math.min(svPackets, 40) }, (_, i) => (
              <span key={i} className={`h-4 w-4 rounded-sm border-2 border-ink ${transport === 'TCP' ? (i < 10 ? 'bg-mint' : 'bg-rose') : (i + 1) * payload <= quicBudget ? 'bg-mint' : 'bg-rose'}`} />
            ))}
            {svPackets > 40 && <span>+{svPackets - 40}</span>}
          </div>
        </div>
        {chPackets > 1 && <p className="mt-2 text-[12px] text-ink-soft">{t('sb.hs.chSplit')}</p>}
      </div>
      <p className="text-[11px] text-ink-soft">{t('sb.hs.model')}</p>
    </div>
  );
}
