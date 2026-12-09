/** Short definitions used by search. Each term points at the lesson that explains it best. */
export interface Term {
  id: string;
  term: string;
  aka?: string[];
  def: string;
  lesson: string;
  step?: number;
}

export const GLOSSARY: Term[] = [
  { id: 'kem', term: 'KEM', aka: ['key encapsulation mechanism'], def: 'Keygen, Encaps and Decaps: one side wraps a fresh shared secret under the other side’s public key.', lesson: 'what-is-a-kem' },
  { id: 'ml-kem', term: 'ML-KEM', aka: ['Kyber', 'FIPS 203'], def: 'The module-lattice KEM standardised in FIPS 203, with parameter sets 512, 768 and 1024.', lesson: 'ml-kem-steps' },
  { id: 'ml-dsa', term: 'ML-DSA', aka: ['Dilithium', 'FIPS 204'], def: 'The module-lattice signature scheme in FIPS 204, built on Fiat-Shamir with aborts.', lesson: 'ml-dsa' },
  { id: 'slh-dsa', term: 'SLH-DSA', aka: ['SPHINCS+', 'FIPS 205'], def: 'A stateless hash-based signature in FIPS 205. Small keys, large signatures, security from hash functions only.', lesson: 'slh-dsa' },
  { id: 'fn-dsa', term: 'FN-DSA', aka: ['Falcon', 'FIPS 206'], def: 'The NTRU-lattice signature based on Falcon. Compact signatures, but tricky floating-point signing.', lesson: 'sig-family' },
  { id: 'hqc', term: 'HQC', aka: ['Hamming Quasi-Cyclic'], def: 'A code-based KEM that NIST selected in March 2025 as a backup to ML-KEM.', lesson: 'kem-sizes' },
  { id: 'lwe', term: 'LWE', aka: ['learning with errors'], def: 'Given A and b = A·s + e with small noise e, recover s. Easy without noise, believed hard with it.', lesson: 'lwe' },
  { id: 'mlwe', term: 'Module-LWE', aka: ['MLWE'], def: 'LWE over small matrices of polynomials. It keeps keys compact and is the basis of ML-KEM and ML-DSA.', lesson: 'module-lattices' },
  { id: 'lattice', term: 'Lattice', def: 'Every integer combination of a set of basis vectors. Many bases describe the same lattice.', lesson: 'lattices' },
  { id: 'svp', term: 'SVP', aka: ['shortest vector problem'], def: 'Find the shortest non-zero vector in a lattice. Hard in high dimensions.', lesson: 'lattices' },
  { id: 'cvp', term: 'CVP', aka: ['closest vector problem'], def: 'Find the lattice point nearest to a target. A good basis makes it easy, a bad one makes it hard.', lesson: 'lattices' },
  { id: 'ntt', term: 'NTT', aka: ['number theoretic transform'], def: 'A finite-field version of the FFT that makes polynomial multiplication in ML-KEM and ML-DSA fast.', lesson: 'module-lattices' },
  { id: 'fo', term: 'Fujisaki-Okamoto transform', aka: ['FO transform'], def: 'Turns a passively secure encryption scheme into a KEM secure against chosen-ciphertext attacks by re-encrypting and checking.', lesson: 'ml-kem-steps' },
  { id: 'implicit-rejection', term: 'Implicit rejection', def: 'On a bad ciphertext, ML-KEM returns a pseudo-random key instead of an error, so attackers learn nothing.', lesson: 'ml-kem-steps' },
  { id: 'hndl', term: 'HNDL', aka: ['harvest now, decrypt later', 'store now decrypt later'], def: 'Record encrypted traffic today and decrypt it once a large quantum computer exists.', lesson: 'harvest-now' },
  { id: 'crqc', term: 'CRQC', aka: ['cryptographically relevant quantum computer', 'Q-Day'], def: 'A quantum computer large and reliable enough to run Shor’s algorithm against real RSA or elliptic-curve keys.', lesson: 'harvest-now' },
  { id: 'mosca', term: 'Mosca’s inequality', aka: ['x + y > z'], def: 'If data shelf-life plus migration time exceeds the time to a CRQC, you are already late.', lesson: 'harvest-now' },
  { id: 'shor', term: 'Shor’s algorithm', def: 'A quantum algorithm that factors and solves discrete logs in polynomial time, breaking RSA and ECC.', lesson: 'shor-grover' },
  { id: 'grover', term: 'Grover’s algorithm', def: 'A quantum search with a square-root speed-up. It weakens symmetric keys and hashes, but does not break them.', lesson: 'shor-grover' },
  { id: 'qubit', term: 'Qubit', def: 'The quantum unit of information. Logical qubits need many physical qubits for error correction.', lesson: 'qubits' },
  { id: 'hybrid', term: 'Hybrid key exchange', aka: ['X25519MLKEM768'], def: 'Combine a classical and a post-quantum key exchange so the session stays safe if either one holds.', lesson: 'hybrid-tls' },
  { id: 'x25519', term: 'X25519', aka: ['ECDH'], def: 'Elliptic-curve Diffie-Hellman over Curve25519. Fast and small, but broken by Shor.', lesson: 'diffie-hellman' },
  { id: 'rsa', term: 'RSA', def: 'Public-key encryption and signatures based on the hardness of factoring large numbers.', lesson: 'rsa' },
  { id: 'aes', term: 'AES', def: 'The standard block cipher. AES-256 keeps a large margin even against Grover.', lesson: 'caesar-to-aes' },
  { id: 'sha3', term: 'SHA-3 and SHAKE', aka: ['Keccak'], def: 'The Keccak-based hash family used inside ML-KEM, ML-DSA and some SLH-DSA sets.', lesson: 'hashes' },
  { id: 'wots', term: 'WOTS+', aka: ['Winternitz one-time signature'], def: 'A hash-chain one-time signature. Signing two messages with one key can leak enough to forge.', lesson: 'slh-dsa' },
  { id: 'merkle', term: 'Merkle tree', def: 'A hash tree that lets one small root public key vouch for many one-time keys.', lesson: 'slh-dsa' },
  { id: 'lms-xmss', term: 'LMS and XMSS', aka: ['stateful hash-based signatures', 'SP 800-208'], def: 'Stateful hash-based signatures. Reusing a state index can break security.', lesson: 'sig-family' },
  { id: 'cbom', term: 'CBOM', aka: ['cryptographic bill of materials', 'crypto inventory'], def: 'A machine-readable list of the algorithms, keys and certificates a system uses.', lesson: 'migration' },
  { id: 'agility', term: 'Crypto-agility', def: 'Being able to swap algorithms through configuration rather than rewriting code.', lesson: 'migration' },
  { id: 'side-channel', term: 'Side channel', aka: ['timing attack', 'constant time'], def: 'Leaking secrets through time, power or cache behaviour instead of the maths.', lesson: 'pitfalls' },
  { id: 'rejection-sampling', term: 'Rejection sampling', aka: ['Fiat-Shamir with aborts'], def: 'ML-DSA throws away signatures that would leak the key and retries.', lesson: 'ml-dsa' },
  { id: 'cnsa2', term: 'CNSA 2.0', def: 'The NSA suite for US national security systems, with ML-KEM-1024 and ML-DSA-87 and phased deadlines.', lesson: 'migration' },
];
