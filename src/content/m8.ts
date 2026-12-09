import type { Module } from './types';

const m8: Module = {
  id: 'real-world',
  title: 'PQC in the Real World',
  color: 'lemon',
  blurb: 'Hybrid TLS, migration roadmaps and the implementation traps that catch real teams.',
  lessons: [
    {
      id: 'hybrid-tls',
      title: 'Hybrid TLS: X25519MLKEM768',
      subtitle: 'How your browser is probably already using post-quantum key exchange.',
      minutes: 10,
      level: 'intermediate',
      scene: 'v2-tls',
      learn: [
        'The TLS 1.3 handshake in one picture',
        'Why hybrid (classical + PQ) and not PQ alone',
        'What goes on the wire for X25519MLKEM768',
        'Where it is deployed today',
      ],
      steps: [
        {
          label: 'ClientHello',
          tag: 'setup',
          title: 'The client says hello',
          body: [
            'In TLS 1.3 the client opens with a **ClientHello** that already includes a **key share**: today usually an X25519 public key, 32 bytes.',
          ],
          s: { beat: 0, mode: 'classical' },
        },
        {
          label: 'ServerHello',
          tag: 'concept',
          title: 'The server answers',
          body: [
            'The server replies with its own key share. Both sides compute the X25519 shared secret and derive handshake keys. Everything after this point is encrypted.',
            'Then the server proves its identity with a certificate and a signature.',
          ],
          s: { beat: 1, mode: 'classical' },
          stats: [{ label: 'Quantum-safe', value: 'no', tone: 'bad' }],
        },
        {
          label: 'Hybrid',
          tag: 'concept',
          title: 'Two key exchanges in one',
          body: [
            'With **X25519MLKEM768** the client key share holds an ML-KEM-768 encapsulation key **and** an X25519 public key: 1184 + 32 = **1216 bytes**.',
            'The server replies with an ML-KEM ciphertext plus its X25519 share: 1088 + 32 = **1120 bytes**.',
          ],
          s: { beat: 0, mode: 'hybrid' },
          stats: [
            { label: 'Client share', value: '1216 B' },
            { label: 'Server share', value: '1120 B' },
          ],
        },
        {
          label: 'Combine',
          tag: 'insight',
          title: 'Why both?',
          body: [
            'Both shared secrets are concatenated (ML-KEM first) and fed into the TLS key schedule. An attacker must break **both** X25519 and ML-KEM to learn the session key.',
            'If a flaw is found in ML-KEM, or in a new implementation of it, X25519 still protects you against today’s attackers. If a CRQC appears, ML-KEM protects you.',
          ],
          s: { beat: 1, mode: 'hybrid' },
          deeper: [
            {
              title: 'How the two secrets are combined',
              body: [
                'TLS 1.3 treats the hybrid as one group. The client sends $ek_{ML\\text{-}KEM} \\| pk_{X25519}$, the server returns $ct \\| pk\'_{X25519}$, and both compute $ss = ss_{ML\\text{-}KEM} \\| ss_{X25519}$ (64 bytes).',
                'That concatenation replaces the usual ECDHE input to HKDF-Extract in the key schedule, which also mixes in the transcript hash. Breaking the session key means predicting $ss$, which needs both halves.',
              ],
            },
          ],
          note: {
            title: 'Belt and braces',
            lines: [
              { text: 'Break X25519 only: still safe', tone: 'good' },
              { text: 'Break ML-KEM only: still safe', tone: 'good' },
              { text: 'Must break both', tone: 'good' },
            ],
          },
        },
        {
          label: 'Deployed',
          tag: 'concept',
          title: 'Already the default',
          body: [
            'Chrome moved from the draft Kyber hybrid to **X25519MLKEM768** in Chrome 131. Apple’s iOS 26, iPadOS 26, macOS Tahoe 26 and visionOS 26 advertise it by default for TLS 1.3. Cloudflare supports it on its edge.',
            'The IETF published the TLS mechanism as **RFC 10024** in August 2026, with codepoint 0x11EC (4588). OpenSSH 10.0 made **mlkem768x25519-sha256** its default key exchange, and the SSH method is now RFC 10042.',
          ],
          s: { beat: 3, mode: 'hybrid' },
          stats: [{ label: 'Codepoint', value: '0x11EC' }],
        },
        {
          label: 'Not done',
          tag: 'warning',
          title: 'Signatures are still classical',
          body: [
            'The certificate chain in the handshake is still RSA or ECDSA almost everywhere. That is fine against "harvest now", but must change before a CRQC can forge signatures in real time.',
            'Post-quantum certificates are harder because of size. Toggle **PQ certs** in the scene: with ML-DSA-44 the server’s auth flight grows from about 1.5 KB to over 10 KB. The IETF PLANTS working group is drafting **Merkle Tree Certificates** to cut that down.',
          ],
          s: { beat: 2, mode: 'hybrid', pqCerts: true },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Hybrid key exchange is here',
          body: [
            'X25519MLKEM768 puts ML-KEM-768 next to X25519 in one TLS key share, costing about 2 KB per handshake. It is already the default in major browsers and servers. Signatures are the next frontier.',
          ],
          s: { beat: 4, mode: 'hybrid' },
        },
      ],
      quiz: [
        {
          q: 'How big is the X25519MLKEM768 client key share?',
          options: ['32 bytes', '1216 bytes', '4 KB'],
          answer: 1,
          why: '1184 bytes for ML-KEM-768 plus 32 for X25519.',
        },
        {
          q: 'Why use a hybrid instead of ML-KEM alone?',
          options: ['It is faster', 'Security holds if either component remains unbroken', 'ML-KEM needs X25519 to work'],
          answer: 1,
          why: 'An attacker must break both.',
        },
        {
          q: 'Which part of most TLS handshakes is still classical today?',
          options: ['Key exchange', 'Certificate signatures', 'Symmetric encryption'],
          answer: 1,
          why: 'PQ certificates are still being rolled out.',
        },
      ],
      next: 'The great migration',
      sources: [
        { label: 'RFC 10024: PQ/T hybrid key agreement for TLS 1.3', url: 'https://www.rfc-editor.org/info/rfc10024' },
        { label: 'Google Security Blog: a new path for Kyber on the web', url: 'https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html' },
        { label: 'Apple: prepare your network for quantum-secure TLS', url: 'https://support.apple.com/en-gb/122756' },
        { label: 'OpenSSH release notes', url: 'https://www.openssh.org/releasenotes.html' },
      ],
    },
    {
      id: 'migration',
      title: 'The Great Migration',
      subtitle: 'Inventory, prioritise, migrate, stay agile. The plan every organisation now needs.',
      minutes: 10,
      level: 'intermediate',
      scene: 'inventory',
      learn: [
        'Building a cryptographic inventory (CBOM)',
        'Prioritising by data lifetime and exposure',
        'Official timelines from NIST, the NCSC and the EU',
        'Crypto agility',
      ],
      steps: [
        {
          label: 'Inventory',
          tag: 'setup',
          title: 'You cannot fix what you cannot find',
          body: [
            'Crypto hides everywhere: TLS terminators, VPNs, databases, code libraries, HSMs, smart cards, IoT devices and suppliers’ products.',
            'Step one is a **cryptographic inventory**. The CycloneDX **CBOM** (cryptography bill of materials) format records which algorithms, keys and certificates each component uses.',
          ],
          s: { stage: 0 },
        },
        {
          label: 'Classify',
          tag: 'concept',
          title: 'Mark what is at risk',
          body: [
            'Tag each asset: RSA, ECDH, ECDSA and DH are **quantum-vulnerable**. AES-128 is fine, AES-256 is preferred for long-term. SHA-256 and above are fine.',
          ],
          s: { stage: 1 },
          note: {
            title: 'Classification',
            lines: [
              { text: 'RSA, ECDH, ECDSA, DH: replace', tone: 'bad' },
              { text: 'AES-128: acceptable', tone: 'warn' },
              { text: 'AES-256, SHA-384, SHA3: keep', tone: 'good' },
            ],
          },
        },
        {
          label: 'Prioritise',
          tag: 'concept',
          title: 'Order by risk',
          body: [
            'Use Mosca’s x + y > z. Long-lived secrets on public networks come first. Then long-lived roots of trust, like firmware signing keys and CAs, which take years to rotate.',
          ],
          s: { stage: 2 },
        },
        {
          label: 'Timelines',
          tag: 'concept',
          title: 'The official clocks',
          body: [
            'NIST IR 8547 (final, October 2026) deprecates quantum-vulnerable RSA, ECDSA, EdDSA, DH and ECDH after **2030** and disallows them after **2035**. The UK NCSC sets milestones: discovery and a plan by **2028**, priority migrations by **2031**, completion by **2035**.',
            'The EU coordinated roadmap asks member states to take first steps by the end of **2026** and move high-risk use cases by the end of **2030**. In the US, the NSA’s **CNSA 2.0** guidance sets a separate schedule for national security systems.',
          ],
          scene: 'timeline',
          s: {},
        },
        {
          label: 'Agility',
          tag: 'insight',
          title: 'Build for the next change',
          body: [
            '**Crypto agility** means algorithms are configuration, not code. Wrap crypto behind an interface, record algorithm IDs with data, and support negotiating algorithms.',
            'The move from SHA-1 took over a decade. This migration is bigger, and it will not be the last.',
          ],
          s: { stage: 3 },
        },
        {
          label: 'Test',
          tag: 'concept',
          title: 'Test, then roll out',
          body: [
            'Larger keys break things: middleboxes that drop big ClientHellos, fixed-size buffers, certificate size limits and slow embedded devices. Test in stages and watch error rates.',
            'Turn on hybrid key exchange first: it is low risk and protects against harvest-now attacks immediately.',
          ],
          s: { stage: 4 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Find, rank, replace, repeat',
          body: [
            'Inventory with a CBOM, prioritise using data lifetime, follow official timelines, start with hybrid key exchange, and design for agility so the next swap is easier.',
          ],
          s: { stage: 4 },
        },
      ],
      quiz: [
        {
          q: 'What does a CBOM record?',
          options: ['Cloud bills', 'Cryptographic assets and algorithms used by components', 'Code coverage'],
          answer: 1,
          why: 'Cryptography Bill of Materials, part of CycloneDX.',
        },
        {
          q: 'By when does the UK NCSC expect migration to be complete?',
          options: ['2028', '2031', '2035'],
          answer: 2,
          why: '2028 discovery, 2031 priority systems, 2035 completion.',
        },
        {
          q: 'Which change is usually the safest first step?',
          options: ['Replace all certificates with SLH-DSA', 'Enable hybrid key exchange like X25519MLKEM768', 'Switch AES to RSA'],
          answer: 1,
          why: 'It is widely supported and stops harvest-now attacks.',
        },
      ],
      next: 'Implementation pitfalls',
      sources: [
        { label: 'NIST IR 8547', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
        { label: 'NCSC: timelines for migration to PQC', url: 'https://www.ncsc.gov.uk/guidance/pqc-migration-timelines' },
        { label: 'EU coordinated implementation roadmap', url: 'https://digital-strategy.ec.europa.eu/en/library/coordinated-implementation-roadmap-transition-post-quantum-cryptography' },
      ],
    },
    {
      id: 'pitfalls',
      title: 'Implementation Pitfalls',
      subtitle: 'A secure algorithm can still leak through timing, bad randomness or home-made code.',
      minutes: 9,
      level: 'advanced',
      scene: 'timing',
      learn: [
        'What a timing side channel is',
        'The KyberSlash case study',
        'Why randomness and validation matter',
        'Rules for using PQC safely',
      ],
      steps: [
        {
          label: 'Timing',
          tag: 'setup',
          title: 'Time can leak secrets',
          body: [
            'If an operation takes slightly longer for some secret values than others, an attacker who can time many operations can learn the secret. This is a **timing side channel**.',
            'Secure code is **constant-time**: its run time and memory access pattern do not depend on secrets.',
          ],
          s: { mode: 'leaky' },
        },
        {
          label: 'KyberSlash',
          tag: 'warning',
          title: 'Case study: KyberSlash',
          body: [
            'In late 2023 researchers found that several Kyber implementations divided a secret-dependent value by q. On many CPUs, division time depends on the inputs.',
            'Dubbed **KyberSlash**, it let attackers recover keys from timing in some settings. The algorithm was fine; the code was not. Patched libraries replace the division with constant-time multiply-and-shift.',
          ],
          s: { mode: 'leaky', highlight: true },
          stats: [{ label: 'Flaw', value: 'implementation', tone: 'bad' }],
        },
        {
          label: 'Fixed',
          tag: 'concept',
          title: 'Constant-time code',
          body: [
            'After the fix, timing no longer depends on the secret. Tools like dudect, valgrind-based checkers and formal verification (as in libcrux and some PQClean code) help catch such leaks.',
          ],
          s: { mode: 'constant' },
          stats: [{ label: 'Timing', value: 'flat', tone: 'good' }],
        },
        {
          label: 'Other traps',
          tag: 'warning',
          title: 'More ways to get hurt',
          body: [
            'Weak randomness breaks key generation. Skipping input validation can open fault or malformed-key attacks. Reusing an LMS/XMSS leaf breaks signatures. Rolling your own hybrid combiner can lose the "break both" guarantee.',
          ],
          s: { mode: 'constant' },
        },
        {
          label: 'Rules',
          tag: 'insight',
          title: 'Rules for real projects',
          body: [
            'Use well-reviewed libraries: **OpenSSL 3.5+**, BoringSSL, AWS-LC, liboqs, Go’s crypto/mlkem, Bouncy Castle, or well-tested ports like noble-post-quantum for JavaScript. Track their security advisories.',
            'Prefer standard protocols (TLS 1.3 hybrid groups, OpenSSH, IETF drafts) over custom designs. And test with known-answer tests (KATs).',
          ],
          s: { mode: 'constant' },
          note: {
            title: 'Checklist',
            lines: [
              { text: 'Use vetted libraries', tone: 'good' },
              { text: 'Use standard protocols', tone: 'good' },
              { text: 'Constant-time, validated inputs', tone: 'good' },
              { text: 'Never roll your own', tone: 'bad' },
            ],
          },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Graduation',
          body: [
            'Algorithms are only as safe as their implementations. Use vetted code, constant-time operations, good randomness and standard protocols.',
            'You have gone from Caesar’s shift to hybrid TLS. Head to **Challenges** to earn your badges, and try the real algorithms in the **Sandbox**.',
          ],
          s: { mode: 'constant' },
        },
      ],
      quiz: [
        {
          q: 'KyberSlash was a flaw in...',
          options: ['the Kyber maths', 'some implementations (secret-dependent division timing)', 'TLS'],
          answer: 1,
          why: 'The algorithm was sound; some code leaked timing.',
        },
        {
          q: 'Constant-time code means...',
          options: ['It always runs in under a second', 'Its timing does not depend on secret data', 'It uses no loops'],
          answer: 1,
          why: 'Timing and memory access must not depend on secrets.',
        },
        {
          q: 'Best practice for adding PQC to an app is...',
          options: ['Write your own ML-KEM', 'Use a vetted library and a standard protocol', 'Wait until 2035'],
          answer: 1,
          why: 'Never roll your own crypto.',
        },
      ],
      sources: [
        { label: 'KyberSlash', url: 'https://kyberslash.cr.yp.to/' },
        { label: 'FIPS 203: ML-KEM', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
      ],
    },
  ],
};

export default m8;
