import { motion } from 'framer-motion';
import type { SceneProps } from '../content/types';
import { Actor, Arrow, Card, Envelope, IsoBox, Label, PALETTE, Pill, Traveller, ease } from './kit';

/* ---------------- KEM flow ---------------- */
export function KemScene({ s }: { s: SceneProps }) {
  const st: number = s.stage ?? 0;
  const A = { x: 170, y: 400 };
  const B = { x: 730, y: 400 };
  const detail: string | undefined = s.detail;
  const box = (x: number, y: number, title: string, sub: string, on: boolean, tone = 'var(--mint)') => (
    <motion.g initial={{ opacity: 0, y: 8 }} animate={{ opacity: on ? 1 : 0.25, y: 0 }} transition={{ duration: 0.4, ease }}>
      <rect x={x + 3} y={y + 4} width={170} height={64} rx={12} fill="var(--shadow)" />
      <rect x={x} y={y} width={170} height={64} rx={12} fill={on ? tone : 'var(--card)'} stroke="var(--ink)" strokeWidth={2} />
      <Label x={x + 85} y={y + 28} size={16} weight={800}>{title}</Label>
      <Label x={x + 85} y={y + 48} size={11} color="var(--ink-soft)">{sub}</Label>
    </motion.g>
  );
  return (
    <g>
      <Actor x={A.x} y={A.y} color={PALETTE.alice} name="Alice" hair="#6b3b1f" />
      <Actor x={B.x} y={B.y} color={s.mitm ? PALETTE.mallory : PALETTE.bob} name={s.mitm ? 'Bob (fooled)' : 'Bob'} />
      {box(85, 60, 'KeyGen', detail === 'keygen' ? 't = A·s + e' : 'ek, dk', st >= 1 || detail === 'keygen')}
      {box(645, 60, 'Encaps(ek)', detail === 'encaps' ? 'u = Aᵀr + e₁, v = tᵀr + e₂ + m' : 'K, c', st >= 3 || detail === 'encaps', 'var(--sky)')}
      {box(85, 180, 'Decaps(dk, c)', detail === 'decaps' ? 'v − sᵀu → m, re-check' : 'K', st >= 5 || detail === 'decaps', 'var(--lilac)')}
      {st >= 1 && (
        <g>
          <Pill x={170} y={154} size={12}>{`dk: private`}</Pill>
        </g>
      )}
      {st >= 2 && (
        <>
          <Arrow from={{ x: 260, y: 100 }} to={{ x: 640, y: 100 }} color={PALETTE.alice} />
          <Pill x={450} y={82} size={12}>ek 1184 B</Pill>
        </>
      )}
      {st >= 3 && st < 6 && (
        <Traveller from={{ x: 640, y: 230 }} to={{ x: 270, y: 230 }} dur={2.6}>
          <Envelope sealed="quantum" />
        </Traveller>
      )}
      {st >= 3 && (
        <>
          <Arrow from={{ x: 640, y: 210 }} to={{ x: 262, y: 210 }} color={PALETTE.bob} />
          <Pill x={450} y={192} size={12}>c 1088 B</Pill>
          <Pill x={730} y={300} tone="good" size={13}>K (32 B)</Pill>
        </>
      )}
      {st >= 5 && <Pill x={170} y={300} tone="good" size={13}>K (32 B)</Pill>}
      {st >= 5 && <Pill x={450} y={300} tone="good">same 32-byte secret</Pill>}
      {s.mitm && (
        <g>
          <Actor x={450} y={470} color={PALETTE.mallory} name="Mallory" mask />
          <Pill x={450} y={350} tone="bad" size={12}>swapped ek for her own</Pill>
        </g>
      )}
      {st >= 6 && (
        <Card x={300} y={400} w={300} title="then" lines={[{ text: 'HKDF(K) → AES-GCM keys', tone: 'good' }]} />
      )}
      {(st === 0 || detail) && detail === 'keygen' && st === 0 && (
        <Card x={300} y={300} w={300} title="seeds" lines={[{ text: 'd, z: 32 random bytes each' }, { text: 'ρ → A (SHAKE128)' }, { text: 'σ → s, e (small)' }]} />
      )}
    </g>
  );
}

/* ---------------- Size comparison ---------------- */
type SizeRow = { name: string; pk: number; out: number; outLabel: string; family: string };
const KEM_ROWS: SizeRow[] = [
  { name: 'X25519', pk: 32, out: 32, outLabel: 'share', family: 'classic' },
  { name: 'RSA-2048', pk: 256, out: 256, outLabel: 'ct', family: 'classic' },
  { name: 'ML-KEM-512', pk: 800, out: 768, outLabel: 'ct', family: 'lattice' },
  { name: 'ML-KEM-768', pk: 1184, out: 1088, outLabel: 'ct', family: 'lattice' },
  { name: 'ML-KEM-1024', pk: 1568, out: 1568, outLabel: 'ct', family: 'lattice' },
  { name: 'HQC-128', pk: 2249, out: 4433, outLabel: 'ct', family: 'code' },
];
const SIG_ROWS: SizeRow[] = [
  { name: 'Ed25519', pk: 32, out: 64, outLabel: 'sig', family: 'classic' },
  { name: 'RSA-2048', pk: 256, out: 256, outLabel: 'sig', family: 'classic' },
  { name: 'FN-DSA-512', pk: 897, out: 666, outLabel: 'sig', family: 'lattice' },
  { name: 'ML-DSA-44', pk: 1312, out: 2420, outLabel: 'sig', family: 'lattice' },
  { name: 'ML-DSA-65', pk: 1952, out: 3309, outLabel: 'sig', family: 'lattice' },
  { name: 'ML-DSA-87', pk: 2592, out: 4627, outLabel: 'sig', family: 'lattice' },
  { name: 'SLH-DSA-128s', pk: 32, out: 7856, outLabel: 'sig', family: 'hash' },
  { name: 'SLH-DSA-128f', pk: 32, out: 17088, outLabel: 'sig', family: 'hash' },
];
export const SIZE_DATA = { KEM_ROWS, SIG_ROWS };
export function SizesScene({ s }: { s: SceneProps }) {
  const rows = s.set === 'kem' ? KEM_ROWS : s.set === 'sig' ? SIG_ROWS : [...KEM_ROWS.slice(0, 1), KEM_ROWS[3], SIG_ROWS[0], SIG_ROWS[4], SIG_ROWS[6]];
  const hl: string[] = s.highlight ?? [];
  const max = Math.max(...rows.map((r) => r.pk + r.out));
  // log-ish scale so 32 B and 17 KB both fit
  const sc = (v: number) => (Math.log10(v + 1) / Math.log10(max + 1)) * 520;
  const rowH = Math.min(56, 420 / rows.length);
  return (
    <g>
      <Label x={60} y={40} anchor="start" size={12} color="var(--ink-soft)">BYTES ON THE WIRE (LOG SCALE)</Label>
      <g transform="translate(560, 30)">
        <rect width={14} height={10} fill="var(--sky)" stroke="var(--ink)" />
        <Label x={20} y={10} anchor="start" size={11}>public key</Label>
        <rect x={120} width={14} height={10} fill="var(--peach)" stroke="var(--ink)" />
        <Label x={140} y={10} anchor="start" size={11}>{s.set === 'sig' ? 'signature' : 'ciphertext / share'}</Label>
      </g>
      {rows.map((r, i) => {
        const y = 70 + i * rowH;
        const dim = hl.length > 0 && !hl.includes(r.name);
        const pkW = sc(r.pk);
        const outW = sc(r.out);
        return (
          <motion.g key={r.name} initial={{ opacity: 0 }} animate={{ opacity: dim ? 0.3 : 1 }} transition={{ duration: 0.4, delay: i * 0.05 }}>
            <Label x={200} y={y + rowH / 2} anchor="end" size={14} weight={hl.includes(r.name) ? 800 : 600}>{r.name}</Label>
            <motion.rect x={215} y={y + 4} height={rowH / 2 - 6} rx={4} fill="var(--sky)" stroke="var(--ink)" strokeWidth={1.5} initial={{ width: 0 }} animate={{ width: pkW }} transition={{ duration: 0.7, ease }} />
            <motion.rect x={215} y={y + rowH / 2} height={rowH / 2 - 6} rx={4} fill="var(--peach)" stroke="var(--ink)" strokeWidth={1.5} initial={{ width: 0 }} animate={{ width: outW }} transition={{ duration: 0.7, delay: 0.1, ease }} />
            <Label x={222 + pkW} y={y + rowH / 4 + 5} anchor="start" size={11}>{`${r.pk.toLocaleString()} B`}</Label>
            <Label x={222 + outW} y={y + (rowH * 3) / 4 + 1} anchor="start" size={11}>{`${r.out.toLocaleString()} B`}</Label>
          </motion.g>
        );
      })}
    </g>
  );
}

/* ---------------- Trees: OTS / Merkle / hypertree / cert chain ---------------- */
export function TreeScene({ s }: { s: SceneProps }) {
  const mode: string = s.mode ?? 'merkle';
  if (mode === 'chain') {
    const items = [
      { t: 'Root CA', sub: 'in your browser’s trust store', c: 'var(--lemon)' },
      { t: 'Intermediate CA', sub: 'signed by the root', c: 'var(--sky)' },
      { t: 'alice.example', sub: 'signed by the intermediate', c: 'var(--mint)' },
    ];
    return (
      <g>
        {items.map((it, i) => (
          <motion.g key={it.t} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.3, ease }}>
            <IsoBox x={380} y={170 + i * 130} w={110} d={80} h={34} top={it.c} />
            <Label x={560} y={140 + i * 130} anchor="start" size={16} weight={800}>{it.t}</Label>
            <Label x={560} y={160 + i * 130} anchor="start" size={12} color="var(--ink-soft)">{it.sub}</Label>
            {i > 0 && <Arrow from={{ x: 300, y: 70 + i * 130 }} to={{ x: 300, y: 120 + i * 130 }} color={PALETTE.warn} />}
          </motion.g>
        ))}
        <Pill x={180} y={250} tone="warn" size={12}>signs ↓</Pill>
      </g>
    );
  }
  if (mode === 'ots') {
    return (
      <g>
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i}>
            {Array.from({ length: 6 }, (_, j) => (
              <motion.g key={j} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 + j * 0.08 }}>
                <rect x={140 + j * 100} y={100 + i * 80} width={60} height={40} rx={8} fill={j === 0 ? 'var(--rose)' : j === 5 ? 'var(--mint)' : 'var(--card)'} stroke="var(--ink)" strokeWidth={2} />
                <Label x={170 + j * 100} y={125 + i * 80} size={12}>{j === 0 ? 'secret' : j === 5 ? 'public' : `H${j}`}</Label>
                {j < 5 && <Arrow from={{ x: 202 + j * 100, y: 120 + i * 80 }} to={{ x: 238 + j * 100, y: 120 + i * 80 }} />}
              </motion.g>
            ))}
          </g>
        ))}
        <Label x={450} y={440} size={12} color="var(--ink-soft)">hash chains: reveal a value part-way along the chain to sign a digit</Label>
        <Pill x={450} y={480} tone="warn">sign only once per key</Pill>
      </g>
    );
  }
  if (mode === 'hyper') {
    const tri = (x: number, y: number, w: number, c: string, d: number) => (
      <motion.polygon key={`${x}-${y}`} points={`${x},${y} ${x - w / 2},${y + w * 0.6} ${x + w / 2},${y + w * 0.6}`} fill={c} stroke="var(--ink)" strokeWidth={2} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: d, ease }} />
    );
    return (
      <g>
        {tri(450, 50, 160, 'var(--lemon)', 0)}
        {[-1, 0, 1].map((k) => tri(450 + k * 200, 180, 120, 'var(--sky)', 0.2))}
        {[-2, -1, 0, 1, 2].map((k) => tri(450 + k * 140, 300, 90, 'var(--lilac)', 0.4))}
        {Array.from({ length: 11 }, (_, k) => (
          <motion.rect key={k} x={110 + k * 64} y={410} width={44} height={30} rx={6} fill="var(--mint)" stroke="var(--ink)" strokeWidth={1.5} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + k * 0.03 }} />
        ))}
        <Label x={450} y={470} size={12} color="var(--ink-soft)">trees of trees (hypertree) · FORS few-time signatures at the bottom</Label>
        <Pill x={450} y={30} size={12} tone="good">public key: 32 B root</Pill>
      </g>
    );
  }
  // merkle / path / reuse
  const leaves = 8;
  const lx = (i: number) => 140 + i * 88;
  const leaf: number = s.leaf ?? 5;
  const levels = [8, 4, 2, 1];
  const pos = (lvl: number, i: number) => {
    const span = 2 ** lvl;
    const x = (lx(i * span) + lx(i * span + span - 1)) / 2;
    return { x, y: 400 - lvl * 100 };
  };
  const onPath = (lvl: number, i: number) => (leaf >> lvl) === i;
  const sibling = (lvl: number, i: number) => ((leaf >> lvl) ^ 1) === i;
  return (
    <g>
      {levels.map((n, lvl) =>
        Array.from({ length: n }, (_, i) => {
          const p = pos(lvl, i);
          const parent = lvl < 3 ? pos(lvl + 1, Math.floor(i / 2)) : null;
          const path = (mode === 'path' || mode === 'reuse') && onPath(lvl, i);
          const sib = mode === 'path' && sibling(lvl, i);
          const used = mode === 'reuse' && lvl === 0 && i < 3;
          return (
            <g key={`${lvl}-${i}`}>
              {parent && <line x1={p.x} y1={p.y - 18} x2={parent.x} y2={parent.y + 18} stroke={path ? PALETTE.good : 'var(--ink)'} strokeWidth={path ? 4 : 2} />}
              <motion.rect
                x={p.x - 30}
                y={p.y - 18}
                width={60}
                height={36}
                rx={8}
                fill={lvl === 3 ? 'var(--lemon)' : sib ? 'var(--sky)' : path ? 'var(--mint)' : used ? 'var(--rose)' : 'var(--card)'}
                stroke="var(--ink)"
                strokeWidth={2}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: (3 - lvl) * 0.15 + i * 0.03 }}
              />
              <Label x={p.x} y={p.y + 5} size={11} weight={700}>{lvl === 0 ? `OTS ${i}` : lvl === 3 ? 'root' : `h`}</Label>
            </g>
          );
        }),
      )}
      {mode === 'path' && <Pill x={450} y={470} tone="good" size={12}>leaf + blue siblings rebuild the root</Pill>}
      {mode === 'reuse' && <Pill x={450} y={470} tone="bad" size={12}>restored backup: leaf 2 used again!</Pill>}
      {mode === 'merkle' && <Pill x={450} y={470} size={12}>{`${leaves} one-time keys → one root public key`}</Pill>}
    </g>
  );
}

/* ---------------- TLS handshake ---------------- */
export function TlsScene({ s }: { s: SceneProps }) {
  const st: number = s.stage ?? 0;
  const hy = !!s.hybrid;
  const msgs = [
    { from: 'c', label: 'ClientHello', sub: hy ? 'key_share: X25519MLKEM768 (1216 B)' : 'key_share: X25519 (32 B)', at: 1 },
    { from: 's', label: 'ServerHello', sub: hy ? 'key_share: ML-KEM ct + X25519 (1120 B)' : 'key_share: X25519 (32 B)', at: 2 },
    { from: 's', label: 'Certificate + Verify', sub: s.certWarn ? 'still RSA / ECDSA signatures' : 'server proves identity', at: 3 },
    { from: 'c', label: 'Finished', sub: 'encrypted application data', at: 4 },
  ];
  return (
    <g>
      <IsoBox x={120} y={130} w={70} d={50} h={60} top="var(--sky)" />
      <Label x={130} y={160} size={14} weight={800}>Browser</Label>
      <IsoBox x={740} y={130} w={70} d={50} h={60} top="var(--mint)" />
      <Label x={750} y={160} size={14} weight={800}>Server</Label>
      <line x1={130} y1={175} x2={130} y2={500} stroke="var(--ink)" strokeWidth={2} strokeDasharray="4 6" />
      <line x1={750} y1={175} x2={750} y2={500} stroke="var(--ink)" strokeWidth={2} strokeDasharray="4 6" />
      {msgs.map((m, i) => {
        if (st < m.at) return null;
        const y = 210 + i * 70;
        const from = m.from === 'c' ? 140 : 740;
        const to = m.from === 'c' ? 740 : 140;
        const warn = s.certWarn && i === 2;
        return (
          <motion.g key={m.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <Arrow from={{ x: from, y }} to={{ x: to, y }} color={warn ? PALETTE.bad : i < 2 && hy ? PALETTE.good : 'var(--ink)'} />
            <Label x={440} y={y - 10} size={14} weight={800}>{m.label}</Label>
            <Label x={440} y={y + 20} size={11} color={warn ? PALETTE.bad : 'var(--ink-soft)'}>{m.sub}</Label>
          </motion.g>
        );
      })}
      {st >= 4 && hy && (
        <Card x={290} y={40} w={320} title="key schedule input" lines={[{ text: 'ML-KEM ss (32) ‖ X25519 ss (32)', tone: 'good' }, { text: 'break both to read traffic' }]} />
      )}
      {st >= 5 && !s.certWarn && (
        <Card x={290} y={40} w={320} title="deployed" lines={[{ text: 'Chrome, Firefox, Safari, Edge', tone: 'good' }, { text: 'Cloudflare, OpenSSL 3.5+, Go 1.24+' }]} />
      )}
    </g>
  );
}

/* ---------------- Timeline ---------------- */
const EVENTS = [
  { y: 2016, t: 'NIST call for PQC proposals', c: 'var(--card)' },
  { y: 2022, t: 'Kyber, Dilithium, SPHINCS+, Falcon picked', c: 'var(--card)' },
  { y: 2024, t: 'FIPS 203, 204, 205 published (Aug)', c: 'var(--mint)' },
  { y: 2025, t: 'HQC selected · OpenSSH 10 PQ default', c: 'var(--mint)' },
  { y: 2027, t: 'CNSA 2.0: new NSS must be PQ', c: 'var(--sky)' },
  { y: 2028, t: 'UK NCSC: discovery and plan done', c: 'var(--lemon)' },
  { y: 2030, t: 'NIST: deprecate 112-bit RSA/ECC · EU high-risk', c: 'var(--peach)' },
  { y: 2031, t: 'UK NCSC: priority migrations done', c: 'var(--lemon)' },
  { y: 2035, t: 'NIST disallow RSA/ECC · NCSC + CNSA complete', c: 'var(--rose)' },
];
export function TimelineScene() {
  const x = (yr: number) => 80 + ((yr - 2015) / 21) * 740;
  return (
    <g>
      <line x1={60} y1={260} x2={840} y2={260} stroke="var(--ink)" strokeWidth={3} />
      {EVENTS.map((e, i) => {
        const up = i % 2 === 0;
        const ex = x(e.y);
        return (
          <motion.g key={e.t} initial={{ opacity: 0, y: up ? -10 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.12, ease }}>
            <line x1={ex} y1={260} x2={ex} y2={up ? 200 - (i % 4) * 22 : 320 + (i % 4) * 22} stroke="var(--ink)" strokeWidth={1.5} />
            <circle cx={ex} cy={260} r={8} fill={e.c} stroke="var(--ink)" strokeWidth={2} />
            <Label x={ex} y={up ? 186 - (i % 4) * 22 : 340 + (i % 4) * 22} size={12} weight={800}>{e.y}</Label>
            <Label x={ex} y={up ? 170 - (i % 4) * 22 : 356 + (i % 4) * 22} size={10.5} color="var(--ink-soft)">{e.t}</Label>
          </motion.g>
        );
      })}
      <Pill x={x(2026)} y={260} tone="warn" size={11}>today</Pill>
    </g>
  );
}

/* ---------------- ML-DSA rejection sampling ---------------- */
export function RejectionScene({ s }: { s: SceneProps }) {
  const st: number = s.stage ?? 0;
  const bound = 140;
  const attempts = [
    { z: [60, -90, 30, 110, -40], ok: true },
    { z: [70, -160, 20, 90, 10], ok: false },
  ];
  const show = st >= 3 ? attempts[1] : attempts[0];
  return (
    <g>
      <Card x={40} y={30} w={270} title="keys" lines={[{ text: 'secret: s₁, s₂ (short)' }, { text: 'public: t = A·s₁ + s₂' }]} />
      {st >= 1 && <Card x={330} y={30} w={250} title="commit" lines={[{ text: 'random mask y' }, { text: 'w = A·y → high bits' }, { text: 'c = H(msg, w₁)' }]} />}
      {st >= 2 && <Card x={600} y={30} w={260} title="respond" lines={[{ text: 'z = y + c·s₁' }, { text: 'sig = (c, z, hint)' }]} />}
      {st >= 2 && (
        <g>
          <line x1={120} y1={330} x2={780} y2={330} stroke="var(--ink)" strokeWidth={2} />
          <rect x={120} y={330 - bound} width={660} height={bound * 2} fill="var(--mint)" opacity={0.35} />
          <line x1={120} y1={330 - bound} x2={780} y2={330 - bound} stroke={PALETTE.good} strokeDasharray="6 5" strokeWidth={2} />
          <line x1={120} y1={330 + bound} x2={780} y2={330 + bound} stroke={PALETTE.good} strokeDasharray="6 5" strokeWidth={2} />
          <Label x={790} y={330 - bound + 4} anchor="start" size={11}>bound</Label>
          {show.z.map((v, i) => {
            const out = Math.abs(v) > bound;
            return (
              <motion.g key={`${st}-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}>
                <motion.rect x={180 + i * 120} width={50} rx={6} fill={out ? 'var(--rose)' : 'var(--sky)'} stroke="var(--ink)" strokeWidth={2} initial={{ y: 330, height: 0 }} animate={{ y: v > 0 ? 330 - v : 330, height: Math.abs(v) }} transition={{ duration: 0.6, ease }} />
                <Label x={205 + i * 120} y={v > 0 ? 320 - v : 350 - v} size={11}>{`z${i}`}</Label>
              </motion.g>
            );
          })}
          {st >= 3 && <Pill x={450} y={500} tone={show.ok ? 'good' : 'bad'}>{show.ok ? 'accepted' : 'z₁ out of bounds: reject, pick new y'}</Pill>}
        </g>
      )}
      {st >= 4 && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Card x={600} y={170} w={260} title="attempts" lines={[{ text: '#1 rejected', tone: 'bad' }, { text: '#2 rejected', tone: 'bad' }, { text: '#3 rejected', tone: 'bad' }, { text: '#4 accepted', tone: 'good' }]} />
        </motion.g>
      )}
    </g>
  );
}

/* ---------------- Inventory / migration ---------------- */
export function InventoryScene({ s }: { s: SceneProps }) {
  const st: number = s.stage ?? 0;
  const assets = [
    { n: 'Web TLS', alg: 'ECDHE + RSA', risk: 'bad', pri: 1, fix: 'X25519MLKEM768' },
    { n: 'VPN', alg: 'IKEv2 DH', risk: 'bad', pri: 2, fix: 'ML-KEM in IKEv2' },
    { n: 'Database', alg: 'AES-256', risk: 'good', pri: 6, fix: 'keep' },
    { n: 'Code signing', alg: 'RSA-3072', risk: 'bad', pri: 3, fix: 'ML-DSA / LMS' },
    { n: 'SSH', alg: 'ECDH', risk: 'bad', pri: 4, fix: 'mlkem768x25519' },
    { n: 'Backups', alg: 'AES-128', risk: 'warn', pri: 5, fix: 'AES-256' },
  ] as const;
  return (
    <g>
      {assets.map((a, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 170 + col * 250;
        const y = 210 + row * 190;
        const top = st >= 1 ? (a.risk === 'bad' ? 'var(--rose)' : a.risk === 'warn' ? 'var(--lemon)' : 'var(--mint)') : 'var(--card)';
        const fixed = st >= 4 && a.risk !== 'good';
        return (
          <motion.g key={a.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, ease }}>
            <IsoBox x={x} y={y} w={70} d={60} h={50} top={fixed ? 'var(--mint)' : top} />
            <Label x={x + 4} y={y + 30} size={14} weight={800}>{a.n}</Label>
            <Label x={x + 4} y={y + 48} size={11} color="var(--ink-soft)">{fixed ? a.fix : a.alg}</Label>
            {st >= 2 && <Pill x={x + 70} y={y - 110} size={12} tone={a.pri <= 2 ? 'bad' : a.pri <= 4 ? 'warn' : 'plain'}>{`#${a.pri}`}</Pill>}
          </motion.g>
        );
      })}
      {st === 0 && <Pill x={450} y={40}>scan everything → CBOM</Pill>}
      {st >= 3 && (
        <Card x={20} y={10} w={250} title="crypto agility" lines={[{ text: 'algorithm = config' }, { text: 'one crypto interface', tone: 'good' }]} />
      )}
    </g>
  );
}

/* ---------------- Timing side channel ---------------- */
export function TimingScene({ s }: { s: SceneProps }) {
  const leaky = s.mode !== 'constant';
  const samples = Array.from({ length: 24 }, (_, i) => {
    const secretBit = [1, 0, 1, 1, 0, 0, 1, 0][i % 8];
    return leaky ? 120 + secretBit * 70 + ((i * 37) % 17) : 150 + ((i * 37) % 17);
  });
  return (
    <g>
      <Label x={450} y={50} size={12} color="var(--ink-soft)">DECAPSULATION TIME PER CIPHERTEXT</Label>
      <line x1={110} y1={400} x2={800} y2={400} stroke="var(--ink)" strokeWidth={2} />
      {samples.map((v, i) => (
        <motion.rect key={`${leaky}-${i}`} x={120 + i * 28} width={20} rx={3} fill={leaky && v > 180 ? 'var(--rose)' : 'var(--sky)'} stroke="var(--ink)" strokeWidth={1.2} initial={{ y: 400, height: 0 }} animate={{ y: 400 - v, height: v }} transition={{ duration: 0.5, delay: i * 0.03, ease }} />
      ))}
      <Card
        x={110}
        y={420}
        w={680}
        lines={
          leaky
            ? [{ text: s.highlight ? 'q / secret-dependent value → variable-time DIV instruction' : 'slow when a secret bit is 1: timing reveals the secret', tone: 'bad' }]
            : [{ text: 'constant-time: multiply and shift, no secret-dependent branches', tone: 'good' }]
        }
      />
    </g>
  );
}
