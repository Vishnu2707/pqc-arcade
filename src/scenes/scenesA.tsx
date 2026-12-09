import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { sha256 } from '@noble/hashes/sha2.js';
import { sha3_256 } from '@noble/hashes/sha3.js';
import type { SceneProps } from '../content/types';
import { Actor, Arrow, Bubble, Card, Envelope, IsoBox, Label, PALETTE, Pill, Traveller, ease } from './kit';

/* ---------------- Messaging: Alice, Bob, Eve ---------------- */
export function MessagingScene({ s }: { s: SceneProps }) {
  const A = { x: 210, y: 380 };
  const B = { x: 700, y: 200 };
  const E = { x: 560, y: 400 };
  const mid = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 - 40 };
  const lock: string = s.lock ?? 'none';
  const eveTone = lock === 'none' || lock === 'broken' || s.tampered ? 'bad' : 'good';
  const bobTone = s.tampered ? 'bad' : 'good';
  return (
    <g>
      {/* wire */}
      <path d={`M${A.x + 30},${A.y - 40} L${B.x - 30},${B.y - 30}`} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
      <Traveller from={{ x: A.x + 40, y: A.y - 46 }} to={{ x: B.x - 40, y: B.y - 34 }} dur={3}>
        <Envelope sealed={lock as never} />
      </Traveller>
      <Pill x={mid.x} y={mid.y - 6} tone={lock === 'none' ? 'bad' : lock === 'broken' ? 'bad' : 'plain'}>
        {s.wire ?? s.msg}
      </Pill>

      {s.eve && (
        <>
          <Arrow from={{ x: 470, y: 256 }} to={{ x: E.x - 18, y: E.y - 96 }} dashed color={PALETTE.eve} width={3} />
          <Actor x={E.x} y={E.y} color={PALETTE.eve} name="Eve" headset hair="#3a2a55" />
          {s.eveReads && <Bubble x={E.x + 120} y={E.y - 50} text={s.eveReads} tone={eveTone === 'bad' ? 'bad' : undefined} maxChars={30} />}
        </>
      )}

      {s.store && (
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
          <IsoBox x={660} y={470} w={40} d={40} h={26} top="var(--lemon)" left="var(--paper-2)" right="var(--line)" />
          <IsoBox x={705} y={447} w={40} d={40} h={26} top="var(--lemon)" left="var(--paper-2)" right="var(--line)" />
          <IsoBox x={682} y={433} w={40} d={40} h={26} top="var(--lemon)" left="var(--paper-2)" right="var(--line)" />
          <Pill x={700} y={494} size={12}>archive</Pill>
        </motion.g>
      )}

      {s.quantum && (
        <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}>
          <g transform="translate(800, 330)">
            <ellipse cx={0} cy={60} rx={46} ry={16} fill="#3b3f58" stroke="var(--ink)" strokeWidth={2} />
            <rect x={-38} y={-40} width={76} height={100} rx={30} fill="rgba(160,190,255,0.25)" stroke="var(--ink)" strokeWidth={2} />
            {[0, 1, 2, 3].map((i) => (
              <ellipse key={i} cx={0} cy={-20 + i * 18} rx={28 - i * 4} ry={8} fill="#e2b04a" stroke="var(--ink)" strokeWidth={1.5} />
            ))}
            <line x1={0} y1={-12} x2={0} y2={50} stroke="var(--ink)" strokeWidth={2} />
          </g>
          <Pill x={800} y={418} size={12} tone={lock === 'quantum' ? 'good' : 'bad'}>
            quantum computer
          </Pill>
        </motion.g>
      )}

      <Actor x={A.x} y={A.y} color={PALETTE.alice} name="Alice" hair="#6b3b1f" />
      <Bubble x={A.x} y={A.y - 102} text={s.msg} />
      <Actor x={B.x} y={B.y} color={PALETTE.bob} name="Bob" />
      {s.bobReads && <Bubble x={B.x} y={B.y - 102} text={s.bobReads} tone={bobTone} maxChars={26} />}

      {/* lock legend */}
      <g transform="translate(40, 490)">
        <Envelope sealed={lock as never} />
        <Label x={28} y={5} anchor="start" size={12} color="var(--ink-soft)">
          {lock === 'none'
            ? 'readable message'
            : lock === 'key'
              ? 'encrypted with a shared key'
              : lock === 'padlock'
                ? 'locked with Bob’s public key'
                : lock === 'signed'
                  ? 'signed by Alice'
                  : lock === 'quantum'
                    ? 'post-quantum protected'
                    : 'protection broken'}
        </Label>
      </g>
    </g>
  );
}

/* ---------------- Caesar wheel ---------------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function caesar(text: string, shift: number) {
  return text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const i = ABC.indexOf(ch);
      return i < 0 ? ch : ABC[(i + shift + 26 * 10) % 26];
    })
    .join('');
}

function WheelRing({ cx, cy, r, shift }: { cx: number; cy: number; r: number; shift: number }) {
  const [deg, setDeg] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDeg((-shift / 26) * 360));
    return () => cancelAnimationFrame(id);
  }, [shift]);
  return (
    <g style={{ transform: `rotate(${deg}deg)`, transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box', transition: 'transform 1.2s cubic-bezier(0.22,1,0.36,1)' }}>
      {ABC.split('').map((ch, i) => {
        const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        return (
          <text key={ch} x={x} y={y + 5} fontSize={14} textAnchor="middle" fontWeight={700} fill="var(--lilac-ink)" fontFamily="var(--font-mono)" transform={`rotate(${(i / 26) * 360} ${x} ${y})`}>
            {ch}
          </text>
        );
      })}
    </g>
  );
}

export function CaesarScene({ s }: { s: SceneProps }) {
  const shift: number = s.shift ?? 3;
  const cx = 300;
  const cy = 260;
  const text: string = s.text ?? 'HELLO';
  if (s.mode === 'pad') {
    const pad = 'XMCKLQZDBTWOPF';
    const out = text
      .split('')
      .map((c, i) => (ABC.includes(c) ? ABC[(ABC.indexOf(c) + ABC.indexOf(pad[i % pad.length])) % 26] : c))
      .join('');
    return (
      <g>
        {[
          ['message', text, 'plain'],
          ['random pad (use once!)', pad.slice(0, text.length), 'warn'],
          ['ciphertext', out, 'good'],
        ].map(([label, val, tone], r) => (
          <g key={r}>
            <Label x={110} y={150 + r * 110} anchor="start" size={12} color="var(--ink-soft)">
              {String(label).toUpperCase()}
            </Label>
            {String(val)
              .split('')
              .map((ch, i) => (
                <motion.g key={i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: r * 0.4 + i * 0.03 }}>
                  <rect
                    x={110 + i * 48}
                    y={162 + r * 110}
                    width={40}
                    height={46}
                    rx={6}
                    fill={tone === 'warn' ? 'var(--lemon)' : tone === 'good' ? 'var(--mint)' : 'var(--card)'}
                    stroke="var(--ink)"
                    strokeWidth={2}
                  />
                  <Label x={130 + i * 48} y={193 + r * 110} size={20} weight={700}>
                    {ch}
                  </Label>
                </motion.g>
              ))}
          </g>
        ))}
        <Label x={450} y={490} size={12} color="var(--ink-soft)">
          each letter shifted by its own random amount: every plaintext is equally likely
        </Label>
      </g>
    );
  }
  if (s.mode === 'brute') {
    return (
      <g>
        <Label x={450} y={60} size={13} color="var(--ink-soft)">
          EVE TRIES EVERY SHIFT
        </Label>
        {Array.from({ length: 25 }, (_, k) => k + 1).map((k, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const dec = caesar(text, -k);
          const hit = k === shift;
          return (
            <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}>
              <rect
                x={70 + col * 260}
                y={80 + row * 48}
                width={240}
                height={38}
                rx={8}
                fill={hit ? 'var(--mint)' : 'var(--card)'}
                stroke="var(--ink)"
                strokeWidth={hit ? 2.5 : 1.5}
              />
              <Label x={84 + col * 260} y={104 + row * 48} anchor="start" size={12} color="var(--ink-soft)">
                −{k}
              </Label>
              <Label x={120 + col * 260} y={104 + row * 48} anchor="start" size={14} weight={hit ? 800 : 500}>
                {dec}
              </Label>
            </motion.g>
          );
        })}
      </g>
    );
  }
  const R1 = 170;
  const R2 = 118;
  return (
    <g>
      <circle cx={cx} cy={cy} r={R1 + 26} fill="var(--card)" stroke="var(--ink)" strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={R2 + 26} fill="var(--lilac)" stroke="var(--ink)" strokeWidth={2} />
      {ABC.split('').map((ch, i) => {
        const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
        return (
          <Label key={ch} x={cx + Math.cos(a) * R1} y={cy + Math.sin(a) * R1 + 5} size={15} weight={700}>
            {ch}
          </Label>
        );
      })}
      <WheelRing cx={cx} cy={cy} r={R2} shift={shift} />
      <circle cx={cx} cy={cy} r={60} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
      <Label x={cx} y={cy - 4} size={12} color="var(--ink-soft)">
        SHIFT
      </Label>
      <Label x={cx} y={cy + 22} size={26} weight={800}>
        {shift}
      </Label>
      <path d={`M${cx} ${cy - R1 - 34} l-8 -14 h16z`} fill={PALETTE.bad} stroke="var(--ink)" strokeWidth={1.5} />

      <Card
        x={540}
        y={150}
        w={320}
        title="Encrypt"
        lines={[
          { text: `plain:  ${text}` },
          { text: `cipher: ${caesar(text, shift)}`, tone: 'good' },
          { text: `key:    shift ${shift}` },
        ]}
      />
      <Label x={700} y={330} size={12} color="var(--ink-soft)">
        outer ring = plaintext · inner ring = ciphertext
      </Label>
    </g>
  );
}

/* ---------------- Frequency analysis ---------------- */
const EN_FREQ: Record<string, number> = {
  E: 12.7, T: 9.1, A: 8.2, O: 7.5, I: 7.0, N: 6.7, S: 6.3, H: 6.1, R: 6.0, D: 4.3, L: 4.0, C: 2.8, U: 2.8, M: 2.4, W: 2.4, F: 2.2, G: 2.0, Y: 2.0, P: 1.9, B: 1.5, V: 1.0, K: 0.8, J: 0.15, X: 0.15, Q: 0.1, Z: 0.07,
};
export function FrequencyScene({ s }: { s: SceneProps }) {
  const cipher: string = (s.cipher ?? '').toUpperCase();
  const letters = cipher.replace(/[^A-Z]/g, '');
  const counts: Record<string, number> = {};
  for (const ch of letters) counts[ch] = (counts[ch] ?? 0) + 1;
  const max = Math.max(...Object.values(counts), 1);
  const bw = 28;
  const x0 = 85;
  return (
    <g>
      <Card x={60} y={36} w={780} title="intercepted ciphertext" lines={[{ text: cipher.slice(0, 80) }]} />
      {ABC.split('').map((ch, i) => {
        const c = counts[ch] ?? 0;
        const h = (c / max) * 220;
        const eh = (EN_FREQ[ch] / 12.7) * 220;
        return (
          <g key={ch}>
            <motion.rect
              x={x0 + i * bw}
              width={bw - 8}
              rx={3}
              fill="var(--lilac)"
              stroke="var(--ink)"
              strokeWidth={1.5}
              initial={{ y: 420, height: 0 }}
              animate={{ y: 420 - h, height: h }}
              transition={{ duration: 0.7, delay: i * 0.02, ease }}
            />
            {s.english && (
              <motion.rect
                x={x0 + i * bw + 4}
                width={bw - 16}
                rx={2}
                fill={PALETTE.bob}
                opacity={0.85}
                initial={{ y: 420, height: 0 }}
                animate={{ y: 420 - eh, height: eh }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.02, ease }}
              />
            )}
            <Label x={x0 + i * bw + (bw - 8) / 2} y={442} size={12} weight={700}>
              {ch}
            </Label>
          </g>
        );
      })}
      <line x1={x0 - 8} y1={420} x2={x0 + 26 * bw} y2={420} stroke="var(--ink)" strokeWidth={2} />
      <g transform="translate(250, 480)">
        <rect width={14} height={14} fill="var(--lilac)" stroke="var(--ink)" />
        <Label x={22} y={12} anchor="start" size={12}>
          ciphertext letter counts
        </Label>
        {s.english && (
          <>
            <rect x={230} width={14} height={14} fill={PALETTE.bob} />
            <Label x={252} y={12} anchor="start" size={12}>
              normal English
            </Label>
          </>
        )}
      </g>
    </g>
  );
}

/* ---------------- Key space / brute force ---------------- */
function yearsFor(bits: number, rate = 1e12) {
  // log10(seconds) = bits*log10(2) - log10(rate) - 1 (average half the space)
  const log10s = bits * Math.LOG10E * Math.log(2) - Math.log10(rate) - Math.log10(2);
  const log10y = log10s - Math.log10(3.156e7);
  return { log10s, log10y };
}
function humanTime(bits: number) {
  const { log10s, log10y } = yearsFor(bits);
  if (log10s < 0) return 'instant';
  if (log10s < 2) return `${Math.round(10 ** log10s)} seconds`;
  if (log10s < 3.6) return `${Math.round(10 ** log10s / 60)} minutes`;
  if (log10s < 5) return `${Math.round(10 ** log10s / 3600)} hours`;
  if (log10y < 0) return `${Math.round(10 ** log10s / 86400)} days`;
  if (log10y < 4) return `${Math.round(10 ** log10y)} years`;
  return `10^${Math.round(log10y)} years`;
}
export function KeyspaceScene({ s }: { s: SceneProps }) {
  if (s.table) {
    const rows: [string, string, string, 'good' | 'bad' | 'warn'][] = [
      ['RSA, DH', 'Shor', 'broken', 'bad'],
      ['ECDH, ECDSA, EdDSA', 'Shor', 'broken', 'bad'],
      ['AES-128', 'Grover', 'weakened, still OK', 'warn'],
      ['AES-256', 'Grover', 'safe', 'good'],
      ['SHA-256, SHA-3', 'Grover', 'safe', 'good'],
      ['ML-KEM, ML-DSA, SLH-DSA', 'none known', 'safe', 'good'],
    ];
    return (
      <g>
        <Label x={130} y={70} anchor="start" size={12} color="var(--ink-soft)">ALGORITHM</Label>
        <Label x={460} y={70} anchor="start" size={12} color="var(--ink-soft)">QUANTUM ATTACK</Label>
        <Label x={640} y={70} anchor="start" size={12} color="var(--ink-soft)">RESULT</Label>
        {rows.map(([alg, att, res, tone], i) => (
          <motion.g key={alg} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12, ease }}>
            <rect x={110} y={88 + i * 62} width={680} height={50} rx={10} fill="var(--card)" stroke="var(--ink)" strokeWidth={2} />
            <Label x={130} y={119 + i * 62} anchor="start" size={15} weight={700}>{alg}</Label>
            <Label x={460} y={119 + i * 62} anchor="start" size={14}>{att}</Label>
            <Pill x={700} y={113 + i * 62} tone={tone} size={13}>{res}</Pill>
          </motion.g>
        ))}
      </g>
    );
  }
  const rows: { label: string; bits: number; tone?: 'good' | 'bad'; text?: string }[] = s.rows ?? [];
  const maxBits = 256;
  return (
    <g>
      <Label x={450} y={56} size={12} color="var(--ink-soft)">
        TIME TO TRY HALF THE KEYS AT 10¹² GUESSES PER SECOND{s.grover ? ' · GROVER: √ OF THE WORK' : ''}
      </Label>
      {rows.map((r, i) => {
        const y = 100 + i * (rows.length > 2 ? 110 : 150);
        const effBits = s.grover ? r.bits / 2 : r.bits;
        const w = (Math.max(r.bits, 4) / maxBits) * 560;
        const gw = (Math.max(effBits, 2) / maxBits) * 560;
        return (
          <g key={r.label}>
            <Label x={110} y={y - 10} anchor="start" size={15} weight={700}>{r.label}</Label>
            <motion.rect x={110} y={y} height={40} rx={8} fill={r.tone === 'bad' ? 'var(--rose)' : r.tone === 'good' ? 'var(--mint)' : 'var(--sky)'} stroke="var(--ink)" strokeWidth={2} initial={{ width: 0 }} animate={{ width: r.bits === 0 ? 30 : w }} transition={{ duration: 0.9, delay: i * 0.15, ease }} />
            {s.grover && (
              <motion.rect x={110} y={y + 46} height={18} rx={5} fill="var(--lilac)" stroke="var(--ink)" strokeWidth={1.5} initial={{ width: 0 }} animate={{ width: gw }} transition={{ duration: 0.9, delay: 0.5 + i * 0.15, ease }} />
            )}
            <Label x={110 + (r.bits === 0 ? 30 : w) + 12} y={y + 26} anchor="start" size={14} weight={700}>
              {r.text ?? (r.bits ? `2^${r.bits} keys · ${humanTime(r.bits)}` : '')}
            </Label>
            {s.grover && r.bits > 0 && (
              <Label x={110 + gw + 12} y={y + 60} anchor="start" size={12} color="var(--lilac-ink)">
                with Grover: ~2^{effBits} steps
              </Label>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ---------------- Hash avalanche ---------------- */
function bitsOf(bytes: Uint8Array) {
  const out: number[] = [];
  bytes.forEach((b) => {
    for (let i = 7; i >= 0; i--) out.push((b >> i) & 1);
  });
  return out;
}
const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export function HashScene({ s }: { s: SceneProps }) {
  const enc = new TextEncoder();
  const fn = s.algo === 'SHA3-256' ? sha3_256 : sha256;
  const da = fn(enc.encode(s.a ?? ''));
  const db = s.b !== undefined ? fn(enc.encode(s.b)) : undefined;
  const ba = bitsOf(da);
  const bb = db ? bitsOf(db) : undefined;
  const diff = bb ? ba.filter((v, i) => v !== bb[i]).length : 0;
  const cell = 13;
  const grid = (bits: number[], x0: number, y0: number, other?: number[]) =>
    bits.map((v, i) => {
      const r = Math.floor(i / 16);
      const c = i % 16;
      const changed = other ? other[i] !== v : false;
      return (
        <motion.rect
          key={i}
          x={x0 + c * cell}
          y={y0 + r * cell}
          width={cell - 2}
          height={cell - 2}
          rx={2}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.002 }}
          fill={changed ? PALETTE.bad : v ? 'var(--ink)' : 'var(--card)'}
          stroke="var(--ink)"
          strokeWidth={0.6}
        />
      );
    });
  return (
    <g>
      <Label x={450} y={40} size={12} color="var(--ink-soft)">{(s.label ?? s.algo ?? 'SHA-256').toUpperCase()}</Label>
      <g>
        <Pill x={db ? 230 : 450} y={78}>{s.hideInput ? '???????' : `"${s.a}"`}</Pill>
        <Label x={db ? 230 : 450} y={128} size={11} color="var(--ink-soft)">{toHex(da).slice(0, 32)}</Label>
        <Label x={db ? 230 : 450} y={144} size={11} color="var(--ink-soft)">{toHex(da).slice(32)}</Label>
        {grid(ba, (db ? 230 : 450) - 8 * cell, 160)}
      </g>
      {db && bb && (
        <g>
          <Pill x={670} y={78}>{`"${s.b}"`}</Pill>
          <Label x={670} y={128} size={11} color="var(--ink-soft)">{toHex(db).slice(0, 32)}</Label>
          <Label x={670} y={144} size={11} color="var(--ink-soft)">{toHex(db).slice(32)}</Label>
          {grid(bb, 670 - 8 * cell, 160, ba)}
          <Pill x={450} y={400} tone="warn">{`${diff} of 256 bits differ`}</Pill>
        </g>
      )}
      {!db && <Label x={450} y={400} size={12} color="var(--ink-soft)">256 output bits · same input always gives the same digest</Label>}
    </g>
  );
}

/* ---------------- Mosca inequality ---------------- */
export function MoscaScene({ s }: { s: SceneProps }) {
  const x: number = s.x ?? 10;
  const y: number = s.y ?? 5;
  const z: number = s.z ?? 12;
  const scale = 18;
  const x0 = 120;
  const danger = x + y > z;
  return (
    <g>
      <Label x={x0} y={90} anchor="start" size={12} color="var(--ink-soft)">YEARS FROM TODAY</Label>
      {Array.from({ length: 37 }, (_, i) => i).filter((i) => i % 5 === 0).map((i) => (
        <g key={i}>
          <line x1={x0 + i * scale} y1={110} x2={x0 + i * scale} y2={380} stroke="var(--line)" strokeDasharray="3 5" />
          <Label x={x0 + i * scale} y={400} size={11} color="var(--ink-soft)">{`+${i}`}</Label>
        </g>
      ))}
      <motion.rect x={x0} y={140} height={48} rx={8} fill="var(--sky)" stroke="var(--ink)" strokeWidth={2} initial={{ width: 0 }} animate={{ width: y * scale }} transition={{ duration: 0.7, ease }} />
      <Label x={x0 + 10} y={170} anchor="start" size={13} weight={700}>{`y: migrate ${y}y`}</Label>
      <motion.rect x={x0 + y * scale} y={140} height={48} rx={8} fill="var(--peach)" stroke="var(--ink)" strokeWidth={2} initial={{ width: 0 }} animate={{ width: x * scale }} transition={{ duration: 0.7, delay: 0.3, ease }} />
      <Label x={x0 + y * scale + 10} y={170} anchor="start" size={13} weight={700}>{`x: data must stay secret ${x}y`}</Label>
      <motion.rect x={x0} y={240} height={48} rx={8} fill="var(--lilac)" stroke="var(--ink)" strokeWidth={2} initial={{ width: 0 }} animate={{ width: z * scale }} transition={{ duration: 0.7, delay: 0.5, ease }} />
      <Label x={x0 + 10} y={270} anchor="start" size={13} weight={700}>{`z: until a CRQC ${z}y`}</Label>
      <line x1={x0 + z * scale} y1={110} x2={x0 + z * scale} y2={380} stroke={PALETTE.bad} strokeWidth={3} />
      <Pill x={x0 + z * scale} y={112} tone="bad" size={12}>CRQC?</Pill>
      {danger && (
        <motion.rect x={x0 + z * scale} y={140} height={48} fill="url(#hatch)" initial={{ width: 0 }} animate={{ width: (x + y - z) * scale }} transition={{ duration: 0.6, delay: 0.9 }} />
      )}
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4" height="8" fill={PALETTE.bad} opacity={0.6} />
        </pattern>
      </defs>
      <Pill x={450} y={460} tone={danger ? 'bad' : 'good'} size={16}>
        {danger ? `x + y = ${x + y} > z = ${z}: exposed for ${x + y - z} years` : `x + y = ${x + y} ≤ z = ${z}: on time`}
      </Pill>
    </g>
  );
}
