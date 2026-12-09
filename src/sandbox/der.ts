/** A small DER reader: just enough of X.509 to show algorithms, names, dates and key sizes. */

export interface Node {
  tag: number;
  start: number; // offset of the tag byte
  hdr: number; // header length
  len: number;
  bytes: Uint8Array; // the content
  kids?: Node[];
}

export function parse(buf: Uint8Array, start = 0, end = buf.length): Node[] {
  const out: Node[] = [];
  let i = start;
  while (i < end) {
    const tag = buf[i];
    let len = buf[i + 1];
    let hdr = 2;
    if (len & 0x80) {
      const n = len & 0x7f;
      if (n < 1 || n > 4) throw new Error('unsupported length');
      len = 0;
      for (let k = 0; k < n; k++) len = len * 256 + buf[i + 2 + k];
      hdr += n;
    }
    if (i + hdr + len > end) throw new Error('truncated DER');
    const bytes = buf.subarray(i + hdr, i + hdr + len);
    const node: Node = { tag, start: i, hdr, len, bytes };
    // constructed types, plus explicit context tags
    if (tag & 0x20) node.kids = parse(buf, i + hdr, i + hdr + len);
    out.push(node);
    i += hdr + len;
  }
  return out;
}

export function oid(b: Uint8Array) {
  const parts = [Math.floor(b[0] / 40), b[0] % 40];
  let v = 0;
  for (let i = 1; i < b.length; i++) {
    v = v * 128 + (b[i] & 0x7f);
    if (!(b[i] & 0x80)) {
      parts.push(v);
      v = 0;
    }
  }
  return parts.join('.');
}

const td = new TextDecoder();
function time(n: Node) {
  const s = td.decode(n.bytes);
  const full = n.tag === 0x17 ? (Number(s.slice(0, 2)) >= 50 ? '19' : '20') + s : s;
  return `${full.slice(0, 4)}-${full.slice(4, 6)}-${full.slice(6, 8)}`;
}
function name(n: Node) {
  const parts: string[] = [];
  for (const set of n.kids ?? [])
    for (const atv of set.kids ?? []) {
      const [o, v] = atv.kids ?? [];
      const key = { '2.5.4.3': 'CN', '2.5.4.10': 'O', '2.5.4.6': 'C', '2.5.4.11': 'OU' }[oid(o.bytes)];
      if (key) parts.push(`${key}=${td.decode(v.bytes)}`);
    }
  return parts.join(', ');
}

export interface AlgInfo {
  name: string;
  quantum: 'vulnerable' | 'pq' | 'unknown';
}

const PQ: Record<string, string> = {
  '2.16.840.1.101.3.4.3.17': 'ML-DSA-44',
  '2.16.840.1.101.3.4.3.18': 'ML-DSA-65',
  '2.16.840.1.101.3.4.3.19': 'ML-DSA-87',
  '2.16.840.1.101.3.4.3.20': 'SLH-DSA-SHA2-128s',
  '2.16.840.1.101.3.4.3.21': 'SLH-DSA-SHA2-128f',
  '2.16.840.1.101.3.4.3.22': 'SLH-DSA-SHA2-192s',
  '2.16.840.1.101.3.4.3.23': 'SLH-DSA-SHA2-192f',
  '2.16.840.1.101.3.4.3.24': 'SLH-DSA-SHA2-256s',
  '2.16.840.1.101.3.4.3.25': 'SLH-DSA-SHA2-256f',
  '2.16.840.1.101.3.4.3.26': 'SLH-DSA-SHAKE-128s',
  '2.16.840.1.101.3.4.3.27': 'SLH-DSA-SHAKE-128f',
  '2.16.840.1.101.3.4.3.28': 'SLH-DSA-SHAKE-192s',
  '2.16.840.1.101.3.4.3.29': 'SLH-DSA-SHAKE-192f',
  '2.16.840.1.101.3.4.3.30': 'SLH-DSA-SHAKE-256s',
  '2.16.840.1.101.3.4.3.31': 'SLH-DSA-SHAKE-256f',
  '2.16.840.1.101.3.4.4.1': 'ML-KEM-512',
  '2.16.840.1.101.3.4.4.2': 'ML-KEM-768',
  '2.16.840.1.101.3.4.4.3': 'ML-KEM-1024',
};
const CLASSIC: Record<string, string> = {
  '1.2.840.113549.1.1.1': 'RSA',
  '1.2.840.113549.1.1.5': 'RSA with SHA-1',
  '1.2.840.113549.1.1.10': 'RSA-PSS',
  '1.2.840.113549.1.1.11': 'RSA with SHA-256',
  '1.2.840.113549.1.1.12': 'RSA with SHA-384',
  '1.2.840.113549.1.1.13': 'RSA with SHA-512',
  '1.2.840.10045.2.1': 'EC',
  '1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
  '1.2.840.10045.4.3.3': 'ECDSA with SHA-384',
  '1.2.840.10045.4.3.4': 'ECDSA with SHA-512',
  '1.3.101.110': 'X25519',
  '1.3.101.111': 'X448',
  '1.3.101.112': 'Ed25519',
  '1.3.101.113': 'Ed448',
};
const CURVES: Record<string, string> = { '1.2.840.10045.3.1.7': 'P-256', '1.3.132.0.34': 'P-384', '1.3.132.0.35': 'P-521', '1.3.132.0.10': 'secp256k1' };

export function alg(o: string): AlgInfo {
  if (PQ[o]) return { name: PQ[o], quantum: 'pq' };
  if (CLASSIC[o]) return { name: CLASSIC[o], quantum: 'vulnerable' };
  return { name: o, quantum: 'unknown' };
}

export interface CertInfo {
  size: number;
  subject: string;
  issuer: string;
  notBefore: string;
  notAfter: string;
  keyAlg: AlgInfo;
  keyDetail: string;
  keyBytes: number;
  sigAlg: AlgInfo;
  sigBytes: number;
  selfSigned: boolean;
}

export function inspect(der: Uint8Array): CertInfo {
  const [cert] = parse(der);
  const [tbs, sigAlgSeq, sigVal] = cert.kids ?? [];
  if (!tbs?.kids || !sigAlgSeq?.kids || !sigVal) throw new Error('not an X.509 certificate');
  const f = tbs.kids[0].tag === 0xa0 ? tbs.kids.slice(1) : tbs.kids;
  const [, , issuer, validity, subject, spki] = f;
  const [keyAlgSeq, keyBits] = spki.kids ?? [];
  const keyOid = oid(keyAlgSeq.kids![0].bytes);
  const keyAlg = alg(keyOid);
  const keyBytes = keyBits.bytes.length - 1; // first byte counts unused bits
  let keyDetail = '';
  if (keyAlg.name === 'EC') {
    const c = keyAlgSeq.kids![1] ? oid(keyAlgSeq.kids![1].bytes) : '';
    keyDetail = CURVES[c] ?? c;
  } else if (keyAlg.name === 'RSA') {
    const [rsa] = parse(keyBits.bytes, 1);
    const n = rsa.kids![0].bytes;
    let lead = 0;
    while (n[lead] === 0) lead++;
    keyDetail = `${(n.length - lead) * 8 - Math.clz32(n[lead]) + 24} bits`;
  }
  const s = name(subject);
  const is = name(issuer);
  return {
    size: der.length,
    subject: s,
    issuer: is,
    notBefore: time(validity.kids![0]),
    notAfter: time(validity.kids![1]),
    keyAlg,
    keyDetail,
    keyBytes,
    sigAlg: alg(oid(sigAlgSeq.kids[0].bytes)),
    sigBytes: sigVal.bytes.length - 1,
    selfSigned: s === is,
  };
}

/** every CERTIFICATE block in a PEM bundle, decoded to DER */
export function pemBlocks(text: string): Uint8Array[] {
  const re = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/g;
  const out: Uint8Array[] = [];
  for (const m of text.matchAll(re)) {
    const bin = atob(m[1].replace(/\s+/g, ''));
    out.push(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }
  return out;
}
