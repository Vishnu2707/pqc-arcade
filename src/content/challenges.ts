import type { QuizQ } from './types';

interface Base {
  id: string;
  title: string;
  blurb: string;
  badge: string;
  difficulty: 1 | 2 | 3;
  /** lesson to study first */
  lesson: string;
  hint: string;
  color: 'mint' | 'lilac' | 'peach' | 'sky' | 'lemon' | 'rose';
}

export type Challenge =
  | (Base & { kind: 'caesar'; cipher: string; answer: string })
  | (Base & { kind: 'freq'; cipher: string; shift: number })
  | (Base & { kind: 'quiz'; questions: QuizQ[]; pass: number })
  | (Base & { kind: 'order'; prompt: string; items: string[] })
  | (Base & { kind: 'match'; prompt: string; rows: { left: string; right: string }[] })
  | (Base & { kind: 'mosca'; z: number; systems: { name: string; x: number; y: number }[] })
  | (Base & { kind: 'period'; a: number; N: number })
  | (Base & { kind: 'cvp'; rounds: number })
  | (Base & { kind: 'lwe'; values: number[]; q: number });

export const CHALLENGES: Challenge[] = [
  {
    id: 'crack-the-shift',
    kind: 'caesar',
    title: 'Crack the Shift',
    blurb: 'An intercepted note was encrypted with a Caesar cipher. Find the shift and read it.',
    badge: 'ch-caesar',
    difficulty: 1,
    lesson: 'caesar-to-aes',
    hint: 'Turn the dial until the text reads like English. Short words like THE and AT help.',
    color: 'lilac',
    cipher: 'IWT FJPCIJB IWGTPI XH CDI HRXTCRT UXRIXDC',
    answer: 'THE QUANTUM THREAT IS NOT SCIENCE FICTION',
  },
  {
    id: 'letter-detective',
    kind: 'freq',
    title: 'Letter Detective',
    blurb: 'A longer message, a shifted alphabet and no time to try every key. Let the letter counts tell you.',
    badge: 'ch-frequency',
    difficulty: 2,
    lesson: 'caesar-to-aes',
    hint: 'In English, E is the most common letter. Find the tallest bar and work out how far it is from E.',
    color: 'peach',
    shift: 11,
    cipher:
      'ESP RCPLE XTRCLETZY TD DELCETYR. YPEHZCV EPLXD LCP CPAWLNTYR ESPTC VPJ PINSLYRP HTES XWVPX LYO EPDETYR ESPTC DTRYLEFCPD. ESP DZZYPC JZF DELCE ESP WPDD JZF HTWW CPRCPE TE.',
  },
  {
    id: 'avalanche',
    kind: 'quiz',
    title: 'Avalanche',
    blurb: 'Predict how hash functions behave before you test them in the Sandbox.',
    badge: 'ch-avalanche',
    difficulty: 1,
    lesson: 'hashes',
    hint: 'Good hashes flip about half the bits for any change, and the output size never changes.',
    color: 'sky',
    pass: 4,
    questions: [
      { q: 'SHA-256("cat") vs SHA-256("cab"): how many of the 256 output bits differ, roughly?', options: ['About 1', 'About 128', 'All 256'], answer: 1, why: 'The avalanche effect flips about half.' },
      { q: 'How long is the SHA-256 digest of a 4 GB file?', options: ['4 GB', '256 bits', 'Depends on the file'], answer: 1, why: 'Output size is fixed.' },
      { q: 'You hash "hello" twice. The digests are...', options: ['identical', 'different every time', 'reversed'], answer: 0, why: 'Hash functions are deterministic.' },
      { q: 'Best generic quantum attack on SHA-256 preimages costs about...', options: ['2^128 (Grover)', 'polynomial time (Shor)', '2^256'], answer: 0, why: 'Grover gives a square-root speed-up only.' },
      { q: 'Which of these should NOT be used for new signatures?', options: ['SHA3-256', 'SHA-1', 'SHA-384'], answer: 1, why: 'SHA-1 has practical collisions.' },
    ],
  },
  {
    id: 'mosca-triage',
    kind: 'mosca',
    title: 'Mosca Triage',
    blurb: 'You are the new CISO. A CRQC might arrive in 10 years. Which systems must start migrating now?',
    badge: 'ch-mosca',
    difficulty: 2,
    lesson: 'harvest-now',
    hint: 'For each system, add how long its data stays sensitive (x) to how long migration takes (y). If x + y > z, act now.',
    color: 'lemon',
    z: 10,
    systems: [
      { name: 'Hospital patient records', x: 25, y: 4 },
      { name: 'Live sports score feed', x: 0, y: 2 },
      { name: 'Government diplomatic cables', x: 30, y: 6 },
      { name: 'One-time login codes (SMS)', x: 0, y: 1 },
      { name: 'Bank customer statements', x: 7, y: 5 },
      { name: 'Coffee shop loyalty app', x: 1, y: 3 },
    ],
  },
  {
    id: 'find-the-period',
    kind: 'period',
    title: 'Find the Period',
    blurb: 'Do by hand what Shor’s algorithm does with qubits: find a period and factor a number.',
    badge: 'ch-period',
    difficulty: 2,
    lesson: 'rsa',
    hint: 'List 2^x mod 21 for x = 0, 1, 2, ... until you see 1 again. Then use gcd(2^(r/2) ± 1, 21).',
    color: 'sky',
    a: 2,
    N: 21,
  },
  {
    id: 'closest-point',
    kind: 'cvp',
    title: 'Closest Point',
    blurb: 'Solve the closest vector problem three times in a row. Easy in 2D. Imagine 768D.',
    badge: 'ch-cvp',
    difficulty: 2,
    lesson: 'lattices',
    hint: 'Ignore the arrows. Look at the actual distance from the diamond to each dot.',
    color: 'lilac',
    rounds: 3,
  },
  {
    id: 'round-the-noise',
    kind: 'lwe',
    title: 'Round the Noise',
    blurb: 'You are Alice. You have already subtracted a·s. Round away the noise to read Bob’s secret byte.',
    badge: 'ch-lwe',
    difficulty: 3,
    lesson: 'lwe',
    hint: 'With q = 97, values near 0 (or near 97, which wraps around to 0) mean bit 0. Values near 48 mean bit 1.',
    color: 'mint',
    q: 97,
    // 0 1 0 1 0 0 0 1 = 'Q' (0x51)
    values: [3, 51, 95, 46, 1, 94, 4, 50],
  },
  {
    id: 'kem-sequence',
    kind: 'order',
    title: 'KEM Sequence',
    blurb: 'Put an ML-KEM key exchange in the right order.',
    badge: 'ch-kem-order',
    difficulty: 1,
    lesson: 'what-is-a-kem',
    hint: 'Bob cannot encapsulate before he has Alice’s public key.',
    color: 'mint',
    prompt: 'Drag or use the arrows to order the steps from first to last.',
    items: [
      'Alice runs KeyGen and gets (ek, dk)',
      'Alice sends ek to Bob',
      'Bob runs Encaps(ek) and gets (K, c)',
      'Bob sends c to Alice',
      'Alice runs Decaps(dk, c) and gets K',
      'Both derive AES-GCM keys from K with HKDF',
    ],
  },
  {
    id: 'size-matters',
    kind: 'match',
    title: 'Size Matters',
    blurb: 'Match each value to its size in bytes. Engineers who know these numbers spot problems early.',
    badge: 'ch-sizes',
    difficulty: 2,
    lesson: 'kem-sizes',
    hint: 'Curves are tiny, ML-KEM is about a kilobyte, ML-DSA signatures are a few KB, SLH-DSA signatures are bigger still.',
    color: 'peach',
    prompt: 'Pick the size for each item.',
    rows: [
      { left: 'X25519 public key', right: '32' },
      { left: 'Ed25519 signature', right: '64' },
      { left: 'ML-KEM-768 public key', right: '1184' },
      { left: 'ML-KEM-768 ciphertext', right: '1088' },
      { left: 'ML-DSA-65 signature', right: '3309' },
      { left: 'SLH-DSA-SHA2-128s signature', right: '7856' },
    ],
  },
  {
    id: 'pick-the-primitive',
    kind: 'match',
    title: 'Pick the Primitive',
    blurb: 'Five real projects, five decisions. Choose the best post-quantum tool for each.',
    badge: 'ch-picker',
    difficulty: 3,
    lesson: 'sig-family',
    hint: 'Key exchange needs a KEM. Long-lived roots like conservative hashes. HSM-managed firmware keys can use stateful schemes.',
    color: 'rose',
    prompt: 'Choose an algorithm for each scenario.',
    rows: [
      { left: 'Web server key exchange for browsers', right: 'X25519MLKEM768' },
      { left: 'Signing API responses (general purpose)', right: 'ML-DSA-65' },
      { left: 'A 30-year root CA with minimal assumptions', right: 'SLH-DSA' },
      { left: 'Firmware signing in an HSM that tracks state', right: 'LMS / XMSS' },
      { left: 'Encrypting the stored data itself', right: 'AES-256-GCM' },
    ],
  },
  {
    id: 'migration-plan',
    kind: 'order',
    title: 'Migration Plan',
    blurb: 'Order a sensible PQC migration programme for a mid-sized company.',
    badge: 'ch-migration',
    difficulty: 3,
    lesson: 'migration',
    hint: 'You cannot prioritise what you have not found, and you should start where harvest-now risk is highest.',
    color: 'lemon',
    prompt: 'Order the phases from first to last.',
    items: [
      'Build a cryptographic inventory (CBOM) of systems and suppliers',
      'Rank assets by data lifetime and exposure (Mosca)',
      'Enable hybrid key exchange (X25519MLKEM768) on public TLS and SSH',
      'Move long-lived signing roots and firmware keys to PQ signatures',
      'Replace remaining RSA/ECC and retire legacy algorithms',
      'Keep crypto agility so the next change is configuration, not a rewrite',
    ],
  },
  {
    id: 'final-boss',
    kind: 'quiz',
    title: 'Final Boss',
    blurb: 'Eight questions across the whole course. Get seven right to beat the boss.',
    badge: 'ch-boss',
    difficulty: 3,
    lesson: 'pitfalls',
    hint: 'Revisit the recap steps of each module if you get stuck.',
    color: 'mint',
    pass: 7,
    questions: [
      { q: 'Which FIPS standard defines ML-KEM?', options: ['FIPS 203', 'FIPS 204', 'FIPS 205'], answer: 0, why: 'FIPS 203 (August 2024).' },
      { q: 'What makes LWE hard?', options: ['Large primes', 'Small errors added to linear equations', 'Elliptic curves'], answer: 1, why: 'Noise defeats elimination.' },
      { q: 'Which is NOT broken by Shor’s algorithm?', options: ['ECDSA', 'RSA', 'AES-256'], answer: 2, why: 'AES only faces Grover.' },
      { q: 'X25519MLKEM768 is secure as long as...', options: ['both parts are secure', 'either part is secure', 'neither'], answer: 1, why: 'That is the point of a hybrid.' },
      { q: 'Why does ML-DSA reject some signatures?', options: ['To save bandwidth', 'Rejection sampling hides the secret key', 'Random bugs'], answer: 1, why: 'Fiat-Shamir with aborts.' },
      { q: 'What must LMS/XMSS signers never do?', options: ['Reuse a one-time leaf', 'Sign twice per day', 'Use SHA-256'], answer: 0, why: 'They are stateful.' },
      { q: 'KyberSlash was...', options: ['a timing leak in some implementations', 'a break of the ML-KEM maths', 'a TLS downgrade'], answer: 0, why: 'Secret-dependent division timing.' },
      { q: 'Which backup KEM did NIST select in 2025?', options: ['HQC', 'SIKE', 'NTRU Prime'], answer: 0, why: 'HQC, code-based.' },
    ],
  },
];

export const CHALLENGE_BY_ID = new Map(CHALLENGES.map((c) => [c.id, c]));
