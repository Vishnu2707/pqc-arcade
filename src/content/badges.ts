export interface BadgeDef {
  id: string;
  name: string;
  tagline: string;
  /** what earns it */
  criteria: string;
  /** colour pair for the badge art */
  colors: [string, string];
  /** short glyph drawn in the middle of the badge */
  glyph: string;
  tier: 'bronze' | 'silver' | 'gold';
  skills: string[];
}

export const BADGES: BadgeDef[] = [
  // module badges
  { id: 'mod-stakes', name: 'Threat Spotter', tagline: 'Understands harvest-now, decrypt-later', criteria: 'Complete the module "The Stakes"', colors: ['#ffb98a', '#b4501a'], glyph: 'EYE', tier: 'bronze', skills: ['Threat modelling', 'Quantum risk'] },
  { id: 'mod-secret-codes', name: 'Codebreaker', tagline: 'From Caesar to AES and SHA-3', criteria: 'Complete the module "Secret Codes"', colors: ['#c8baff', '#5b3fc4'], glyph: 'A→D', tier: 'bronze', skills: ['Symmetric cryptography', 'Hash functions'] },
  { id: 'mod-public-keys', name: 'Key Exchanger', tagline: 'Diffie-Hellman, RSA and signatures', criteria: 'Complete the module "Public Keys"', colors: ['#8ff0b4', '#12693a'], glyph: 'g^ab', tier: 'bronze', skills: ['Public-key cryptography', 'Digital signatures'] },
  { id: 'mod-quantum', name: 'Qubit Wrangler', tagline: 'Knows what Shor and Grover can and cannot do', criteria: 'Complete the module "Quantum Computers"', colors: ['#9cc6ff', '#1f5fbf'], glyph: '|ψ⟩', tier: 'silver', skills: ['Quantum computing basics', "Shor's algorithm"] },
  { id: 'mod-lattices', name: 'Lattice Walker', tagline: 'Shortest vectors and learning with errors', criteria: 'Complete the module "Lattices"', colors: ['#c8baff', '#3b2a8a'], glyph: 'LWE', tier: 'silver', skills: ['Lattice cryptography', 'Module-LWE'] },
  { id: 'mod-ml-kem', name: 'KEM Engineer', tagline: 'Can explain ML-KEM (FIPS 203) end to end', criteria: 'Complete the module "ML-KEM"', colors: ['#8ff0b4', '#0d5130'], glyph: 'KEM', tier: 'gold', skills: ['ML-KEM', 'FIPS 203', 'Key encapsulation'] },
  { id: 'mod-pq-signatures', name: 'Signature Smith', tagline: 'ML-DSA, SLH-DSA, FN-DSA and LMS/XMSS', criteria: 'Complete the module "Post-Quantum Signatures"', colors: ['#ff9eac', '#8f1d30'], glyph: 'SIG', tier: 'gold', skills: ['ML-DSA', 'SLH-DSA', 'FIPS 204', 'FIPS 205'] },
  { id: 'mod-real-world', name: 'Migration Ranger', tagline: 'Hybrid TLS, CBOMs and crypto agility', criteria: 'Complete the module "PQC in the Real World"', colors: ['#ffe27a', '#8a6a00'], glyph: 'TLS', tier: 'gold', skills: ['Hybrid TLS', 'PQC migration', 'Crypto agility'] },
  { id: 'graduate', name: 'Quantum-Safe Graduate', tagline: 'Completed the full PQC Arcade course', criteria: 'Complete every lesson', colors: ['#1d1b16', '#e2b04a'], glyph: 'PQC', tier: 'gold', skills: ['Post-quantum cryptography', 'ML-KEM', 'ML-DSA', 'SLH-DSA', 'PQC migration'] },
  // challenge badges
  { id: 'ch-caesar', name: 'Shift Cracker', tagline: 'Broke a Caesar cipher by brute force', criteria: 'Solve the "Crack the Shift" challenge', colors: ['#c8baff', '#5b3fc4'], glyph: '±3', tier: 'bronze', skills: ['Cryptanalysis'] },
  { id: 'ch-frequency', name: 'Frequency Hunter', tagline: 'Broke a substitution cipher with letter counts', criteria: 'Solve the "Letter Detective" challenge', colors: ['#ffb98a', '#b4501a'], glyph: 'ETAO', tier: 'silver', skills: ['Frequency analysis'] },
  { id: 'ch-avalanche', name: 'Avalanche Rider', tagline: 'Predicted hash avalanche behaviour', criteria: 'Solve the "Avalanche" challenge', colors: ['#9cc6ff', '#1f5fbf'], glyph: '#', tier: 'bronze', skills: ['Hash functions'] },
  { id: 'ch-mosca', name: 'Risk Assessor', tagline: "Applied Mosca's inequality to real systems", criteria: 'Solve the "Mosca Triage" challenge', colors: ['#ffe27a', '#8a6a00'], glyph: 'x+y>z', tier: 'silver', skills: ['Quantum risk assessment'] },
  { id: 'ch-period', name: 'Period Finder', tagline: 'Factored a number the way Shor does', criteria: 'Solve the "Find the Period" challenge', colors: ['#9cc6ff', '#0f3f86'], glyph: 'r', tier: 'silver', skills: ["Shor's algorithm"] },
  { id: 'ch-cvp', name: 'Closest Vector', tagline: 'Solved CVP on a lattice', criteria: 'Solve the "Closest Point" challenge', colors: ['#c8baff', '#3b2a8a'], glyph: 'CVP', tier: 'silver', skills: ['Lattice problems'] },
  { id: 'ch-lwe', name: 'Noise Tamer', tagline: 'Decrypted LWE ciphertexts by rounding', criteria: 'Solve the "Round the Noise" challenge', colors: ['#8ff0b4', '#12693a'], glyph: '±e', tier: 'gold', skills: ['Learning with errors'] },
  { id: 'ch-kem-order', name: 'Handshake Choreographer', tagline: 'Ordered an ML-KEM exchange correctly', criteria: 'Solve the "KEM Sequence" challenge', colors: ['#8ff0b4', '#0d5130'], glyph: '1-2-3', tier: 'silver', skills: ['ML-KEM', 'Protocol design'] },
  { id: 'ch-sizes', name: 'Byte Counter', tagline: 'Knows PQC key and signature sizes', criteria: 'Solve the "Size Matters" challenge', colors: ['#ffb98a', '#7a3410'], glyph: 'KB', tier: 'silver', skills: ['PQC performance'] },
  { id: 'ch-picker', name: 'Algorithm Architect', tagline: 'Picked the right PQC algorithm for each job', criteria: 'Solve the "Pick the Primitive" challenge', colors: ['#ff9eac', '#8f1d30'], glyph: '✓', tier: 'gold', skills: ['PQC architecture'] },
  { id: 'ch-migration', name: 'Migration Planner', tagline: 'Prioritised a real PQC migration', criteria: 'Solve the "Migration Plan" challenge', colors: ['#ffe27a', '#5c4600'], glyph: 'CBOM', tier: 'gold', skills: ['PQC migration', 'CBOM'] },
  { id: 'ch-boss', name: 'PQC Boss', tagline: 'Beat the final boss quiz', criteria: 'Solve the "Final Boss" challenge', colors: ['#1d1b16', '#8ff0b4'], glyph: 'BOSS', tier: 'gold', skills: ['Post-quantum cryptography'] },
];

export const BADGE_BY_ID = new Map(BADGES.map((b) => [b.id, b]));

export const LEVELS = [
  { xp: 0, name: 'Qubit Rookie' },
  { xp: 150, name: 'Bit Flipper' },
  { xp: 400, name: 'Cipher Apprentice' },
  { xp: 800, name: 'Key Keeper' },
  { xp: 1300, name: 'Lattice Walker' },
  { xp: 2000, name: 'Noise Tamer' },
  { xp: 2800, name: 'KEM Engineer' },
  { xp: 3800, name: 'Signature Smith' },
  { xp: 5000, name: 'Quantum-Safe Architect' },
];

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    index: i + 1,
    name: cur.name,
    floor: cur.xp,
    next: next?.xp,
    pct: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1,
  };
}

export const XP = { step: 5, lesson: 50, quiz: 20, challenge: 150 };
