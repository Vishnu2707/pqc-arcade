import type { Module } from './types';

const m7: Module = {
  id: 'pq-signatures',
  title: 'Post-Quantum Signatures',
  color: 'rose',
  blurb: 'ML-DSA, SLH-DSA, FN-DSA and stateful hash signatures, and how to choose between them.',
  lessons: [
    {
      id: 'ml-dsa',
      title: 'ML-DSA',
      subtitle: 'Lattice signatures that throw away any attempt that would leak the key.',
      minutes: 11,
      level: 'advanced',
      scene: 'rejection',
      learn: [
        'The identification-scheme idea behind ML-DSA',
        'Why signatures must be rejected and retried',
        'ML-DSA sizes and parameter sets',
        'Hedged versus deterministic signing',
      ],
      steps: [
        {
          label: 'Keys',
          tag: 'setup',
          title: 'Same lattice, different job',
          body: [
            '**ML-DSA** (FIPS 204, formerly CRYSTALS-Dilithium) uses Module-LWE like ML-KEM. The private key holds short vectors s₁, s₂. The public key is **t = A·s₁ + s₂**, with A from a seed.',
          ],
          s: { stage: 0 },
          stats: [{ label: 'Standard', value: 'FIPS 204' }],
        },
        {
          label: 'Commit',
          tag: 'concept',
          title: 'Commit to a random mask',
          body: [
            'To sign, the signer picks a random short-ish vector **y** (the mask) and computes w = A·y, keeping only its high bits.',
            'Hash the message together with those high bits to get a sparse **challenge** c: a polynomial with only a few ±1 coefficients.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Respond',
          tag: 'concept',
          title: 'Mix the secret into the mask',
          body: [
            'The response is **z = y + c·s₁**. A verifier can recompute A·z − c·t, which is close to w, and check that hashing gives the same challenge c.',
            'The signature is (c, z, hint). Verification never needs s₁.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Leak',
          tag: 'warning',
          title: 'Some z values would leak the key',
          body: [
            'If z is too large in any coefficient, its distribution depends on s₁. Collect enough of those signatures and an attacker could work out the secret.',
            'So ML-DSA checks z (and a few other values) against bounds. If any check fails, it throws the attempt away.',
          ],
          s: { stage: 3 },
          stats: [{ label: 'Attempt', value: 'rejected', tone: 'bad' }],
        },
        {
          label: 'Retry',
          tag: 'insight',
          title: 'Fiat-Shamir with aborts',
          body: [
            'The signer just picks a new y and tries again. On average it takes about 4 to 5 attempts. Every accepted z looks the same no matter what the secret is.',
            'This technique, from Vadim Lyubashevsky, is called **Fiat-Shamir with aborts**. It is why signing time varies while verification is always fast.',
          ],
          s: { stage: 4 },
          stats: [{ label: 'Average tries', value: '~4–5' }],
          deeper: [
            {
              title: 'How many tries on average',
              body: [
                'FIPS 204 lists the expected number of signing attempts: about 4.25 for ML-DSA-44, 5.1 for ML-DSA-65 and 3.85 for ML-DSA-87.',
                'Each attempt is cheap, so even five tries keeps signing fast. Verification never repeats.',
              ],
            },
          ],
        },
        {
          label: 'Sizes',
          tag: 'concept',
          title: 'Three strengths',
          body: [
            '**ML-DSA-44**: 1312-byte public key, 2420-byte signature (Category 2). **ML-DSA-65**: 1952 / 3309 (Category 3). **ML-DSA-87**: 2592 / 4627 (Category 5).',
            'An Ed25519 signature is 64 bytes. Certificate chains with three or four ML-DSA signatures and keys add up to around 15 KB or more.',
          ],
          scene: 'sizes',
          s: { set: 'sig', highlight: ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87'] },
        },
        {
          label: 'Hedged',
          tag: 'concept',
          title: 'Hedged by default',
          body: [
            'FIPS 204 defines **hedged** signing: the mask mixes in fresh randomness as well as the key, which helps against fault and side-channel attacks. A deterministic variant exists for platforms without good randomness.',
            'ML-DSA also accepts a **context string** (up to 255 bytes) to separate uses, and a pre-hash mode called HashML-DSA.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Mask, challenge, respond, reject',
          body: [
            'ML-DSA hides the secret inside a random mask, rejects any signature that would leak information, and retries. It is the general-purpose default for post-quantum signatures.',
            'Next: a signature that trusts nothing but a hash function.',
          ],
          s: { stage: 4 },
        },
      ],
      quiz: [
        {
          q: 'Why does ML-DSA sometimes discard a signature attempt?',
          options: ['The message was too long', 'The response could leak information about the secret key', 'Random failure in hashing'],
          answer: 1,
          why: 'Rejection sampling keeps z independent of the secret.',
        },
        {
          q: 'How large is an ML-DSA-65 signature?',
          options: ['64 bytes', '3309 bytes', '17 KB'],
          answer: 1,
          why: '3309 bytes, with a 1952-byte public key.',
        },
        {
          q: 'What does "hedged" signing add?',
          options: ['Fresh randomness mixed with the key', 'A second signature', 'Compression'],
          answer: 0,
          why: 'It reduces risk from faults and side channels.',
        },
      ],
      next: 'SLH-DSA: hash-based signatures',
      sources: [
        { label: 'FIPS 204: ML-DSA', url: 'https://csrc.nist.gov/pubs/fips/204/final' },
      ],
    },
    {
      id: 'slh-dsa',
      title: 'SLH-DSA',
      subtitle: 'Signatures built from hash functions alone: slow and large, but with the most conservative security.',
      minutes: 10,
      level: 'advanced',
      scene: 'tree',
      learn: [
        'One-time signatures from hash chains',
        'Merkle trees: many one-time keys, one public key',
        'Hypertrees and FORS in SLH-DSA',
        'When to choose SLH-DSA',
      ],
      steps: [
        {
          label: 'One-time',
          tag: 'setup',
          title: 'A signature you can use once',
          body: [
            'Leslie Lamport’s 1979 idea: pick random secrets, publish their hashes. To sign a bit, reveal the matching secret. Anyone can hash it and compare.',
            'Winternitz signatures (WOTS+) make this efficient with **hash chains**. But each key may sign only **one** message; signing two reveals too much.',
          ],
          s: { mode: 'ots' },
          stats: [{ label: 'Uses per key', value: '1', tone: 'warn' }],
        },
        {
          label: 'Merkle',
          tag: 'concept',
          title: 'A tree of one-time keys',
          body: [
            'Ralph Merkle’s trick: make many one-time keys, hash them pairwise up a tree, and publish only the **root**. That root is the public key.',
            'A signature includes a one-time signature plus the **authentication path**: the sibling hashes needed to rebuild the root.',
          ],
          s: { mode: 'merkle' },
        },
        {
          label: 'Path',
          tag: 'try',
          title: 'Following the authentication path',
          body: [
            'The verifier hashes the leaf, combines it with each sibling in turn, and checks that the final value equals the public root. That is just log₂(N) hashes.',
          ],
          s: { mode: 'path', leaf: 5 },
          deeper: [
            {
              title: 'Size of an authentication path',
              body: [
                'A Merkle tree of height h needs h sibling hashes to rebuild the root. With 32-byte hashes and h = 20, that is 640 bytes for a tree covering over a million leaves.',
                'Paths grow with the logarithm of the number of keys, which is why Merkle trees scale so well.',
              ],
            },
          ],
        },
        {
          label: 'Stateful',
          tag: 'warning',
          title: 'The state problem',
          body: [
            'Plain Merkle schemes like **LMS** and **XMSS** (NIST SP 800-208) are **stateful**: the signer must remember which leaves are used. Restoring a backup or cloning a VM and reusing a leaf can break security.',
            'They are fine for firmware signing in tightly controlled HSMs, which is what NIST SP 800-208 requires.',
          ],
          s: { mode: 'reuse', leaf: 2 },
          stats: [{ label: 'Leaf reuse', value: 'dangerous', tone: 'bad' }],
        },
        {
          label: 'Stateless',
          tag: 'concept',
          title: 'SLH-DSA: no state to track',
          body: [
            '**SLH-DSA** (FIPS 205, formerly SPHINCS+) builds a giant **hypertree** of trees of trees, and picks the leaf from a hash of the message. Leaves are so numerous that collisions do not matter.',
            'At the bottom it uses **FORS**, a few-time signature, so even a rare repeat is safe. No state needs saving.',
          ],
          s: { mode: 'hyper' },
          stats: [{ label: 'State', value: 'none', tone: 'good' }],
        },
        {
          label: 'Trade-off',
          tag: 'insight',
          title: 'Small keys, big signatures',
          body: [
            'SLH-DSA public keys are tiny: **32 bytes** at Category 1. Signatures are big: **7,856 bytes** for the "s" (small) variant, **17,088** for "f" (fast). Signing can take tens to hundreds of milliseconds.',
            'Its security rests only on hash functions, so it is the conservative pick for long-lived roots of trust, firmware and archives.',
          ],
          scene: 'sizes',
          s: { set: 'sig', highlight: ['SLH-DSA-128s', 'SLH-DSA-128f'] },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Trees all the way down',
          body: [
            'Hash-based signatures combine one-time keys with Merkle trees. LMS and XMSS need careful state. SLH-DSA avoids state at the cost of size and speed.',
            'Next: the rest of the family and how to choose.',
          ],
          s: { mode: 'hyper' },
        },
      ],
      quiz: [
        {
          q: 'What is the public key in a Merkle signature scheme?',
          options: ['All one-time public keys', 'The root of the tree', 'A random seed'],
          answer: 1,
          why: 'Only the root needs publishing.',
        },
        {
          q: 'What is dangerous for LMS and XMSS?',
          options: ['Long messages', 'Reusing a one-time leaf, for example after a restore', 'Verifying twice'],
          answer: 1,
          why: 'They are stateful. Reusing state breaks security.',
        },
        {
          q: 'SLH-DSA-128s has a public key of...',
          options: ['32 bytes', '1312 bytes', '7856 bytes'],
          answer: 0,
          why: '32-byte public key, 7856-byte signature.',
        },
      ],
      next: 'The rest of the family',
      sources: [
        { label: 'FIPS 205: SLH-DSA', url: 'https://csrc.nist.gov/pubs/fips/205/final' },
        { label: 'NIST SP 800-208', url: 'https://csrc.nist.gov/pubs/sp/800/208/final' },
      ],
    },
    {
      id: 'sig-family',
      title: 'Choosing a Signature',
      subtitle: 'FN-DSA, composites and hybrids: a field guide for picking the right tool.',
      minutes: 8,
      level: 'intermediate',
      scene: 'sizes',
      learn: [
        'What FN-DSA (Falcon) offers',
        'Why NIST is looking for more signatures',
        'Hybrid and composite signatures',
        'A simple decision guide',
      ],
      steps: [
        {
          label: 'Compare',
          tag: 'setup',
          title: 'Side by side',
          body: [
            'Signature sizes vary by two orders of magnitude. Ed25519 is 64 bytes, ML-DSA-44 is 2,420 and SLH-DSA-128f is 17,088.',
          ],
          s: { set: 'sig' },
        },
        {
          label: 'FN-DSA',
          tag: 'concept',
          title: 'FN-DSA: compact lattices',
          body: [
            '**FN-DSA** (formerly Falcon) uses NTRU lattices and fast Fourier sampling. FN-DSA-512 has an 897-byte public key and signatures around 666 bytes: the most compact of the lattice options.',
            'It needs careful floating-point arithmetic that is hard to make constant-time. Its standard is **FIPS 206**, still being finalised.',
          ],
          s: { set: 'sig', highlight: ['FN-DSA-512'] },
          stats: [{ label: 'Status', value: 'FIPS 206 in progress', tone: 'warn' }],
        },
        {
          label: 'Onramp',
          tag: 'concept',
          title: 'More signatures on the way',
          body: [
            'Since the main signatures are lattice- and hash-based, NIST runs an "additional signatures" process to find more diverse schemes. In May 2026 NIST announced the third-round candidates, including multivariate, lattice, isogeny and MPC-in-the-head designs such as UOV, MAYO, HAWK, SQIsign and FAEST.',
            'These are research candidates, not standards. Do not deploy them in production yet.',
          ],
          s: { set: 'sig', highlight: [] },
        },
        {
          label: 'Hybrid',
          tag: 'concept',
          title: 'Composite signatures',
          body: [
            'During migration, some systems sign with **both** a classical and a post-quantum algorithm, for example ML-DSA-65 with Ed25519. A forger then has to break both.',
            'The IETF has standardised **composite** ML-DSA keys and signatures for X.509 certificates as RFC 10073.',
          ],
          s: { set: 'sig', highlight: ['ML-DSA-65', 'Ed25519'] },
        },
        {
          label: 'Decide',
          tag: 'insight',
          title: 'A simple decision guide',
          body: [
            '**General purpose** (TLS, documents, APIs): ML-DSA-65. **Long-lived roots, firmware, archives** where you want minimal assumptions: SLH-DSA, or LMS/XMSS if state is well managed in an HSM. **Tight bandwidth** with careful implementations: FN-DSA once finalised.',
            'Whatever you pick, make it **swappable**. Crypto agility matters more than getting the first choice perfect.',
          ],
          s: { set: 'sig', highlight: ['ML-DSA-65', 'SLH-DSA-128s'] },
          note: {
            title: 'Quick picks',
            lines: [
              { text: 'Default: ML-DSA-65', tone: 'good' },
              { text: 'Conservative: SLH-DSA' },
              { text: 'Firmware in HSM: LMS / XMSS' },
              { text: 'Compact: FN-DSA (when final)', tone: 'warn' },
            ],
          },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Know your trade-offs',
          body: [
            'Lattice signatures are fast and mid-sized. Hash signatures are conservative and large. Composites hedge during migration. Plan for change.',
            'Final module: putting it all together on the real internet.',
          ],
          s: { set: 'all' },
        },
      ],
      quiz: [
        {
          q: 'Which standard covers FN-DSA?',
          options: ['FIPS 204', 'FIPS 205', 'FIPS 206'],
          answer: 2,
          why: 'FIPS 206, based on Falcon.',
        },
        {
          q: 'A composite signature means...',
          options: ['Signing with two algorithms so both must be broken', 'Compressing a signature', 'Signing twice with the same key'],
          answer: 0,
          why: 'For example ML-DSA-65 together with Ed25519.',
        },
        {
          q: 'A good default for general-purpose PQ signatures is...',
          options: ['SLH-DSA-256f', 'ML-DSA-65', 'RSA-4096'],
          answer: 1,
          why: 'Balanced size and speed at Category 3.',
        },
      ],
      next: 'Hybrid TLS',
      sources: [
        { label: 'NIST: additional digital signature schemes', url: 'https://csrc.nist.gov/projects/pqc-dig-sig' },
        { label: 'RFC 10073: composite ML-DSA for X.509', url: 'https://datatracker.ietf.org/doc/rfc10073/' },
      ],
    },
  ],
};

export default m7;
