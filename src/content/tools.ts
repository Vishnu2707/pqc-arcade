/** Sandbox tools, listed here so the sandbox index and search share one source. */
export interface Tool {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
}

export const TOOLS: Tool[] = [
  { id: 'kem', title: 'KEM Lab', blurb: 'Run ML-KEM keygen, encapsulation and decapsulation, then flip a bit in the ciphertext.', tags: ['ML-KEM', 'FIPS 203'] },
  { id: 'dsa', title: 'ML-DSA Lab', blurb: 'Sign and verify with ML-DSA, then tamper with the message.', tags: ['ML-DSA', 'FIPS 204'] },
  { id: 'slh', title: 'SLH-DSA Lab', blurb: 'Hash-based signatures: tiny keys, large signatures.', tags: ['SLH-DSA', 'FIPS 205'] },
  { id: 'hybrid', title: 'Hybrid Lab', blurb: 'Combine X25519 and ML-KEM-768 the way TLS does.', tags: ['hybrid', 'TLS'] },
  { id: 'hash', title: 'Hash Lab', blurb: 'Watch the avalanche effect in SHA-256, SHA3-256 and SHAKE256.', tags: ['SHA-3', 'hash'] },
];

export const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));
