export interface Post {
  id: string;
  title: string;
  summary: string;
  date: string;
  minutes: number;
  tags: string[];
  kind: 'explainer' | 'field-notes' | 'research';
  color: 'mint' | 'lilac' | 'peach' | 'sky' | 'lemon' | 'rose';
  /** simple markdown: ## headings, - bullets, ``` code, paragraphs */
  body: string;
}

export const POSTS: Post[] = [
  {
    id: 'pqc-in-2026',
    title: 'Post-quantum cryptography in 2026: where we actually are',
    summary: 'Standards are final, browsers have switched, and the hard part has moved from maths to migration.',
    date: '2026-12-01',
    minutes: 6,
    tags: ['ML-KEM', 'ML-DSA', 'standards', 'migration'],
    kind: 'explainer',
    color: 'mint',
    body: `In August 2024 NIST published the first three post-quantum standards: FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA). Two years on, the question is no longer which algorithms to use. It is how fast organisations can find and replace the old ones.

## Key exchange: mostly done on the web

Chrome moved from the draft Kyber hybrid to X25519MLKEM768 in Chrome 131. By December 2026 Cloudflare reported that 73% of human connections to its network used post-quantum key agreement. OpenSSL 3.5+, BoringSSL, AWS-LC and Go all ship ML-KEM, and OpenSSH 10.0 made mlkem768x25519-sha256 its default. A large share of HTTPS traffic is already protected against harvest-now, decrypt-later.

## Signatures: the long tail

Certificates are still RSA and ECDSA almost everywhere. ML-DSA signatures and keys are kilobytes rather than tens of bytes, and a full chain adds up. Chrome has said it has no immediate plan to accept post-quantum X.509 certificates in its root store and is working on Merkle Tree Certificates in the IETF PLANTS group instead. Outside the web, signatures are moving faster: Android 17 adds ML-DSA to verified boot and to Keystore.

## What to do this year

- Build a cryptographic inventory, ideally as a CycloneDX CBOM.
- Turn on hybrid key exchange anywhere you terminate TLS or SSH.
- Identify long-lived signing roots (firmware, code signing, CAs) and plan their PQ replacement.
- Make algorithm choice configuration, not code.

## Watch list

- FN-DSA (FIPS 206), the compact Falcon-based signature, is still being finalised.
- HQC, chosen in March 2025 as a code-based backup KEM. NIST said it would publish a draft standard and finalise it later.
- NIST's additional signature onramp continues to evaluate more diverse schemes.`,
  },
  {
    id: 'hybrid-why',
    title: 'Why hybrid? Two locks are better than one',
    summary: 'The case for pairing X25519 with ML-KEM, and the subtle ways a hybrid can go wrong.',
    date: '2026-11-12',
    minutes: 5,
    tags: ['hybrid', 'TLS', 'X25519MLKEM768'],
    kind: 'explainer',
    color: 'sky',
    body: `A hybrid key exchange runs a classical algorithm and a post-quantum algorithm side by side, then combines both secrets. An attacker has to break both to learn the session key.

## Why not just ML-KEM?

ML-KEM is well studied, but it is young compared with elliptic curves, and new implementations bring new bugs. During the transition a hybrid means a surprise in either component does not break your traffic.

## How TLS combines them

In X25519MLKEM768 the client key share is the ML-KEM-768 encapsulation key followed by the X25519 public key (1216 bytes). The server returns the ML-KEM ciphertext followed by its X25519 share (1120 bytes). The two shared secrets are concatenated and fed into the normal TLS 1.3 key schedule, which already hashes the full transcript.

## Ways to get it wrong

- XOR-ing the two secrets together instead of feeding both into a KDF.
- Forgetting to bind ciphertexts and public keys into the derivation in a custom protocol.
- Allowing a downgrade to the classical-only group without noticing.

The safe path: use a standard hybrid group from your TLS library and do not invent your own combiner.`,
  },
  {
    id: 'cbom-start',
    title: 'Your first CBOM in an afternoon',
    summary: 'A practical way to start a cryptographic inventory without buying a platform.',
    date: '2026-10-20',
    minutes: 7,
    tags: ['CBOM', 'migration', 'inventory'],
    kind: 'field-notes',
    color: 'lemon',
    body: `Every migration plan starts with the same question: where is our crypto? A cryptography bill of materials (CBOM) answers it in a format tools can share. CycloneDX added cryptographic assets in version 1.6.

## Start with what is cheap

- Scan your external TLS endpoints and record protocol versions, key exchange groups and certificate algorithms.
- Grep your source for crypto library imports and algorithm names.
- Export the certificate list from your internal CA and your cloud key managers.
- Ask suppliers for their PQC roadmap and their own CBOM.

## Record the useful fields

For each asset note the algorithm, key size, where keys live, who owns it, how long the protected data must stay secret, and how hard it is to change.

## Then rank it

Use Mosca's x + y > z. Long-lived confidential data on the public internet goes first. Firmware and root signing keys come next because they take years to rotate.

Do not wait for a perfect inventory. A rough list that drives the first hybrid TLS rollout is worth more than a complete one next year.`,
  },
  {
    id: 'kem-not-encryption',
    title: 'A KEM is not public-key encryption (and that is good)',
    summary: 'Why ML-KEM hands you a random secret instead of encrypting yours.',
    date: '2026-09-02',
    minutes: 4,
    tags: ['ML-KEM', 'KEM', 'design'],
    kind: 'explainer',
    color: 'lilac',
    body: `Developers used to RSA expect to call encrypt(publicKey, myKey). ML-KEM does not work that way. Encaps produces a fresh random shared secret and a ciphertext, and Decaps recovers the same secret.

## Why this shape

Encrypting arbitrary data with public-key primitives invites mistakes with padding and randomness. A KEM narrows the job to one thing: agree on 32 random bytes. You then use a KDF and an AEAD such as AES-256-GCM for the actual data. This pattern is called KEM-DEM, and it is how HPKE (RFC 9180) works.

## In code

\`\`\`ts
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
const { publicKey, secretKey } = ml_kem768.keygen();
const { cipherText, sharedSecret } = ml_kem768.encapsulate(publicKey);
const same = ml_kem768.decapsulate(cipherText, secretKey);
\`\`\`

## Remember

A KEM does not authenticate anyone. Pair it with signatures or certificates, or use it inside a protocol that does, like TLS 1.3 or HPKE in an authenticated mode.`,
  },
  {
    id: 'research-migration-assurance',
    title: 'Research log: formal assurance for post-quantum migration paths',
    summary: 'Checking that hybrid handshakes stay secure at every intermediate step of a migration, not only at the end.',
    date: '2026-08-15',
    minutes: 5,
    tags: ['research', 'formal assurance', 'hybrid', 'migration'],
    kind: 'research',
    color: 'peach',
    body: `This log summarises Vishnu Ajith's research on formal assurance of post-quantum migration paths, including hybrid deployments in cloud. The work has appeared at Springer QUANTICS and IEEE IDSTA and on IACR ePrint.

## The problem

Real networks do not switch algorithms in one go. Some endpoints speak hybrid key exchange, some still speak classical only, and middleboxes sit in between. Each mixed state is a new protocol, and a downgrade in any of them can undo the protection.

## The approach

Model the network topology and each endpoint's supported algorithms, generate the protocol states that can occur during migration, and check secrecy and authentication properties in each one, including when one component (classical or post-quantum) is assumed broken.

## Why it matters

It turns "we think the rollout is safe" into a checked statement for every intermediate step, and it points at the exact configuration that would allow a downgrade.`,
  },
  {
    id: 'research-kat-fuzzing',
    title: 'Research log: KAT-seeded fuzzing of stateful hash signatures',
    summary: 'Finding bugs in LMS and XMSS verification code by starting fuzzers from known-answer tests.',
    date: '2026-07-10',
    minutes: 4,
    tags: ['research', 'fuzzing', 'LMS', 'XMSS', 'liboqs'],
    kind: 'research',
    color: 'rose',
    body: `This log summarises Vishnu Ajith's work on assurance of stateful hash-based signature verification in liboqs, presented at ACM PQQS.

## Idea

Known-answer test (KAT) vectors are valid, structured inputs. Starting a coverage-guided fuzzer from them lets it reach deep parsing and verification paths quickly, instead of wasting time on inputs rejected at the first length check.

## What it targets

- Signature and public-key parsing for LMS and XMSS.
- Tree index and authentication path handling.
- Edge cases where malformed signatures should be rejected cleanly.

## Takeaway for builders

Verification code is attack surface. Fuzz it, keep KATs in CI, and report findings through the project's security process.`,
  },
];

export const POST_BY_ID = new Map(POSTS.map((p) => [p.id, p]));
