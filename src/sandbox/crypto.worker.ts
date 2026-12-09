/// <reference lib="webworker" />
/**
 * All the slow crypto for the sandbox runs here so the page never freezes.
 * Messages are { id, op, args }. Replies are { id, ok, result } or
 * { id, progress } while a long job runs.
 */
import { ml_kem512, ml_kem768, ml_kem1024 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import { slh_dsa_sha2_128f, slh_dsa_sha2_128s } from '@noble/post-quantum/slh-dsa.js';
import { falcon512 } from '@noble/post-quantum/falcon.js';
import { ed25519, x25519 } from '@noble/curves/ed25519.js';
import { p256 } from '@noble/curves/nist.js';
import { sha256 } from '@noble/hashes/sha2.js';
import type { KemId, SigId, BenchRow } from './algos';

type Bytes = Uint8Array;
const KEMS = { 'ML-KEM-512': ml_kem512, 'ML-KEM-768': ml_kem768, 'ML-KEM-1024': ml_kem1024 } as const;
const SIGS = {
  'ML-DSA-44': ml_dsa44,
  'ML-DSA-65': ml_dsa65,
  'ML-DSA-87': ml_dsa87,
  'SLH-DSA-SHA2-128f': slh_dsa_sha2_128f,
  'SLH-DSA-SHA2-128s': slh_dsa_sha2_128s,
  'Falcon-512': falcon512,
  Ed25519: ed25519,
  'ECDSA P-256': p256,
} as const;

/**
 * Browsers coarsen performance.now() (often to 100 µs without cross-origin
 * isolation), so fast operations are repeated until the batch takes a few ms.
 */
const time = <T>(f: () => T): [T, number] => {
  let reps = 1;
  for (;;) {
    let r!: T;
    const t0 = performance.now();
    for (let i = 0; i < reps; i++) r = f();
    const dt = performance.now() - t0;
    if (dt >= 3 || reps >= 4096) return [r, dt / reps];
    reps *= dt < 0.3 ? 16 : 4;
  }
};
const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

type Post = (msg: unknown) => void;

const ops: Record<string, (args: never, progress: Post) => unknown> = {
  kemKeygen: ({ alg }: { alg: KemId }) => {
    const [k, ms] = time(() => KEMS[alg].keygen());
    return { pk: k.publicKey, sk: k.secretKey, ms };
  },
  kemEncaps: ({ alg, pk }: { alg: KemId; pk: Bytes }) => {
    const [r, ms] = time(() => KEMS[alg].encapsulate(pk));
    return { ct: r.cipherText, ss: r.sharedSecret, ms };
  },
  kemDecaps: ({ alg, ct, sk }: { alg: KemId; ct: Bytes; sk: Bytes }) => {
    const [ss, ms] = time(() => KEMS[alg].decapsulate(ct, sk));
    return { ss, ms };
  },
  sigKeygen: ({ alg }: { alg: SigId }) => {
    const [k, ms] = time(() => SIGS[alg].keygen());
    return { pk: k.publicKey, sk: k.secretKey, ms };
  },
  sigSign: ({ alg, sk, msg }: { alg: SigId; sk: Bytes; msg: Bytes }) => {
    const [sig, ms] = time(() => SIGS[alg].sign(msg, sk));
    return { sig, ms };
  },
  sigVerify: ({ alg, sig, msg, pk }: { alg: SigId; sig: Bytes; msg: Bytes; pk: Bytes }) => {
    const [ok, ms] = time(() => {
      try {
        return SIGS[alg].verify(sig, msg, pk);
      } catch {
        return false;
      }
    });
    return { ok, ms };
  },
  bench: ({ algs, n }: { algs: string[]; n: number }, progress) => {
    const rows: BenchRow[] = [];
    const msg = new TextEncoder().encode('benchmark message');
    for (const alg of algs) {
      const a: number[] = [];
      const b: number[] = [];
      const c: number[] = [];
      let sizes = { pk: 0, sk: 0, out: 0 };
      // hash-based signing is slow, so it gets fewer rounds
      const rounds = alg.startsWith('SLH') ? Math.min(n, alg.endsWith('s') ? 2 : 5) : n;
      for (let i = 0; i < rounds; i++) {
        if (alg in KEMS) {
          const kem = KEMS[alg as KemId];
          const [k, t1] = time(() => kem.keygen());
          const [e, t2] = time(() => kem.encapsulate(k.publicKey));
          const [, t3] = time(() => kem.decapsulate(e.cipherText, k.secretKey));
          a.push(t1), b.push(t2), c.push(t3);
          sizes = { pk: k.publicKey.length, sk: k.secretKey.length, out: e.cipherText.length };
        } else if (alg === 'X25519') {
          const [k, t1] = time(() => x25519.keygen());
          const peer = x25519.keygen();
          const [, t2] = time(() => x25519.getSharedSecret(peer.secretKey, k.publicKey));
          const [, t3] = time(() => x25519.getSharedSecret(k.secretKey, peer.publicKey));
          a.push(t1), b.push(t2), c.push(t3);
          sizes = { pk: 32, sk: 32, out: 32 };
        } else {
          const s = SIGS[alg as SigId];
          const [k, t1] = time(() => s.keygen());
          const [sig, t2] = time(() => s.sign(msg, k.secretKey));
          const [, t3] = time(() => s.verify(sig, msg, k.publicKey));
          a.push(t1), b.push(t2), c.push(t3);
          sizes = { pk: k.publicKey.length, sk: k.secretKey.length, out: sig.length };
        }
      }
      rows.push({ alg, rounds, keygen: median(a), op: median(b), check: median(c), ...sizes });
      progress({ done: rows.length, of: algs.length, rows });
    }
    return rows;
  },
  /** search for a message whose toy 16-bit digest only uses revealed Lamport secrets */
  forge: ({ revealed, prefix, limit }: { revealed: [boolean, boolean][]; prefix: string; limit: number }, progress) => {
    const enc = new TextEncoder();
    for (let i = 0; i < limit; i++) {
      const m = `${prefix} #${i}`;
      const d = sha256(enc.encode(m));
      let ok = true;
      for (let j = 0; j < 16 && ok; j++) ok = revealed[j][(d[j >> 3] >> (7 - (j & 7))) & 1];
      if (ok) return { msg: m, tries: i + 1 };
      if (i % 20000 === 0) progress({ tries: i });
    }
    return { msg: null, tries: limit };
  },
};

self.onmessage = (e: MessageEvent<{ id: number; op: string; args: unknown }>) => {
  const { id, op, args } = e.data;
  const post: Post = (progress) => self.postMessage({ id, progress });
  try {
    const result = ops[op](args as never, post);
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
