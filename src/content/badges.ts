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
  /** single-puzzle challenge badges from the first version; still verifiable, no longer earnable */
  legacy?: boolean;
}

export const BADGES: BadgeDef[] = [
  // module badges
  { id: 'mod-stakes', name: 'Threat Spotter', tagline: 'Knows what cryptography protects and how', criteria: 'Complete the module "What Is Cryptography?"', colors: ['#ffb98a', '#b4501a'], glyph: 'EYE', tier: 'bronze', skills: ['Threat modelling', 'Quantum risk'] },
  { id: 'mod-everyday', name: 'Field Observer', tagline: 'Sees cryptography in the web, money, phones and the grid', criteria: 'Complete the module "Where Cryptography Works"', colors: ['#9cc6ff', '#1f5fbf'], glyph: 'WWW', tier: 'bronze', skills: ['Applied cryptography', 'Security basics'] },
  { id: 'mod-secret-codes', name: 'Codebreaker', tagline: 'From Caesar to AES and SHA-3', criteria: 'Complete the module "How Secret Codes Work"', colors: ['#c8baff', '#5b3fc4'], glyph: 'A→D', tier: 'bronze', skills: ['Symmetric cryptography', 'Hash functions'] },
  { id: 'mod-public-keys', name: 'Key Exchanger', tagline: 'Diffie-Hellman, RSA and signatures', criteria: 'Complete the module "Sharing Secrets With Strangers"', colors: ['#8ff0b4', '#12693a'], glyph: 'g^ab', tier: 'bronze', skills: ['Public-key cryptography', 'Digital signatures'] },
  { id: 'mod-quantum', name: 'Qubit Wrangler', tagline: 'Harvest-now risk, Shor and Grover', criteria: 'Complete the module "Why Quantum Computers Matter"', colors: ['#9cc6ff', '#1f5fbf'], glyph: '|ψ⟩', tier: 'silver', skills: ['Quantum computing basics', "Shor's algorithm"] },
  { id: 'mod-lattices', name: 'Lattice Walker', tagline: 'Shortest vectors and learning with errors', criteria: 'Complete the module "Lattices"', colors: ['#c8baff', '#3b2a8a'], glyph: 'LWE', tier: 'silver', skills: ['Lattice cryptography', 'Module-LWE'] },
  { id: 'mod-ml-kem', name: 'KEM Engineer', tagline: 'Can explain ML-KEM (FIPS 203) end to end', criteria: 'Complete the module "ML-KEM"', colors: ['#8ff0b4', '#0d5130'], glyph: 'KEM', tier: 'gold', skills: ['ML-KEM', 'FIPS 203', 'Key encapsulation'] },
  { id: 'mod-pq-signatures', name: 'Signature Smith', tagline: 'ML-DSA, SLH-DSA, FN-DSA and LMS/XMSS', criteria: 'Complete the module "Post-Quantum Signatures"', colors: ['#ff9eac', '#8f1d30'], glyph: 'SIG', tier: 'gold', skills: ['ML-DSA', 'SLH-DSA', 'FIPS 204', 'FIPS 205'] },
  { id: 'mod-real-world', name: 'Migration Ranger', tagline: 'Hybrid TLS, CBOMs and crypto agility', criteria: 'Complete the module "PQC in the Real World"', colors: ['#ffe27a', '#8a6a00'], glyph: 'TLS', tier: 'gold', skills: ['Hybrid TLS', 'PQC migration', 'Crypto agility'] },
  { id: 'mod-pq-networks', name: 'Packet Pathfinder', tagline: 'PQ key exchange in TLS, QUIC, SSH, IPsec and messengers', criteria: 'Complete the module "Networks and Protocols"', colors: ['#9cc6ff', '#0f3f86'], glyph: 'NET', tier: 'gold', skills: ['TLS 1.3', 'IKEv2', 'SSH', 'Protocol engineering'] },
  { id: 'mod-algorithms-inside', name: 'Algorithm Anatomist', tagline: 'Inside ML-KEM, ML-DSA, SLH-DSA, FN-DSA and HQC', criteria: 'Complete the module "Inside the Algorithms"', colors: ['#c8baff', '#3b2a8a'], glyph: 'NTT', tier: 'gold', skills: ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'FN-DSA', 'HQC'] },
  { id: 'mod-implementation-security', name: 'Side-Channel Sentry', tagline: 'Constant time, faults, randomness and testing', criteria: 'Complete the module "Implementation Security"', colors: ['#ff9eac', '#8f1d30'], glyph: 'Δt', tier: 'gold', skills: ['Constant-time code', 'Fault attacks', 'Crypto testing'] },
  { id: 'mod-migration-engineering', name: 'Migration Architect', tagline: 'Inventory, agility, PKI and real deadlines', criteria: 'Complete the module "Migration Engineering"', colors: ['#ffb98a', '#7a3410'], glyph: 'PLAN', tier: 'gold', skills: ['PQC migration', 'CBOM', 'PKI planning'] },
  { id: 'mod-quantum-toolbox', name: 'Quantum Realist', tagline: 'QKD, QRNGs and what a CRQC would need', criteria: 'Complete the module "PQC and the Quantum Toolbox"', colors: ['#8ff0b4', '#12693a'], glyph: 'QKD', tier: 'silver', skills: ['QKD', 'QRNG', 'Quantum resource estimates'] },
  { id: 'graduate', name: 'Quantum-Safe Graduate', tagline: 'Completed the full PQC Arcade course', criteria: 'Complete every lesson', colors: ['#1d1b16', '#e2b04a'], glyph: 'PQC', tier: 'gold', skills: ['Post-quantum cryptography', 'ML-KEM', 'ML-DSA', 'SLH-DSA', 'PQC migration'] },
  // lab badges: earned only when every task in the lab passes
  { id: 'lab-cipher-bootcamp', name: 'Cipher Cadet', tagline: 'Broke two classical ciphers and sized up AES', criteria: 'Pass every task in the "Cipher Bootcamp" lab', colors: ['#c8baff', '#5b3fc4'], glyph: '±k', tier: 'bronze', skills: ['Cryptanalysis', 'Symmetric cryptography'] },
  { id: 'lab-hash-forensics', name: 'Hash Detective', tagline: 'Found a weak fingerprint and did the birthday maths', criteria: 'Pass every task in the "Hash Forensics" lab', colors: ['#9cc6ff', '#1f5fbf'], glyph: '#', tier: 'bronze', skills: ['Hash functions', 'Code review'] },
  { id: 'lab-harvest-triage', name: 'Harvest Hunter', tagline: 'Triaged systems and recorded sessions for quantum risk', criteria: 'Pass every task in the "Harvest Triage" lab', colors: ['#ffb98a', '#b4501a'], glyph: 'x+y>z', tier: 'bronze', skills: ['Quantum risk assessment', 'Threat modelling'] },
  { id: 'lab-shor-by-hand', name: 'Shor Apprentice', tagline: 'Factored numbers through period finding', criteria: 'Pass every task in the "Shor by Hand" lab', colors: ['#9cc6ff', '#0f3f86'], glyph: 'r', tier: 'silver', skills: ["Shor's algorithm", "Grover's algorithm"] },
  { id: 'lab-lattice-lockpick', name: 'Lattice Lockpick', tagline: 'Solved CVP and decoded an LWE message', criteria: 'Pass every task in the "Lattice Lockpick" lab', colors: ['#c8baff', '#3b2a8a'], glyph: 'CVP', tier: 'silver', skills: ['Lattice problems', 'Learning with errors'] },
  { id: 'lab-kem-in-the-wild', name: 'KEM Field Agent', tagline: 'Ran and tampered with real ML-KEM', criteria: 'Pass every task in the "KEM in the Wild" lab', colors: ['#8ff0b4', '#0d5130'], glyph: 'KEM', tier: 'silver', skills: ['ML-KEM', 'Hybrid key exchange'] },
  { id: 'lab-signature-clinic', name: 'Signature Medic', tagline: 'Tested ML-DSA and fixed a stateful signer', criteria: 'Pass every task in the "Signature Clinic" lab', colors: ['#ff9eac', '#8f1d30'], glyph: 'SIG', tier: 'silver', skills: ['ML-DSA', 'SLH-DSA', 'LMS'] },
  { id: 'lab-handshake-inspector', name: 'Packet Inspector', tagline: 'Read ClientHellos and did QUIC budget maths', criteria: 'Pass every task in the "Handshake Inspector" lab', colors: ['#9cc6ff', '#1f5fbf'], glyph: 'TLS', tier: 'gold', skills: ['TLS 1.3', 'QUIC', 'Network analysis'] },
  { id: 'lab-side-channel-hunt', name: 'Timing Hunter', tagline: 'Found timing leaks in C and sized the attack', criteria: 'Pass every task in the "Side-Channel Hunt" lab', colors: ['#ff9eac', '#5c0f1f'], glyph: 'Δt', tier: 'gold', skills: ['Side channels', 'Constant-time code'] },
  { id: 'lab-stateful-keys', name: 'State Keeper', tagline: 'Ran a stateful signing service safely', criteria: 'Pass every task in the "Stateful Keys" lab', colors: ['#ffe27a', '#8a6a00'], glyph: 'LMS', tier: 'gold', skills: ['LMS', 'XMSS', 'HSM operations'] },
  { id: 'lab-migration-war-room', name: 'Migration Commander', tagline: 'Planned a full PQC migration with real deadlines', criteria: 'Pass every task in the "Migration War Room" lab', colors: ['#ffb98a', '#7a3410'], glyph: 'CBOM', tier: 'gold', skills: ['PQC migration', 'CBOM', 'Risk prioritisation'] },
  { id: 'lab-quantum-toolbox', name: 'Toolbox Tactician', tagline: 'Checked QKD physics and policy against PQC', criteria: 'Pass every task in the "Quantum Toolbox" lab', colors: ['#8ff0b4', '#12693a'], glyph: 'QKD', tier: 'silver', skills: ['QKD', 'QRNG', 'Quantum resource estimates'] },
  // single-puzzle challenge badges from the first version
  { id: 'ch-caesar', name: 'Shift Cracker', tagline: 'Broke a Caesar cipher by brute force', criteria: 'Solve the "Crack the Shift" challenge', colors: ['#c8baff', '#5b3fc4'], glyph: '±3', tier: 'bronze', skills: ['Cryptanalysis'], legacy: true },
  { id: 'ch-frequency', name: 'Frequency Hunter', tagline: 'Broke a substitution cipher with letter counts', criteria: 'Solve the "Letter Detective" challenge', colors: ['#ffb98a', '#b4501a'], glyph: 'ETAO', tier: 'silver', skills: ['Frequency analysis'], legacy: true },
  { id: 'ch-avalanche', name: 'Avalanche Rider', tagline: 'Predicted hash avalanche behaviour', criteria: 'Solve the "Avalanche" challenge', colors: ['#9cc6ff', '#1f5fbf'], glyph: '#', tier: 'bronze', skills: ['Hash functions'], legacy: true },
  { id: 'ch-mosca', name: 'Risk Assessor', tagline: "Applied Mosca's inequality to real systems", criteria: 'Solve the "Mosca Triage" challenge', colors: ['#ffe27a', '#8a6a00'], glyph: 'x+y>z', tier: 'silver', skills: ['Quantum risk assessment'], legacy: true },
  { id: 'ch-period', name: 'Period Finder', tagline: 'Factored a number the way Shor does', criteria: 'Solve the "Find the Period" challenge', colors: ['#9cc6ff', '#0f3f86'], glyph: 'r', tier: 'silver', skills: ["Shor's algorithm"], legacy: true },
  { id: 'ch-cvp', name: 'Closest Vector', tagline: 'Solved CVP on a lattice', criteria: 'Solve the "Closest Point" challenge', colors: ['#c8baff', '#3b2a8a'], glyph: 'CVP', tier: 'silver', skills: ['Lattice problems'], legacy: true },
  { id: 'ch-lwe', name: 'Noise Tamer', tagline: 'Decrypted LWE ciphertexts by rounding', criteria: 'Solve the "Round the Noise" challenge', colors: ['#8ff0b4', '#12693a'], glyph: '±e', tier: 'gold', skills: ['Learning with errors'], legacy: true },
  { id: 'ch-kem-order', name: 'Handshake Choreographer', tagline: 'Ordered an ML-KEM exchange correctly', criteria: 'Solve the "KEM Sequence" challenge', colors: ['#8ff0b4', '#0d5130'], glyph: '1-2-3', tier: 'silver', skills: ['ML-KEM', 'Protocol design'], legacy: true },
  { id: 'ch-sizes', name: 'Byte Counter', tagline: 'Knows PQC key and signature sizes', criteria: 'Solve the "Size Matters" challenge', colors: ['#ffb98a', '#7a3410'], glyph: 'KB', tier: 'silver', skills: ['PQC performance'], legacy: true },
  { id: 'ch-picker', name: 'Algorithm Architect', tagline: 'Picked the right PQC algorithm for each job', criteria: 'Solve the "Pick the Primitive" challenge', colors: ['#ff9eac', '#8f1d30'], glyph: '✓', tier: 'gold', skills: ['PQC architecture'], legacy: true },
  { id: 'ch-migration', name: 'Migration Planner', tagline: 'Prioritised a real PQC migration', criteria: 'Solve the "Migration Plan" challenge', colors: ['#ffe27a', '#5c4600'], glyph: 'CBOM', tier: 'gold', skills: ['PQC migration', 'CBOM'], legacy: true },
  { id: 'ch-boss', name: 'PQC Boss', tagline: 'Beat the final boss quiz', criteria: 'Solve the "Final Boss" challenge', colors: ['#1d1b16', '#8ff0b4'], glyph: 'BOSS', tier: 'gold', skills: ['Post-quantum cryptography'], legacy: true },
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
