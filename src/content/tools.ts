/** Sandbox tools, listed here so the sandbox index and search share one source. */
export interface Tool {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
  /** what the visitor is looking at, in a sentence or two */
  see: string;
  /** one concrete thing to try */
  tryThis: string;
  tint: 'mint' | 'lilac' | 'peach' | 'sky' | 'lemon' | 'rose';
  worker?: boolean;
}

export const TOOLS: Tool[] = [
  {
    id: 'hash',
    title: 'Hash Lab',
    blurb: 'Watch the avalanche effect in SHA-256, SHA3-256 and SHAKE256.',
    tags: ['SHA-3', 'hash'],
    see: 'Two digests of two inputs, drawn bit by bit. Red cells are bits that differ. SHA-3 and SHAKE are used inside ML-KEM, ML-DSA and SLH-DSA.',
    tryThis: 'Change one letter in the second box. About half of the 256 bits flip, every time.',
    tint: 'lemon',
  },
  {
    id: 'kem',
    title: 'KEM Lab',
    blurb: 'Step through ML-KEM keygen, encapsulation and decapsulation, then flip any bit of the ciphertext.',
    tags: ['ML-KEM', 'FIPS 203'],
    see: 'Real ML-KEM from FIPS 203. Each byte strip shows one key or ciphertext, one cell per byte. The decapsulation key also carries a copy of ek, its hash and a secret value z used for implicit rejection.',
    tryThis: 'Run all three steps, then flip a single bit of the ciphertext. Decaps still returns 32 bytes with no error, but they no longer match.',
    tint: 'mint',
    worker: true,
  },
  {
    id: 'sig',
    title: 'Signature Lab',
    blurb: 'Sign and verify with ML-DSA, SLH-DSA, Falcon and Ed25519. Tamper and compare sizes and speed.',
    tags: ['ML-DSA', 'SLH-DSA', 'Falcon', 'FIPS 204', 'FIPS 205'],
    see: 'One key pair per algorithm, a signature over your message, and the verdict. The charts collect every algorithm you try. Falcon here is the Round 3 design that FN-DSA is based on; FN-DSA itself is not final yet.',
    tryThis: 'Sign the same message with ML-DSA-65, SLH-DSA-128f and Falcon-512, then compare signature bytes and signing time.',
    tint: 'rose',
    worker: true,
  },
  {
    id: 'hybrid',
    title: 'Hybrid Lab',
    blurb: 'Combine X25519 and ML-KEM-768 the way TLS 1.3 does, then break one half.',
    tags: ['hybrid', 'TLS', 'X25519MLKEM768'],
    see: 'The two key shares as TLS 1.3 sends them for X25519MLKEM768, ML-KEM first. Both 32-byte secrets are joined and go into HKDF-Extract, which is where the TLS key schedule starts.',
    tryThis: 'Mark X25519 as broken, as a quantum attacker could. The session key stays out of reach until ML-KEM is broken too.',
    tint: 'sky',
  },
  {
    id: 'lattice',
    title: 'Lattice Playground',
    blurb: 'Drag a 2D basis, reduce it step by step and play closest-vector.',
    tags: ['lattice', 'CVP', 'reduction'],
    see: 'A 2D lattice and the basis that describes it. The yellow cell has the same area for every basis of the lattice. Lagrange-Gauss reduction is the 2D case of what LLL does in many dimensions.',
    tryThis: 'Switch on Babai rounding with the skewed starting basis and note how often it misses. Reduce the basis and play again.',
    tint: 'lilac',
  },
  {
    id: 'lwe',
    title: 'LWE Toy',
    blurb: 'Encrypt single bits with tiny LWE parameters and watch noise break decryption.',
    tags: ['LWE', 'noise', 'Regev'],
    see: 'A toy Regev-style scheme with q = 97. The public key is A and b = A·s + e. Encrypting adds up some rows; decrypting removes u·s and leaves the bit plus the summed noise.',
    tryThis: 'Raise the noise bound until the failure curve leaves zero. That is the trade-off ML-KEM tunes with its own noise and modulus.',
    tint: 'peach',
  },
  {
    id: 'hashsig',
    title: 'Hash-Based Signatures',
    blurb: 'Lamport one-time signatures, why reuse is fatal, and a Merkle tree with authentication paths.',
    tags: ['Lamport', 'Merkle', 'LMS', 'XMSS', 'SLH-DSA'],
    see: 'A Lamport key signs by revealing one secret per digest bit. This toy signs 16 bits so the forgery search finishes in seconds; the real scheme signs 256. The tree shows how many one-time keys hide behind one root.',
    tryThis: 'Sign two different messages with the same key, then ask the worker to forge a third. Then pick a leaf and follow its authentication path to the root.',
    tint: 'lemon',
    worker: true,
  },
  {
    id: 'handshake',
    title: 'Handshake Builder',
    blurb: 'Pick a key exchange and signatures, then see the TLS 1.3 byte budget, packets and round trips.',
    tags: ['TLS 1.3', 'QUIC', 'MTU', 'certificates'],
    see: 'An approximate size model of a full TLS 1.3 handshake. Key shares and signatures use exact algorithm sizes; names, extensions and framing are rough fixed costs.',
    tryThis: 'Keep X25519MLKEM768 and move every certificate to ML-DSA-65. Then try SLH-DSA-128s for the root and intermediate and watch the round-trip check.',
    tint: 'sky',
  },
  {
    id: 'bench',
    title: 'Benchmark Bench',
    blurb: 'Time keygen, sign or encapsulate, and verify or decapsulate on this device, in a worker.',
    tags: ['performance', 'ML-KEM', 'ML-DSA', 'SLH-DSA'],
    see: 'Median times over N runs on your own device, with each job in a Web Worker so the page stays responsive. The bars use a log scale because the spread is wide.',
    tryThis: 'Run with 20 rounds and compare ML-DSA-65 signing with SLH-DSA-128f. Then compare ML-KEM-768 with X25519.',
    tint: 'mint',
    worker: true,
  },
  {
    id: 'mosca',
    title: 'Mosca Calculator',
    blurb: 'Shelf-life, migration time and a threat estimate in. A risk timeline out.',
    tags: ['Mosca', 'risk', 'planning'],
    see: 'Mosca’s inequality on a timeline. If data must stay secret for x years and migration takes y years, anything sent before migration ends is exposed when a quantum computer arrives at z.',
    tryThis: 'Load the health records preset and find the smallest z that keeps you safe. Expert estimates for z differ, so try several values.',
    tint: 'peach',
  },
  {
    id: 'cert',
    title: 'Certificate Inspector',
    blurb: 'Paste a PEM certificate and see its algorithms, key sizes and quantum risk.',
    tags: ['X.509', 'PKI', 'ML-DSA'],
    see: 'Each certificate in the PEM text is decoded in your browser. Algorithms are named from their OIDs, including the ML-DSA, SLH-DSA and ML-KEM identifiers.',
    tryThis: 'Compare the size of the ECDSA sample with the ML-DSA-65 sample. Then paste a certificate exported from your own browser.',
    tint: 'rose',
  },
];

export const TOOL_BY_ID = new Map(TOOLS.map((t) => [t.id, t]));
/** old tab ids that now live inside another tool */
export const TOOL_ALIASES: Record<string, string> = { dsa: 'sig', slh: 'sig' };
