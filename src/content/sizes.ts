/**
 * Key, ciphertext and signature sizes in bytes.
 * ML-KEM: FIPS 203 table 3. ML-DSA: FIPS 204 table 2. SLH-DSA: FIPS 205 table 2.
 * Falcon: round 3 specification (padded signatures), the basis of the coming FN-DSA.
 * Classical sizes are the raw encodings used in TLS (ECDSA as a typical DER signature).
 */
export interface KemSize {
  id: string;
  name: string;
  pk: number;
  ct: number;
  sk: number;
  pq: boolean;
}
export interface SigSize {
  id: string;
  name: string;
  pk: number;
  sig: number;
  pq: boolean;
  family: 'classical' | 'lattice' | 'hash' | 'ntru';
}

export const KEMS: KemSize[] = [
  { id: 'x25519', name: 'X25519', pk: 32, ct: 32, sk: 32, pq: false },
  { id: 'p256', name: 'ECDH P-256', pk: 65, ct: 65, sk: 32, pq: false },
  { id: 'mlkem512', name: 'ML-KEM-512', pk: 800, ct: 768, sk: 1632, pq: true },
  { id: 'mlkem768', name: 'ML-KEM-768', pk: 1184, ct: 1088, sk: 2400, pq: true },
  { id: 'mlkem1024', name: 'ML-KEM-1024', pk: 1568, ct: 1568, sk: 3168, pq: true },
  // hybrid shares as sent in TLS: ML-KEM part first, then X25519 (RFC 10024)
  { id: 'x25519mlkem768', name: 'X25519MLKEM768', pk: 1184 + 32, ct: 1088 + 32, sk: 2400 + 32, pq: true },
];

export const SIGS: SigSize[] = [
  { id: 'ed25519', name: 'Ed25519', pk: 32, sig: 64, pq: false, family: 'classical' },
  { id: 'ecdsa', name: 'ECDSA P-256', pk: 65, sig: 72, pq: false, family: 'classical' },
  { id: 'rsa2048', name: 'RSA-2048', pk: 270, sig: 256, pq: false, family: 'classical' },
  { id: 'mldsa44', name: 'ML-DSA-44', pk: 1312, sig: 2420, pq: true, family: 'lattice' },
  { id: 'mldsa65', name: 'ML-DSA-65', pk: 1952, sig: 3309, pq: true, family: 'lattice' },
  { id: 'mldsa87', name: 'ML-DSA-87', pk: 2592, sig: 4627, pq: true, family: 'lattice' },
  { id: 'falcon512', name: 'Falcon-512', pk: 897, sig: 666, pq: true, family: 'ntru' },
  { id: 'falcon1024', name: 'Falcon-1024', pk: 1793, sig: 1280, pq: true, family: 'ntru' },
  { id: 'slh128s', name: 'SLH-DSA-128s', pk: 32, sig: 7856, pq: true, family: 'hash' },
  { id: 'slh128f', name: 'SLH-DSA-128f', pk: 32, sig: 17088, pq: true, family: 'hash' },
  { id: 'slh192s', name: 'SLH-DSA-192s', pk: 48, sig: 16224, pq: true, family: 'hash' },
  { id: 'slh256s', name: 'SLH-DSA-256s', pk: 64, sig: 29792, pq: true, family: 'hash' },
];

export const KEM_BY_ID = new Map(KEMS.map((k) => [k.id, k]));
export const SIG_BY_ID = new Map(SIGS.map((k) => [k.id, k]));

/** rough non-key bytes in an X.509 certificate (names, validity, extensions) */
export const CERT_OVERHEAD = 400;

/**
 * Bytes a TLS server sends to authenticate: leaf and intermediate certificates
 * (each carrying a public key and the issuer's signature), two SCTs, and the
 * CertificateVerify signature. A model, good for comparing algorithms.
 */
export function authBytes(leaf: SigSize, ca: SigSize = leaf, sct: SigSize = SIGS[1]) {
  const leafCert = CERT_OVERHEAD + leaf.pk + ca.sig;
  const interCert = CERT_OVERHEAD + ca.pk + ca.sig;
  return { leafCert, interCert, scts: 2 * (sct.sig + 50), certVerify: leaf.sig, total: leafCert + interCert + 2 * (sct.sig + 50) + leaf.sig };
}
