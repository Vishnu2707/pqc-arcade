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
  { id: 'crqc', term: 'CRQC', aka: ['cryptographically relevant quantum computer', 'Q-Day'], def: 'A quantum computer large and reliable enough to run Shor’s algorithm against real RSA or elliptic-curve keys.', lesson: 'crqc-resources' },
  { id: 'mosca', term: 'Mosca’s inequality', aka: ['x + y > z'], def: 'If data shelf-life plus migration time exceeds the time to a CRQC, you are already late.', lesson: 'deadlines-mosca' },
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
  { id: 'lms-xmss', term: 'LMS and XMSS', aka: ['stateful hash-based signatures', 'SP 800-208'], def: 'Stateful hash-based signatures. Reusing a state index can break security.', lesson: 'stateful-sigs' },
  { id: 'cbom', term: 'CBOM', aka: ['cryptographic bill of materials', 'crypto inventory'], def: 'A machine-readable list of the algorithms, keys and certificates a system uses.', lesson: 'inventory-cbom' },
  { id: 'agility', term: 'Crypto-agility', def: 'Being able to swap algorithms through configuration rather than rewriting code.', lesson: 'agility-hybrid' },
  { id: 'side-channel', term: 'Side channel', aka: ['timing attack', 'constant time'], def: 'Leaking secrets through time, power or cache behaviour instead of the maths.', lesson: 'constant-time' },
  { id: 'rejection-sampling', term: 'Rejection sampling', aka: ['Fiat-Shamir with aborts'], def: 'ML-DSA throws away signatures that would leak the key and retries.', lesson: 'ml-dsa' },
  { id: 'cnsa2', term: 'CNSA 2.0', def: 'The NSA’s algorithm guidance for US national security systems, with its own transition schedule.', lesson: 'deadlines-mosca' },
  { id: 'qkd', term: 'QKD', aka: ['quantum key distribution', 'BB84'], def: 'Agreeing a key over single photons so that eavesdropping causes detectable errors. Needs separate authentication.', lesson: 'qkd-basics' },
  { id: 'qrng', term: 'QRNG', aka: ['quantum random number generator'], def: 'An entropy source based on quantum measurement. It feeds a DRBG like any other source.', lesson: 'qrng' },
  { id: 'drbg', term: 'DRBG', aka: ['random bit generator', 'SP 800-90A'], def: 'A deterministic generator that stretches a seed from an entropy source into many random bytes.', lesson: 'faults-randomness', step: 7 },
  { id: 'kyberslash', term: 'KyberSlash', def: 'Secret-dependent division timing found in many Kyber libraries, fixed with multiply-and-shift.', lesson: 'kyberslash' },
  { id: 'constant-time', term: 'Constant-time code', aka: ['timing leak'], def: 'Code whose running time, branches and memory accesses do not depend on secret data.', lesson: 'constant-time' },
  { id: 'fault', term: 'Fault attack', aka: ['glitch'], def: 'Disturbing hardware during a computation so a wrong output leaks the secret.', lesson: 'faults-randomness' },
  { id: 'kat', term: 'Known-answer test', aka: ['KAT', 'ACVP', 'Wycheproof'], def: 'A test that fixes all randomness and checks outputs byte for byte against published vectors.', lesson: 'testing-crypto', step: 1 },
  { id: 'fors', term: 'FORS', def: 'The few-time signature in SLH-DSA that signs the message digest.', lesson: 'slhdsa-inside', step: 6 },
  { id: 'hypertree', term: 'Hypertree', def: 'SLH-DSA’s stack of XMSS trees, each root signed by a one-time key in the layer above.', lesson: 'slhdsa-inside', step: 5 },
  { id: 'fiat-shamir', term: 'Fiat-Shamir', def: 'Turning an interactive identification protocol into a signature by hashing for the challenge.', lesson: 'mldsa-inside', step: 2 },
  { id: 'ntru', term: 'NTRU', def: 'Lattices built from h = g/f mod q. Falcon’s trapdoor is a short basis of such a lattice.', lesson: 'fndsa-inside', step: 1 },
  { id: 'mtu', term: 'MTU', aka: ['fragmentation'], def: 'The largest packet a link carries. Large PQ handshakes can exceed it and must be split.', lesson: 'mtu-certs' },
  { id: 'quic', term: 'QUIC', aka: ['HTTP/3'], def: 'A UDP transport that carries the TLS 1.3 handshake, with a 1200-byte minimum first datagram.', lesson: 'quic-ssh' },
  { id: 'ikev2', term: 'IKEv2', aka: ['IPsec', 'RFC 9370'], def: 'The key exchange for IPsec VPNs. RFC 9370 adds extra key exchanges such as ML-KEM.', lesson: 'ipsec-vpn' },
  { id: 'mtc', term: 'Merkle Tree Certificates', aka: ['MTC'], def: 'An IETF draft that replaces most certificate signatures with short Merkle inclusion proofs.', lesson: 'mtu-certs', step: 8 },
  { id: 'spqr', term: 'SPQR', aka: ['Triple Ratchet', 'PQXDH'], def: 'Signal’s Sparse Post-Quantum Ratchet, mixing ML-KEM-768 secrets into every message key.', lesson: 'pq-messaging', step: 4 },
  { id: 'pq3', term: 'PQ3', aka: ['iMessage'], def: 'Apple’s iMessage protocol with Kyber-1024 at setup and periodic Kyber-768 rekeys.', lesson: 'pq-messaging', step: 6 },
  { id: 'composite', term: 'Composite signature', def: 'One certificate with an ML-DSA and a traditional key, where both signatures must verify (RFC 10073).', lesson: 'agility-hybrid', step: 6 },
];
