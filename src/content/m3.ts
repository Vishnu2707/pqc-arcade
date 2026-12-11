import type { Module } from './types';

const m3: Module = {
  id: 'public-keys',
  title: 'Sharing Secrets With Strangers',
  color: 'mint',
  blurb: 'Key exchange, RSA and digital signatures: the tools quantum computers threaten.',
  lessons: [
    {
      id: 'diffie-hellman',
      title: 'Sharing a Secret in Public',
      subtitle: 'How two people who have never met agree on a key while everyone listens.',
      minutes: 9,
      level: 'beginner',
      scene: 'paint',
      learn: [
        'The key distribution problem',
        'Diffie-Hellman with paint',
        'One-way functions and discrete logarithms',
        'Why elliptic curves took over',
      ],
      steps: [
        {
          label: 'The problem',
          tag: 'setup',
          title: 'The key distribution problem',
          body: [
            'AES needs Alice and Bob to share a key. But if they could meet to share a key, they would not need the internet to talk.',
            'In 1976 Whitfield Diffie and Martin Hellman published a way to agree on a key in full view of Eve. (GCHQ had found it earlier in secret.)',
          ],
          s: { stage: 0 },
        },
        {
          label: 'Public paint',
          tag: 'concept',
          title: 'Start with a public colour',
          body: [
            'Picture paint. Alice and Bob publicly agree on a starting colour, say yellow. Eve sees it too.',
            'Each of them then picks a **secret** colour and never shares it.',
          ],
          s: { stage: 1 },
        },
        {
          label: 'Mix',
          tag: 'concept',
          title: 'Mix and send',
          body: [
            'Each mixes their secret colour into the yellow and sends the result across the network.',
            'Eve sees both mixtures. The trick: **un-mixing paint is hard**. She cannot separate a mixture back into its parts.',
          ],
          s: { stage: 2 },
          stats: [{ label: 'Eve sees', value: 'yellow + 2 mixes', tone: 'warn' }],
        },
        {
          label: 'Shared',
          tag: 'insight',
          title: 'Same colour, never sent',
          body: [
            'Alice adds her secret colour to Bob’s mix. Bob adds his secret colour to Alice’s mix. Both end up with yellow + red + blue: the **same** colour.',
            'That shared colour was never sent over the wire. It becomes their AES key.',
          ],
          s: { stage: 3 },
          stats: [
            { label: 'Shared key', value: 'agreed', tone: 'good' },
            { label: 'Eve has it', value: 'no', tone: 'good' },
          ],
        },
        {
          label: 'Real maths',
          tag: 'concept',
          title: 'Paint is really exponentiation',
          body: [
            'In real Diffie-Hellman, mixing is `gᵃ mod p`. Going forwards is fast. Going back, finding `a` from `gᵃ mod p`, is the **discrete logarithm problem**, believed hard for normal computers.',
            'Elliptic-curve Diffie-Hellman (like **X25519**) does the same thing on a curve with much smaller keys: 32 bytes instead of 256 or more.',
          ],
          s: { stage: 4 },
          note: {
            title: 'Forward easy, backward hard',
            lines: [
              { text: 'g, p, A = gᵃ mod p: public' },
              { text: 'a: secret' },
              { text: 'find a from A: discrete log', tone: 'good' },
            ],
          },
          deeper: [
            {
              title: 'A toy exchange you can check',
              body: [
                'Take $p = 23$ and $g = 5$. Alice picks $a = 6$ and sends $A = 5^6 \\bmod 23 = 8$. Bob picks $b = 15$ and sends $B = 5^{15} \\bmod 23 = 19$.',
                'Alice computes $19^6 \\bmod 23 = 2$. Bob computes $8^{15} \\bmod 23 = 2$. Both get 2. Eve sees 23, 5, 8 and 19 and must solve a discrete logarithm to find a or b.',
              ],
            },
          ],
        },
        {
          label: 'Shor',
          tag: 'warning',
          title: 'The crack in the paint',
          body: [
            'Discrete logs hide a **repeating pattern**: powers of g cycle with a fixed period. Finding that period is exactly what **Shor’s algorithm** does on a quantum computer.',
            'So classic DH, elliptic-curve DH and RSA all fall together. Their post-quantum replacement for key agreement is **ML-KEM**.',
          ],
          s: { stage: 5 },
          stats: [{ label: 'Against Shor', value: 'broken', tone: 'bad' }],
        },
      ],
      quiz: [
        {
          q: 'In the paint analogy, what stays secret?',
          options: ['The starting colour', 'Each person’s own colour', 'The mixed colours'],
          answer: 1,
          why: 'Only the private colours are secret; everything sent is public.',
        },
        {
          q: 'Which hard problem protects classic Diffie-Hellman?',
          options: ['Factoring', 'Discrete logarithm', 'Shortest vector'],
          answer: 1,
          why: 'Recovering a from gᵃ mod p is the discrete log problem.',
        },
        {
          q: 'X25519 is...',
          options: ['an elliptic-curve Diffie-Hellman function', 'a post-quantum KEM', 'a hash function'],
          answer: 0,
          why: 'X25519 is ECDH on Curve25519. It is fast and small but not quantum-safe.',
        },
      ],
      next: 'RSA in one picture',
    },
    {
      id: 'rsa',
      title: 'RSA in One Picture',
      subtitle: 'Multiplying is easy. Factoring is hard. That gap protected the internet for 40 years.',
      minutes: 8,
      level: 'beginner',
      scene: 'period',
      learn: [
        'The idea behind RSA',
        'Why factoring is hard for normal computers',
        'How RSA hides a repeating pattern',
      ],
      steps: [
        {
          label: 'Padlocks',
          tag: 'setup',
          title: 'Open padlocks for everyone',
          body: [
            'RSA (1977) gives Bob two keys. The **public key** is like an open padlock he hands to anyone. The **private key** is the only thing that opens it.',
            'Anyone can lock a message for Bob. Only Bob can unlock it.',
          ],
          scene: 'messaging',
          s: { msg: 'session key', wire: '🔒 locked for Bob', eve: true, eveReads: 'cannot open', lock: 'padlock', bobReads: 'session key' },
        },
        {
          label: 'Primes',
          tag: 'concept',
          title: 'Built from two primes',
          body: [
            'Bob picks two big primes, p and q, and publishes their product **N = p × q**. For RSA-2048, N has 617 decimal digits.',
            'Multiplying p and q takes microseconds. Recovering them from N is **factoring**, and the best classical methods need an astronomical amount of work at this size.',
          ],
          s: { a: 2, N: 15, stage: 0 },
          note: {
            title: 'Toy example',
            lines: [{ text: 'p = 3, q = 5' }, { text: 'N = 15 (public)' }, { text: 'Real N: 617 digits' }],
          },
          deeper: [
            {
              title: 'Toy RSA, end to end',
              body: [
                'Pick primes $p = 61$, $q = 53$. Then $n = 3233$ and $\\varphi(n) = 60 \\cdot 52 = 3120$. Choose $e = 17$, and compute $d = e^{-1} \\bmod 3120 = 2753$.',
                'Encrypt $m = 65$: $c = 65^{17} \\bmod 3233 = 2790$. Decrypt: $2790^{2753} \\bmod 3233 = 65$. Anyone who can factor 3233 can compute d, which is exactly what Shor makes easy.',
              ],
            },
          ],
        },
        {
          label: 'Pattern',
          tag: 'concept',
          title: 'A hidden rhythm',
          body: [
            'Pick a number a and list aˣ mod N for x = 0, 1, 2, ... The values repeat with a fixed **period** r.',
            'For a = 2 and N = 15: 1, 2, 4, 8, 1, 2, 4, 8, ... the period is 4.',
          ],
          s: { a: 2, N: 15, stage: 1 },
        },
        {
          label: 'Period',
          tag: 'insight',
          title: 'The period reveals the factors',
          body: [
            'If you know the period r (and it is even), then gcd(a^(r/2) − 1, N) and gcd(a^(r/2) + 1, N) usually give the factors.',
            'Here 2² = 4, so gcd(3, 15) = 3 and gcd(5, 15) = 5. Factored. For real sizes the period is far too long to find by listing values on a normal computer.',
          ],
          s: { a: 2, N: 15, stage: 3 },
          stats: [
            { label: 'Period r', value: '4' },
            { label: 'Factors', value: '3 × 5', tone: 'bad' },
          ],
        },
        {
          label: 'Bigger',
          tag: 'concept',
          title: 'A slightly bigger example',
          body: [
            'With a = 7 and N = 33, the sequence is longer. Find the period, and the same gcd trick gives 3 and 11.',
            'Every extra digit makes the period harder to find classically. That is the wall Shor’s algorithm walks through.',
          ],
          s: { a: 7, N: 33, stage: 2 },
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'RSA hides a period',
          body: [
            'RSA’s security rests on factoring, and factoring reduces to finding a period. A quantum computer finds periods efficiently, so **RSA is broken by Shor** once a large enough machine exists.',
            'Estimates for breaking RSA-2048 have dropped over the years: a 2025 paper by Craig Gidney estimated under a million noisy qubits running for less than a week.',
          ],
          s: { a: 7, N: 33, stage: 3 },
          stats: [{ label: 'RSA vs CRQC', value: 'broken', tone: 'bad' }],
        },
      ],
      quiz: [
        {
          q: 'What can anyone do with Bob’s RSA public key?',
          options: ['Decrypt his mail', 'Encrypt a message only Bob can read', 'Forge his signature'],
          answer: 1,
          why: 'The public key locks; only the private key unlocks.',
        },
        {
          q: 'For a = 2, N = 15, the sequence 2ˣ mod 15 has period...',
          options: ['2', '4', '15'],
          answer: 1,
          why: '1, 2, 4, 8, then back to 1.',
        },
        {
          q: 'Why does a quantum computer threaten RSA?',
          options: ['It guesses keys faster', 'It finds the period that reveals the factors', 'It reads memory'],
          answer: 1,
          why: 'Shor’s algorithm finds periods efficiently.',
        },
      ],
      next: 'Digital signatures',
      sources: [
        { label: 'Gidney 2025: RSA-2048 with less than a million noisy qubits', url: 'https://arxiv.org/abs/2505.15917' },
      ],
    },
    {
      id: 'signatures',
      title: 'Digital Signatures',
      subtitle: 'Proving who wrote something, and why every software update and website depends on it.',
      minutes: 8,
      level: 'beginner',
      scene: 'messaging',
      learn: [
        'Sign with a private key, verify with a public key',
        'Certificates and chains of trust',
        'Where signatures are used every day',
      ],
      steps: [
        {
          label: 'Sign',
          tag: 'setup',
          title: 'A seal only Alice can make',
          body: [
            'Alice hashes her message and runs the hash through a **signing** algorithm with her private key. The output is a **signature**.',
            'Anyone with Alice’s public key can **verify** it. If even one bit of the message changes, verification fails.',
          ],
          s: { msg: 'v2.1 update', wire: 'v2.1 update + sig', eve: true, eveReads: 'can read, cannot forge', lock: 'signed', bobReads: 'signature ok' },
          stats: [{ label: 'Signature', value: 'valid', tone: 'good' }],
        },
        {
          label: 'Tamper',
          tag: 'warning',
          title: 'Eve edits the message',
          body: [
            'Eve swaps the update for malware. Without Alice’s private key she cannot produce a matching signature, so Bob’s check fails and he rejects it.',
            'Signatures give **integrity** and **authenticity**, but not secrecy: the message can still be read.',
          ],
          s: { msg: 'v2.1 update', wire: 'malware + old sig', eve: true, eveReads: 'swapped payload', lock: 'signed', tampered: true, bobReads: 'signature FAILED' },
          stats: [{ label: 'Signature', value: 'invalid', tone: 'bad' }],
        },
        {
          label: 'Certificates',
          tag: 'concept',
          title: 'Whose public key is this?',
          body: [
            'How does Bob know a public key really belongs to Alice? A **certificate** is a signed statement from a trusted authority: "this key belongs to alice.example".',
            'Your browser trusts about a hundred root authorities. They sign intermediates, which sign website certificates. That is the **chain of trust**.',
          ],
          scene: 'tree',
          s: { mode: 'chain' },
        },
        {
          label: 'Everywhere',
          tag: 'insight',
          title: 'Signatures run the world',
          body: [
            'TLS certificates, software updates, phone firmware, secure boot, passports, payment cards, code commits and container images all rely on signatures, mostly RSA or ECDSA/Ed25519 today.',
            'Shor’s algorithm breaks all of these. Their post-quantum replacements are **ML-DSA**, **SLH-DSA** and soon **FN-DSA**.',
          ],
          s: { msg: 'firmware', wire: 'firmware + ECDSA sig', eve: true, eveReads: 'with a CRQC: forge', lock: 'broken', quantum: true, bobReads: 'trusts a forgery' },
          stats: [{ label: 'ECDSA vs CRQC', value: 'forgeable', tone: 'bad' }],
        },
        {
          label: 'Recap',
          tag: 'recap',
          title: 'Sign privately, verify publicly',
          body: [
            'Signatures prove who wrote something and that it was not changed. Certificates chain those proofs up to a root you already trust.',
            'Signatures need replacing too, but the deadline is set by when a CRQC can forge them, not by data recorded today. Next: what a quantum computer really is.',
          ],
          s: { msg: 'firmware', wire: 'firmware + ML-DSA sig', eve: true, eveReads: 'cannot forge', lock: 'quantum', quantum: true, bobReads: 'signature ok' },
        },
      ],
      quiz: [
        {
          q: 'Which key does Alice use to sign?',
          options: ['Her private key', 'Her public key', 'Bob’s public key'],
          answer: 0,
          why: 'Sign with private, verify with public.',
        },
        {
          q: 'A signed message gives you...',
          options: ['secrecy', 'integrity and authenticity', 'compression'],
          answer: 1,
          why: 'Signatures do not hide the content.',
        },
        {
          q: 'Which are the NIST post-quantum signature schemes?',
          options: ['ML-KEM and HQC', 'ML-DSA, SLH-DSA and FN-DSA', 'RSA-PSS and Ed448'],
          answer: 1,
          why: 'ML-DSA (FIPS 204), SLH-DSA (FIPS 205) and FN-DSA (FIPS 206, in progress).',
        },
      ],
      next: 'Qubits without the hype',
    },
  ],
};

export default m3;
